export type PromptCategory =
  | "marketing"
  | "sales"
  | "hr"
  | "finance"
  | "softwareDev"
  | "design"
  | "support"
  | "education"
  | "productivity"
  | "entrepreneurship";

export const PROMPT_CATEGORIES: PromptCategory[] = [
  "marketing",
  "sales",
  "hr",
  "finance",
  "softwareDev",
  "design",
  "support",
  "education",
  "productivity",
  "entrepreneurship",
];

export type PromptStudioData = {
  category: PromptCategory | "";
  role: string;
  goal: string;
  audience: string;
  context: string;
  aiPersona: string;
  tone: string;
  outputFormat: string;
  constraints: string;
  qualityCriteria: string;
  targetTool: string;
};

export const EMPTY_PROMPT_STUDIO_DATA: PromptStudioData = {
  category: "",
  role: "",
  goal: "",
  audience: "",
  context: "",
  aiPersona: "",
  tone: "",
  outputFormat: "",
  constraints: "",
  qualityCriteria: "",
  targetTool: "",
};
