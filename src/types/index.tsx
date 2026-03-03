import type { FieldErrors, UseFormRegister } from "react-hook-form";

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

export interface EventWithRules {
  id: number,
  name: string,
  description: string,
  date: string,
  location: string,
  status: 0 | 1,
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