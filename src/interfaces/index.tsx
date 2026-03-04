import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";

// ── Auth ────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  access_token?: string;
  user?: User;
}

export interface SignupPayload {
  user: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  };
}

// ── Shared ──────────────────────────────────────────────

export interface PaginatedMeta {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
}

// ── Events ──────────────────────────────────────────────

export interface CheckinRule {
  id: string;
  name: string;
  start_minutes: number;
  end_minutes: number;
  is_mandatory: boolean;
  is_active: boolean;
}

export interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  status: 0 | 1;
  description?: string;
  participants: Participant[];
  checkin_rules: CheckinRule[];
}

export interface EventsListParams {
  name?: string;
  status?: string;
  location?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface EventsListResponse {
  events: Event[];
  meta: PaginatedMeta;
}

export interface EventPayload {
  event: {
    name: string;
    description: string;
    date: string;
    location: string;
    status: Event["status"];
    checkin_rules_attributes?: CheckinRuleAttribute[];
  };
}

export interface CheckinRuleAttribute {
  id?: string;
  name?: string;
  is_mandatory?: boolean;
  is_active?: boolean;
  start_minutes?: number;
  end_minutes?: number;
  _destroy?: boolean;
}

// ── Participants ────────────────────────────────────────

export interface Participant {
  id: number;
  name: string;
  email: string;
  check_in_status: boolean;
  event_id: number;
  created_at: string;
  updated_at: string;
  event: {
    id: number;
    name: string;
    description: string;
    date: string;
    location: string;
    status: 0 | 1;
  };
}

export interface ParticipantsListParams {
  page?: number;
  per_page?: number;
  name?: string;
  event_id?: string;
  check_in_status?: string;
}

export interface ParticipantsListResponse {
  participants: Participant[];
  meta: PaginatedMeta;
}

export interface ParticipantPayload {
  participant: {
    name?: string;
    email?: string;
    event_id?: number;
    check_in_status?: boolean;
  };
}

export interface ParticipantFormData {
  name: string;
  email: string;
  event_id: string;
}

// ── Forms / UI ──────────────────────────────────────────

export interface RuleForm {
  name: string;
  startTime: string;
  endTime: string;
  required: boolean;
}

export interface RuleFormItem extends RuleForm {
  id: string;
}

export interface NewEventFormData {
  name: string;
  date: string;
  location: string;
  status: Event["status"];
  description: string;
  rules: RuleForm[];
}

export interface CreateRuleFormProps {
  eventId: string;
  eventMinutesOfDay: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface EditRuleFormProps {
  eventId: string;
  eventMinutesOfDay: number;
  rule: CheckinRule | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface CheckinRulesCardProps {
  rule: RuleFormItem;
  index: number;
  register: UseFormRegister<any>;
  control: Control<any>;
  errors: FieldErrors<any>;
  removeRule: (index: number) => void;
  setRuleRequired: (index: number, value: boolean) => void;
}

export interface CreateParticipantFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: Event[];
}

export interface EditParticipantFormProps {
  participant: Participant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: Event[];
}

export interface PaginationNavProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}