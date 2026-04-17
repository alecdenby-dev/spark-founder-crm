import { supabase } from "@/lib/supabase";
import type { CrmTask, Deal, DealStage, EmailTemplate } from "@/types/crmPlus";

export type CrmTaskWithContact = CrmTask & {
  contacts: { full_name: string } | null;
};

export async function fetchContactNames(): Promise<{ id: string; full_name: string }[]> {
  const { data, error } = await supabase
    .from("contacts")
    .select("id, full_name")
    .order("full_name");
  if (error) throw error;
  return (data ?? []) as { id: string; full_name: string }[];
}

export async function fetchOpenTasks(limit = 80): Promise<CrmTask[]> {
  const { data, error } = await supabase
    .from("crm_tasks")
    .select("*")
    .eq("is_done", false)
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as CrmTask[];
}

export async function fetchOpenTasksWithContacts(limit = 80): Promise<CrmTaskWithContact[]> {
  const { data, error } = await supabase
    .from("crm_tasks")
    .select("*, contacts(full_name)")
    .eq("is_done", false)
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as CrmTaskWithContact[];
}

export async function fetchTasksForContact(contactId: string): Promise<CrmTask[]> {
  const { data, error } = await supabase
    .from("crm_tasks")
    .select("*")
    .eq("contact_id", contactId)
    .order("is_done", { ascending: true })
    .order("due_date", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as CrmTask[];
}

export async function insertTask(
  row: Omit<CrmTask, "id" | "created_at"> & { id?: string }
): Promise<CrmTask> {
  const { data, error } = await supabase.from("crm_tasks").insert(row).select("*").single();
  if (error) throw error;
  return data as CrmTask;
}

export async function updateTask(
  id: string,
  patch: Partial<Omit<CrmTask, "id" | "created_at">>
): Promise<CrmTask> {
  const { data, error } = await supabase
    .from("crm_tasks")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as CrmTask;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from("crm_tasks").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchDeals(): Promise<Deal[]> {
  const { data, error } = await supabase
    .from("deals")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Deal[];
}

export async function insertDeal(
  row: Omit<Deal, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<Deal> {
  const { data, error } = await supabase.from("deals").insert(row).select("*").single();
  if (error) throw error;
  return data as Deal;
}

export async function updateDeal(
  id: string,
  patch: Partial<Omit<Deal, "id" | "created_at">>
): Promise<Deal> {
  const { data, error } = await supabase
    .from("deals")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Deal;
}

export async function deleteDeal(id: string): Promise<void> {
  const { error } = await supabase.from("deals").delete().eq("id", id);
  if (error) throw error;
}

export async function moveDealStage(id: string, stage: DealStage): Promise<Deal> {
  return updateDeal(id, { stage });
}

export async function fetchEmailTemplates(): Promise<EmailTemplate[]> {
  const { data, error } = await supabase
    .from("email_templates")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as EmailTemplate[];
}

export async function insertEmailTemplate(
  row: Omit<EmailTemplate, "id" | "created_at"> & { id?: string }
): Promise<EmailTemplate> {
  const { data, error } = await supabase
    .from("email_templates")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as EmailTemplate;
}

export async function updateEmailTemplate(
  id: string,
  patch: Partial<Omit<EmailTemplate, "id" | "created_at">>
): Promise<EmailTemplate> {
  const { data, error } = await supabase
    .from("email_templates")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as EmailTemplate;
}

export async function deleteEmailTemplate(id: string): Promise<void> {
  const { error } = await supabase.from("email_templates").delete().eq("id", id);
  if (error) throw error;
}
