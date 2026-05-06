export type TaskPriority = "High" | "Medium" | "Low";
export type TaskStatus = "Pending" | "In Progress" | "Completed";

export type Task = {
  id: number;
  title: string;
  description: string | null;
  deadline: string;
  deadlineValue: string;
  priority: TaskPriority;
  priorityScore: number;
  status: TaskStatus;
  difficulty: number;
  duration: number;
  assignedUserName: string | null;
  assignedUserId?: number | null;
  groupId?: number | null;
};

export type BackendTaskStatus = "pending" | "in_progress" | "done";

export type BackendTask = {
  id: number;
  title: string;
  description: string | null;
  deadline: string;
  difficulty: number;
  duration: number;
  status: BackendTaskStatus;
  assigned_user_name: string | null;
  assigned_user_id: number | null;
  priority_label: TaskPriority;
  priority_score: number;
};

export type CreateTaskPayload = {
  title: string;
  description: string;
  deadline: string;
  difficulty: number;
  duration: number;
  status: BackendTaskStatus;
  assigned_user_id?: number | null;
  group_id?: number | null;
};

export type UpdateTaskPayload = CreateTaskPayload;
