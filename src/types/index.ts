export type ContactType =
  | "mentor"
  | "investor"
  | "school"
  | "employer"
  | "startup_program"
  | "advisor"
  | "other";

export type RelationshipStrength = "cold" | "warm" | "active" | "strong";

export type ContactStatus =
  | "no_contact"
  | "reached_out"
  | "replied"
  | "meeting_done"
  | "follow_up_needed"
  | "active_conversation"
  | "paused"
  | "closed";

export type StrategicValue = "low" | "medium" | "high" | "critical";

export type InteractionType =
  | "email"
  | "meeting"
  | "intro"
  | "call"
  | "text"
  | "follow_up"
  | "note";

export type Contact = {
  id: string;
  full_name: string;
  organization: string | null;
  role_or_title: string | null;
  contact_type: ContactType;
  email: string | null;
  phone: string | null;
  linkedin_or_website: string | null;
  notes: string | null;
  relationship_strength: RelationshipStrength;
  current_status: ContactStatus;
  last_contact_date: string | null;
  next_follow_up_date: string | null;
  who_introduced_them: string | null;
  strategic_value: StrategicValue;
  tags: string[];
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
};

export type Interaction = {
  id: string;
  contact_id: string;
  interaction_type: InteractionType;
  occurred_on: string;
  summary: string;
  next_step: string | null;
  outcome: string | null;
  created_at: string;
};

export type ContactInsert = Omit<
  Contact,
  "id" | "created_at" | "updated_at" | "tags" | "is_pinned"
> & {
  id?: string;
  tags?: string[];
  is_pinned?: boolean;
};

export type ContactUpdate = Partial<
  Omit<Contact, "id" | "created_at" | "updated_at">
>;

export type InteractionInsert = Omit<
  Interaction,
  "id" | "created_at"
> & {
  id?: string;
};
