export type DealStage =
  | "lead"
  | "qualified"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export type CrmTask = {
  id: string;
  contact_id: string | null;
  title: string;
  due_date: string | null;
  is_done: boolean;
  source: string;
  notes: string | null;
  created_at: string;
};

export type Deal = {
  id: string;
  contact_id: string | null;
  title: string;
  stage: DealStage;
  value_cents: number;
  probability: number | null;
  expected_close: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  body: string;
  use_case: string | null;
  sort_order: number;
  created_at: string;
};
