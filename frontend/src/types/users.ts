export type UserRole = "admin" | "user";

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  groupId: number | null;
  groupName: string | null;
  authUserId?: number | null;
};

export type BackendUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  group_id: number | null;
  group_name: string | null;
  auth_user_id?: number | null;
};

export type UserPayload = {
  name: string;
  email: string;
  role?: UserRole;
  group_id: number | null;
};
