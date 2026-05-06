import type {
  BackendTask,
  BackendTaskStatus,
  CreateTaskPayload,
  Task,
  TaskStatus,
  UpdateTaskPayload,
} from "../types/tasks";

function getApiBaseUrl() {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/+$/, "");
  }

  // In development we can rely on the Vite proxy, so the frontend does not need
  // to hardcode the backend host directly in component code.
  if (import.meta.env.DEV) {
    return "/api";
  }

  // This fallback still works when production deploys the frontend and backend
  // under the same origin with a reverse proxy for /api.
  return "/api";
}

const API_BASE_URL = getApiBaseUrl();

function mapStatus(status: BackendTaskStatus): TaskStatus {
  if (status === "done") {
    return "Completed";
  }

  if (status === "in_progress") {
    return "In Progress";
  }

  return "Pending";
}

function formatDeadline(deadline: string) {
  const date = new Date(deadline);

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function normalizeTask(task: BackendTask): Task {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    deadline: formatDeadline(task.deadline),
    deadlineValue: task.deadline,
    priority: task.priority_label,
    priorityScore: task.priority_score,
    status: mapStatus(task.status),
    difficulty: Number(task.difficulty),
    duration: Number(task.duration),
    assignedUserName: task.assigned_user_name,
    assignedUserId: task.assigned_user_id,
    groupId: (task as any).group_id,
    groupName: (task as any).group_name,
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

export async function fetchTasks(token?: string) {
  const headers: HeadersInit = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<BackendTask[]>(await fetch(`${API_BASE_URL}/tasks`, { headers }));
  return data.map(normalizeTask);
}

export async function createTask(payload: CreateTaskPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendTask }>(
    await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeTask(data.data);
}

export async function updateTask(taskId: number, payload: UpdateTaskPayload, token?: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const data = await parseResponse<{ data: BackendTask }>(
    await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(payload),
    }),
  );

  return normalizeTask(data.data);
}
