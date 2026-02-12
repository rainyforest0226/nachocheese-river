import { NextResponse } from "next/server";
import { resetAndSeed } from "@/lib/db";

export async function POST() {
  resetAndSeed();
  return NextResponse.json({ message: "데이터가 초기화되었습니다." });
}
