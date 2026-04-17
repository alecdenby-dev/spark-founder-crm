import type {
  ContactStatus,
  ContactType,
  InteractionType,
  RelationshipStrength,
  StrategicValue,
} from "@/types";

export const CONTACT_TYPE_LABEL: Record<ContactType, string> = {
  mentor: "Mentor",
  investor: "Investor",
  school: "School",
  employer: "Employer",
  startup_program: "Startup program",
  advisor: "Advisor",
  other: "Other",
};

export const RELATIONSHIP_LABEL: Record<RelationshipStrength, string> = {
  cold: "Cold",
  warm: "Warm",
  active: "Active",
  strong: "Strong",
};

export const STATUS_LABEL: Record<ContactStatus, string> = {
  no_contact: "No contact",
  reached_out: "Reached out",
  replied: "Replied",
  meeting_done: "Meeting done",
  follow_up_needed: "Follow-up needed",
  active_conversation: "Active conversation",
  paused: "Paused",
  closed: "Closed",
};

export const STRATEGIC_LABEL: Record<StrategicValue, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const INTERACTION_LABEL: Record<InteractionType, string> = {
  email: "Email",
  meeting: "Meeting",
  intro: "Intro",
  call: "Call",
  text: "Text",
  follow_up: "Follow-up",
  note: "Note",
};
