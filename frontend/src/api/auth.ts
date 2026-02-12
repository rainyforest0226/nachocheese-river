import client from "./client";

export interface UserInfo {
  id: string;
  name: string;
  role: "Talent" | "Manager" | "Admin";
}

export async function login(id: string, password: string): Promise<UserInfo> {
  const res = await client.post<UserInfo>("/auth/login", { id, password });
  return res.data;
}

export async function signup(
  id: string,
  name: string,
  password: string
): Promise<UserInfo> {
  const res = await client.post<UserInfo>("/auth/signup", {
    id,
    name,
    password,
  });
  return res.data;
}
