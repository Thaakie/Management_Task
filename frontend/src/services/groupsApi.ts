import type { BackendGroup, Group, GroupPayload } from "../types/groups";

function getApiBaseUrl() {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/+$/, "");
  }

  return "/api";
}

const API_BASE_URL = getApiBaseUrl();

function normalizeGroup(group: BackendGroup): Group {
  return {
    id: group.id,
    name: group.name,
    description: group.description,
    createdAt: group.created_at,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = "Request failed";

    try {
      const errorData = (await response.json()) as { message?: string };
      errorMessage = errorData.message ?? errorMessage;
    } catch {
      errorMessage = response.statusText || errorMessage;
    }

    throw new Error(errorMessage);
  }

  return (await response.json()) as T;
}

export async function fetchGroups(token?: string) {
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<BackendGroup[]>(await fetch(`${API_BASE_URL}/groups`, { headers }));
  return data.map(normalizeGroup);
}

export async function createGroup(payload: GroupPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendGroup }>(
    await fetch(`${API_BASE_URL}/groups`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeGroup(data.data);
}

export async function updateGroup(groupId: number, payload: GroupPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendGroup }>(
    await fetch(`${API_BASE_URL}/groups/${groupId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeGroup(data.data);
}

export async function deleteGroup(groupId: number, token?: string) {
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return parseResponse<{ message: string }>(
    await fetch(`${API_BASE_URL}/groups/${groupId}`, {
      method: "DELETE",
      headers,
    }),
  );
}
