import { supabase } from "@/lib/supabase";
import type { Contact } from "@/types";
import type {
  BudgetAllocation,
  BudgetCategory,
  BudgetSpend,
  CompanyProfile,
  Shareholder,
  SupportTicket,
} from "@/types/ops";

export async function fetchCompanyProfile(): Promise<CompanyProfile | null> {
  const { data, error } = await supabase
    .from("company_profile")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return (data as CompanyProfile) ?? null;
}

export async function saveCompanyProfile(
  row: Partial<Omit<CompanyProfile, "id" | "updated_at">>
): Promise<CompanyProfile> {
  const { data, error } = await supabase
    .from("company_profile")
    .upsert({ ...row, id: 1 })
    .select("*")
    .single();
  if (error) throw error;
  return data as CompanyProfile;
}

export async function fetchShareholders(): Promise<Shareholder[]> {
  const { data, error } = await supabase
    .from("shareholders")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("full_name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Shareholder[];
}

export async function insertShareholder(
  row: Omit<Shareholder, "id" | "created_at" | "updated_at"> & {
    id?: string;
  }
): Promise<Shareholder> {
  const { data, error } = await supabase
    .from("shareholders")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as Shareholder;
}

export async function updateShareholder(
  id: string,
  patch: Partial<Omit<Shareholder, "id" | "created_at">>
): Promise<Shareholder> {
  const { data, error } = await supabase
    .from("shareholders")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Shareholder;
}

export async function deleteShareholder(id: string): Promise<void> {
  const { error } = await supabase.from("shareholders").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchBudgetCategories(): Promise<BudgetCategory[]> {
  const { data, error } = await supabase
    .from("budget_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as BudgetCategory[];
}

export async function insertBudgetCategory(
  row: Omit<BudgetCategory, "id" | "created_at"> & { id?: string }
): Promise<BudgetCategory> {
  const { data, error } = await supabase
    .from("budget_categories")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as BudgetCategory;
}

export async function updateBudgetCategory(
  id: string,
  patch: Partial<Omit<BudgetCategory, "id" | "created_at">>
): Promise<BudgetCategory> {
  const { data, error } = await supabase
    .from("budget_categories")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as BudgetCategory;
}

export async function deleteBudgetCategory(id: string): Promise<void> {
  const { error } = await supabase.from("budget_categories").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchBudgetAllocations(): Promise<BudgetAllocation[]> {
  const { data, error } = await supabase
    .from("budget_allocations")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as BudgetAllocation[];
}

export async function insertBudgetAllocation(
  row: Omit<BudgetAllocation, "id" | "created_at"> & { id?: string }
): Promise<BudgetAllocation> {
  const { data, error } = await supabase
    .from("budget_allocations")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as BudgetAllocation;
}

export async function deleteBudgetAllocation(id: string): Promise<void> {
  const { error } = await supabase.from("budget_allocations").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchBudgetSpends(limit = 200): Promise<BudgetSpend[]> {
  const { data, error } = await supabase
    .from("budget_spends")
    .select("*")
    .order("spent_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as BudgetSpend[];
}

export async function insertBudgetSpend(
  row: Omit<BudgetSpend, "id" | "created_at"> & { id?: string }
): Promise<BudgetSpend> {
  const { data, error } = await supabase
    .from("budget_spends")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as BudgetSpend;
}

export async function deleteBudgetSpend(id: string): Promise<void> {
  const { error } = await supabase.from("budget_spends").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchSupportTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SupportTicket[];
}

export async function insertSupportTicket(
  row: Omit<SupportTicket, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<SupportTicket> {
  const { data, error } = await supabase
    .from("support_tickets")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as SupportTicket;
}

export async function updateSupportTicket(
  id: string,
  patch: Partial<Omit<SupportTicket, "id" | "created_at">>
): Promise<SupportTicket> {
  const { data, error } = await supabase
    .from("support_tickets")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as SupportTicket;
}

export async function fetchContactsBrief(): Promise<
  Pick<Contact, "id" | "full_name" | "organization">[]
> {
  const { data, error } = await supabase
    .from("contacts")
    .select("id, full_name, organization")
    .order("full_name", { ascending: true })
    .limit(500);
  if (error) throw error;
  return (data ?? []) as Pick<Contact, "id" | "full_name" | "organization">[];
}
