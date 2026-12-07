import json
import math
import random
import time
from collections import Counter, defaultdict
from pathlib import Path


def extract_ngrams(text: str) -> list[str]:
    clean = " ".join(text.lower().split())
    words = clean.split(" ")
    tokens = [f"w:{w}" for w in words if w]
    padded = f"^{clean}$"
    for n in (3, 4):
        for i in range(max(0, len(padded) - n + 1)):
            tokens.append(f"c{n}:{padded[i:i+n]}")
    return tokens


def build_tfidf(train_texts: list[str]):
    df: Counter[str] = Counter()
    for t in train_texts:
        for tok in set(extract_ngrams(t)):
            df[tok] += 1
    n_docs = len(train_texts)
    idf = {tok: math.log((1 + n_docs) / (1 + freq)) + 1.0 for tok, freq in df.items()}
    return idf


def vectorize(text: str, idf: dict[str, float]) -> dict[str, float]:
    counts = Counter(extract_ngrams(text))
    vec: dict[str, float] = {}
    norm_sq = 0.0
    for tok, c in counts.items():
        if tok in idf:
            val = (1.0 + math.log(c)) * idf[tok]
            vec[tok] = val
            norm_sq += val * val
    norm = math.sqrt(norm_sq) or 1.0
    return {tok: v / norm for tok, v in vec.items()}


def sigmoid(z: float) -> float:
    z = max(-20.0, min(20.0, z))
    return 1.0 / (1.0 + math.exp(-z))


def train_logistic_regression(X: list[dict[str, float]], y: list[int], epochs: int = 80, lr: float = 0.5, l2: float = 0.001):
    random.seed(42)
    weights: defaultdict[str, float] = defaultdict(float)
    bias = 0.0
    indices = list(range(len(X)))
    for _ in range(epochs):
        random.shuffle(indices)
        for idx in indices:
            xi, yi = X[idx], y[idx]
            z = bias + sum(weights[k] * v for k, v in xi.items())
            p = sigmoid(z)
            err = p - yi
            bias -= lr * err
            for k, v in xi.items():
                weights[k] -= lr * (err * v + l2 * weights[k])
    return dict(weights), bias


def train_linear_svm(X: list[dict[str, float]], y: list[int], epochs: int = 80, lr: float = 0.2, l2: float = 0.001):
    random.seed(42)
    weights: defaultdict[str, float] = defaultdict(float)
    bias = 0.0
    indices = list(range(len(X)))
    for _ in range(epochs):
        random.shuffle(indices)
        for idx in indices:
            xi, yi_bin = X[idx], y[idx]
            yi = 1.0 if yi_bin == 1 else -1.0
            margin = yi * (bias + sum(weights[k] * v for k, v in xi.items()))
            if margin < 1.0:
                bias += lr * yi
                for k, v in xi.items():
                    weights[k] = (1.0 - lr * l2) * weights[k] + lr * yi * v
            else:
                for k in list(weights.keys()):
                    weights[k] *= (1.0 - lr * l2)
    return dict(weights), bias


def train_naive_bayes(texts: list[str], y: list[int], vocab: set[str]):
    pos_counts: Counter[str] = Counter()
    neg_counts: Counter[str] = Counter()
    pos_total = 0
    neg_total = 0
    for text, label in zip(texts, y):
        toks = extract_ngrams(text)
        if label == 1:
            pos_counts.update(toks)
            pos_total += len(toks)
        else:
            neg_counts.update(toks)
            neg_total += len(toks)
    n_pos = sum(y)
    n_neg = len(y) - n_pos
    log_prior_pos = math.log((n_pos + 1e-6) / len(y))
    log_prior_neg = math.log((n_neg + 1e-6) / len(y))
    v_size = max(1, len(vocab))
    return {
        "pos_counts": pos_counts,
        "neg_counts": neg_counts,
        "pos_total": pos_total,
        "neg_total": neg_total,
        "log_prior_pos": log_prior_pos,
        "log_prior_neg": log_prior_neg,
        "v_size": v_size,
    }


def evaluate_predictions(y_true: list[int], probs: list[float], languages: list[str]):
    preds = [1 if p >= 0.5 else 0 for p in probs]
    tp = sum(1 for yt, yp in zip(y_true, preds) if yt == 1 and yp == 1)
    fp = sum(1 for yt, yp in zip(y_true, preds) if yt == 0 and yp == 1)
    tn = sum(1 for yt, yp in zip(y_true, preds) if yt == 0 and yp == 0)
    fn = sum(1 for yt, yp in zip(y_true, preds) if yt == 1 and yp == 0)

    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0
    acc = (tp + tn) / max(1, len(y_true))
    brier = sum((p - yt) ** 2 for p, yt in zip(probs, y_true)) / max(1, len(y_true))

    per_lang = {}
    for lang in sorted(set(languages)):
        idxs = [i for i, l in enumerate(languages) if l == lang]
        l_acc = sum(1 for i in idxs if preds[i] == y_true[i]) / max(1, len(idxs))
        per_lang[lang] = {"count": len(idxs), "accuracy": round(l_acc, 4)}

    return {
        "accuracy": round(acc, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "brier_score": round(brier, 4),
        "confusion_matrix": {"tp": tp, "fp": fp, "tn": tn, "fn": fn},
        "per_language": per_lang,
    }


def run_experiments(dataset_path: Path, out_path: Path) -> dict:
    records = [json.loads(l) for l in dataset_path.read_text(encoding="utf-8").splitlines() if l.strip()]
    train_recs = [r for r in records if r["split"] == "train"]
    eval_recs = [r for r in records if r["split"] in ("validation", "test")]

    train_texts = [r["text_redacted"] for r in train_recs]
    y_train = [1 if r["primary_label"] == "scam" else 0 for r in train_recs]

    eval_texts = [r["text_redacted"] for r in eval_recs]
    y_eval = [1 if r["primary_label"] == "scam" else 0 for r in eval_recs]
    eval_langs = [r["language"] for r in eval_recs]

    idf = build_tfidf(train_texts)
    X_train = [vectorize(t, idf) for t in train_texts]
    X_eval = [vectorize(t, idf) for t in eval_texts]

    # Model A: TF-IDF + Logistic Regression
    t0 = time.perf_counter()
    lr_w, lr_b = train_logistic_regression(X_train, y_train)
    lr_t1 = time.perf_counter()
    lr_probs = [sigmoid(lr_b + sum(lr_w.get(k, 0.0) * v for k, v in x.items())) for x in X_eval]
    lr_t2 = time.perf_counter()

    # Model B: TF-IDF + Linear SVM (calibrated via sigmoid margin for comparison)
    svm_w, svm_b = train_linear_svm(X_train, y_train)
    svm_t1 = time.perf_counter()
    svm_probs = [sigmoid(svm_b + sum(svm_w.get(k, 0.0) * v for k, v in x.items())) for x in X_eval]
    svm_t2 = time.perf_counter()

    # Model C: TF-IDF + Multinomial Naive Bayes
    nb_model = train_naive_bayes(train_texts, y_train, set(idf.keys()))
    nb_t1 = time.perf_counter()
    nb_probs = []
    for text in eval_texts:
        lp = nb_model["log_prior_pos"]
        ln = nb_model["log_prior_neg"]
        for tok in extract_ngrams(text):
            if tok in idf:
                lp += math.log((nb_model["pos_counts"][tok] + 1.0) / (nb_model["pos_total"] + nb_model["v_size"]))
                ln += math.log((nb_model["neg_counts"][tok] + 1.0) / (nb_model["neg_total"] + nb_model["v_size"]))
        diff = max(-20.0, min(20.0, lp - ln))
        nb_probs.append(1.0 / (1.0 + math.exp(-diff)))
    nb_t2 = time.perf_counter()

    report = {
        "dataset_version": "ds-0.1.0-synthetic",
        "train_count": len(train_recs),
        "eval_count": len(eval_recs),
        "vocab_size": len(idf),
        "models": {
            "tfidf_logistic_regression": {
                **evaluate_predictions(y_eval, lr_probs, eval_langs),
                "train_ms": round((lr_t1 - t0) * 1000, 2),
                "avg_infer_ms": round(((lr_t2 - lr_t1) * 1000) / max(1, len(eval_recs)), 4),
            },
            "tfidf_linear_svm": {
                **evaluate_predictions(y_eval, svm_probs, eval_langs),
                "avg_infer_ms": round(((svm_t2 - svm_t1) * 1000) / max(1, len(eval_recs)), 4),
            },
            "tfidf_naive_bayes": {
                **evaluate_predictions(y_eval, nb_probs, eval_langs),
                "avg_infer_ms": round(((nb_t2 - nb_t1) * 1000) / max(1, len(eval_recs)), 4),
            },
        },
        "transformer_evaluation_status": "deferred",
        "transformer_rationale": "XLM-RoBERTa/BanglaBERT deferred until a representative real-world Bangla/Banglish dataset (>1,000 verified samples) and GPU/Cloud Run inference hosting (DEC-008) are approved.",
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    res = run_experiments(
        root / "data" / "synthetic_scam_corpus.jsonl",
        root / "reports" / "evaluation_results.json",
    )
    print(json.dumps(res, indent=2))
