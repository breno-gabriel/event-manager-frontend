import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  status: 0 | 1;
  description?: string;
}

export interface CheckinRule {
  id: string;
  name: string;
  start_minutes: number;
  end_minutes: number;
  is_mandatory: boolean;
  is_active: boolean;
}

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

export interface EventWithRules {
  id: number,
  name: string,
  description: string,
  date: string,
  location: string,
  status: 0 | 1,
  participants: Participant[];
  checkin_rules: CheckinRule[];
}


export interface RuleForm {
  name: string;
  startTime: string;
  endTime: string;
  required: boolean;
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

export interface RuleFormItem extends RuleForm {
  id: string;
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

export interface NewEventFormData {
  name: string;
  date: string;
  location: string;
  status: Event['status'];
  description: string;
  rules: RuleForm[];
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

export default interface ParticipantFormData {
    name: string;
    email: string;
    event_id: string;
}

export interface PaginationNavProps {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export interface NewEventFormData {
    name: string;
    date: string;
    location: string;
    status: Event['status'];
    description: string;
    rules: RuleForm[];
}