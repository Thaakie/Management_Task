import type { BackendUser, User, UserPayload } from "../types/users";

function getApiBaseUrl() {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/+$/, "");
  }

  return "/api";
}

const API_BASE_URL = getApiBaseUrl();

function normalizeUser(user: BackendUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    groupId: user.group_id,
    groupName: user.group_name,
    authUserId: (user as any).auth_user_id,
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

export async function fetchUsers(token?: string) {
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<BackendUser[]>(await fetch(`${API_BASE_URL}/users`, { headers }));
  return data.map(normalizeUser);
}

export async function updateUser(userId: number, payload: UserPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendUser }>(
    await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeUser(data.data);
}

export async function createUser(payload: UserPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendUser }>(
    await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeUser(data.data);
}

export async function deleteUser(userId: number, token?: string) {
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return parseResponse<{ message: string }>(
    await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: "DELETE",
      headers,
    }),
  );
}
