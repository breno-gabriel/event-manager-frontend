import { api } from "@/lib/api";
import type { Event } from "@/interfaces";

export interface EventsListParams {
  name?: string;
  status?: string;
  location?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface PaginatedMeta {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
}

export interface EventsListResponse {
  events: Event[];
  meta: PaginatedMeta;
}

export async function fetchEvents(
  params: EventsListParams = {},
): Promise<EventsListResponse> {
  const queryParams: Record<string, string> = {};

  if (params.name) queryParams.name = params.name;
  if (params.status) queryParams.status = params.status;
  if (params.location) queryParams.location = params.location;
  if (params.date_from) queryParams.date_from = params.date_from;
  if (params.date_to) queryParams.date_to = params.date_to;
  if (params.page) queryParams.page = String(params.page);
  if (params.per_page) queryParams.per_page = String(params.per_page);

  const response = await api.get<EventsListResponse>("/events", {
    params: queryParams,
  });
  return response.data;
}

export async function fetchEvent(id: string): Promise<Event> {
  const response = await api.get<Event>(`/events/${id}`);
  return response.data;
}

export interface EventPayload {
  event: {
    name: string;
    description: string;
    date: string;
    location: string;
    status: Event["status"];
    checkin_rules_attributes?: {
      id?: string;
      name: string;
      is_mandatory: boolean;
      is_active: boolean;
      start_minutes: number;
      end_minutes: number;
    }[];
  };
}

export async function createEvent(payload: EventPayload): Promise<void> {
  await api.post("/events", payload);
}

export async function updateEvent(
  id: string,
  payload: EventPayload,
): Promise<void> {
  await api.put(`/events/${id}`, payload);
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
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

export async function patchEventRules(
  eventId: string,
  rules: CheckinRuleAttribute[],
): Promise<void> {
  await api.patch(`/events/${eventId}`, {
    event: {
      checkin_rules_attributes: rules,
    },
  });
}
