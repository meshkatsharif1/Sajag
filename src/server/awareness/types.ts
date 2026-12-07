export type ContentLifecycleStatus =
  | "draft"
  | "editorial_review"
  | "fact_checking"
  | "approved"
  | "published"
  | "archived";

export type AwarenessContentType =
  "scam_category" | "safety_guide" | "explainer" | "incident_response";

export interface AwarenessArticle {
  id: string;
  slug: string;
  contentType: AwarenessContentType;
  category: string;
  status: ContentLifecycleStatus;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  howItWorksBn: string[];
  howItWorksEn: string[];
  redFlagsBn: string[];
  redFlagsEn: string[];
  actionsBn: string[];
  actionsEn: string[];
  fictionalExampleBn: string;
  fictionalExampleEn: string;
  references: string[];
  lastReviewedAt: string;
  version: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  titleBn: string;
  titleEn: string;
  definitionBn: string;
  definitionEn: string;
  exampleBn: string;
  exampleEn: string;
}

export interface FaqItem {
  id: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
  relatedHref: string;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  isLegitimateExample?: boolean;
  questionBn: string;
  questionEn: string;
  options: Array<{
    id: string;
    textBn: string;
    textEn: string;
    isCorrect: boolean;
  }>;
  explanationBn: string;
  explanationEn: string;
}
