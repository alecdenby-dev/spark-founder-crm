export type SupportTicketStatus = "open" | "pending" | "resolved" | "archived";

export type SupportPriority = "low" | "medium" | "high" | "urgent";

export type CompanyProfile = {
  id: number;
  legal_name: string | null;
  brand_name: string;
  jurisdiction: string | null;
  fiscal_year_end: string | null;
  company_breakdown: string | null;
  updated_at: string;
};

export type Shareholder = {
  id: string;
  full_name: string;
  email: string | null;
  share_class: string | null;
  shares: string | null;
  ownership_pct: string | null;
  amount_invested_cents: number | null;
  investment_date: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BudgetCategory = {
  id: string;
  name: string;
  annual_plan_cents: number;
  sort_order: number;
  notes: string | null;
  created_at: string;
};

export type BudgetAllocation = {
  id: string;
  category_id: string;
  name: string;
  allocated_cents: number;
  sort_order: number;
  notes: string | null;
  created_at: string;
};

export type BudgetSpend = {
  id: string;
  category_id: string;
  allocation_id: string | null;
  spent_on: string;
  amount_cents: number;
  memo: string | null;
  created_at: string;
};

export type SupportTicket = {
  id: string;
  contact_id: string | null;
  subject: string;
  status: SupportTicketStatus;
  priority: SupportPriority;
  channel: string;
  details: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
};
