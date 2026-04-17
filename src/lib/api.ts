import { localTodayYmd } from "@/lib/dates";
import { supabase } from "@/lib/supabase";
import type {
  Contact,
  ContactInsert,
  ContactUpdate,
  ContactType,
  ContactStatus,
  Interaction,
  InteractionInsert,
  RelationshipStrength,
  StrategicValue,
} from "@/types";

export async function fetchContacts(filters: {
  search: string;
  contactTypes: ContactType[];
  strengths: RelationshipStrength[];
  statuses: ContactStatus[];
  strategic: StrategicValue[];
  overdueOnly: boolean;
  sort: "next_follow_up" | "last_contact";
}): Promise<Contact[]> {
  let q = supabase.from("contacts").select("*");

  if (filters.contactTypes.length)
    q = q.in("contact_type", filters.contactTypes);
  if (filters.strengths.length)
    q = q.in("relationship_strength", filters.strengths);
  if (filters.statuses.length) q = q.in("current_status", filters.statuses);
  if (filters.strategic.length)
    q = q.in("strategic_value", filters.strategic);

  const s = filters.search.trim();
  if (s) {
    const { data: ids, error: se } = await supabase.rpc("match_contact_ids", {
      q: s,
    });
    if (se) throw se;
    const idList = (ids ?? []) as string[];
    if (idList.length === 0) return [];
    q = q.in("id", idList);
  }

  if (filters.overdueOnly) {
    const iso = localTodayYmd();
    q = q
      .not("next_follow_up_date", "is", null)
      .lt("next_follow_up_date", iso);
  }

  if (filters.sort === "next_follow_up") {
    q = q.order("is_pinned", { ascending: false });
    q = q.order("next_follow_up_date", {
      ascending: true,
      nullsFirst: false,
    });
  } else {
    q = q.order("is_pinned", { ascending: false });
    q = q.order("last_contact_date", { ascending: false, nullsFirst: false });
  }

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Contact[];
}

export async function fetchContact(id: string): Promise<Contact | null> {
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Contact) ?? null;
}

export async function fetchInteractions(
  contactId: string
): Promise<Interaction[]> {
  const { data, error } = await supabase
    .from("interactions")
    .select("*")
    .eq("contact_id", contactId)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Interaction[];
}

export async function fetchRecentInteractions(
  limit: number
): Promise<(Interaction & { contact: Pick<Contact, "id" | "full_name" | "organization"> })[]> {
  const { data, error } = await supabase
    .from("interactions")
    .select("*, contact:contacts(id, full_name, organization)")
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as (Interaction & {
    contact: Pick<Contact, "id" | "full_name" | "organization">;
  })[];
}

export async function insertContact(row: ContactInsert): Promise<Contact> {
  const { data, error } = await supabase
    .from("contacts")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as Contact;
}

export async function updateContact(
  id: string,
  patch: ContactUpdate
): Promise<Contact> {
  const { data, error } = await supabase
    .from("contacts")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Contact;
}

export async function insertInteraction(
  row: InteractionInsert
): Promise<Interaction> {
  const { data, error } = await supabase
    .from("interactions")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return data as Interaction;
}

export async function deleteContact(id: string): Promise<void> {
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchDashboardContacts(): Promise<{
  all: Contact[];
  recent: (Interaction & {
    contact: Pick<Contact, "id" | "full_name" | "organization">;
  })[];
}> {
  const [all, recent] = await Promise.all([
    supabase.from("contacts").select("*"),
    fetchRecentInteractions(12),
  ]);
  if (all.error) throw all.error;
  return { all: (all.data ?? []) as Contact[], recent };
}
