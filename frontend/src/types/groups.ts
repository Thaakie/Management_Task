export type Group = {
  id: number;
  name: string;
  description: string | null;
  createdAt?: string;
};

export type BackendGroup = {
  id: number;
  name: string;
  description: string | null;
  created_at?: string;
};

export type GroupPayload = {
  name: string;
  description: string;
};
