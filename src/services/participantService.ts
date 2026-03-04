import { api } from "@/lib/api";
import type {
  Participant,
  ParticipantsListParams,
  ParticipantsListResponse,
  ParticipantPayload,
} from "@/interfaces";

export async function fetchParticipants(
  params: ParticipantsListParams = {},
): Promise<ParticipantsListResponse> {
  const queryParams: Record<string, string> = {};

  if (params.page) queryParams.page = String(params.page);
  if (params.per_page) queryParams.per_page = String(params.per_page);
  if (params.name) queryParams.name = params.name;
  if (params.event_id) queryParams.event_id = params.event_id;
  if (params.check_in_status)
    queryParams.check_in_status = params.check_in_status;

  const response = await api.get<ParticipantsListResponse>("/participants", {
    params: queryParams,
  });
  return response.data;
}

export async function fetchAllParticipants(): Promise<Participant[]> {
  const response = await api.get<{ participants: Participant[] }>(
    "/participants",
    { params: { per_page: 1000 } },
  );
  return response.data.participants;
}

export async function createParticipant(
  payload: ParticipantPayload,
): Promise<void> {
  await api.post("/participants", payload);
}

export async function updateParticipant(
  id: number,
  payload: ParticipantPayload,
): Promise<void> {
  await api.put(`/participants/${id}`, payload);
}

export async function deleteParticipant(id: number): Promise<void> {
  await api.delete(`/participants/${id}`);
}
