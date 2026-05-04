export type User = {
  id: number;
  name: string;
  email: string;
  groupId: number | null;
  groupName: string | null;
};

export type BackendUser = {
  id: number;
  name: string;
  email: string;
  group_id: number | null;
  group_name: string | null;
};

export type UserPayload = {
  name: string;
  email: string;
  group_id: number | null;
};
