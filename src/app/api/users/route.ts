import { NextResponse } from "next/server";
import { getUsers } from "@/lib/db";

export async function GET() {
  const users = getUsers();
  const result = users.map((u) => ({
    id: u.id,
    name: u.name,
    role: u.role,
    team: u.team,
    position: u.position,
  }));
  return NextResponse.json(result);
}
