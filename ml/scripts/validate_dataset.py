import hashlib
import json
import re
from collections import Counter
from pathlib import Path

REQUIRED_FIELDS = {
    "sample_id",
    "text_redacted",
    "primary_label",
    "scam_category",
    "language",
    "source_type",
    "verification_status",
    "annotation_status",
    "annotator_ids",
    "created_at",
    "dataset_version",
    "split",
    "is_synthetic",
}

UNREDACTED_SECRET_RE = re.compile(r"(?:otp|pin|nid)\s*[:=]?\s*\d{4,17}", re.IGNORECASE)


def validate_and_eda(dataset_path: Path, output_path: Path) -> dict:
    records = []
    with dataset_path.open("r", encoding="utf-8") as f:
        for line_no, line in enumerate(f, start=1):
            line = line.strip()
            if not line:
                continue
            rec = json.loads(line)
            missing = REQUIRED_FIELDS - set(rec.keys())
            if missing:
                raise ValueError(f"Line {line_no} missing fields: {missing}")
            if UNREDACTED_SECRET_RE.search(rec["text_redacted"]):
                raise ValueError(f"Potential unredacted secret in {rec['sample_id']}")
            records.append(rec)

    split_hashes: dict[str, set[str]] = {"train": set(), "validation": set(), "test": set()}
    for rec in records:
        h = hashlib.sha256(rec["text_redacted"].strip().lower().encode("utf-8")).hexdigest()
        split_hashes[rec["split"]].add(h)

    leakage = {
        "train_val_overlap": len(split_hashes["train"] & split_hashes["validation"]),
        "train_test_overlap": len(split_hashes["train"] & split_hashes["test"]),
        "val_test_overlap": len(split_hashes["validation"] & split_hashes["test"]),
    }

    summary = {
        "total_samples": len(records),
        "label_distribution": dict(Counter(r["primary_label"] for r in records)),
        "category_distribution": dict(Counter(r["scam_category"] for r in records)),
        "language_distribution": dict(Counter(r["language"] for r in records)),
        "split_distribution": dict(Counter(r["split"] for r in records)),
        "synthetic_count": sum(1 for r in records if r["is_synthetic"]),
        "avg_char_length": round(
            sum(len(r["text_redacted"]) for r in records) / max(1, len(records)), 2
        ),
        "leakage_checks": leakage,
        "suitable_for_production": False,
        "suitability_note": "Small 36-sample synthetic corpus: suitable for pipeline verification and baseline experiments only.",
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    res = validate_and_eda(
        root / "data" / "synthetic_scam_corpus.jsonl",
        root / "reports" / "eda_summary.json",
    )
    print(json.dumps(res, indent=2, ensure_ascii=False))
