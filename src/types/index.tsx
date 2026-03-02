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
  status: 'active' | 'closed' | 'canceled';
  description?: string;
}

export interface CheckinRule {
  id: string;
  eventId: string;
  name: string;
  type: 'qr_code' | 'document' | 'printed_list' | 'email_confirmation' | 'online_form' | 'token' | 'biometric';
  minutesBefore: number;
  minutesAfter: number;
  required: boolean;
  active: boolean;
}

export interface RuleForm {
    tempId: string;
    name: string;
    startTime: string;
    endTime: string;
    required: boolean;
}

export interface RuleFormItem extends RuleForm {
    id: string;
}

export interface CheckinRulesContentProps {
    rules: RuleFormItem[];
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