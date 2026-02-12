import { NextRequest, NextResponse } from "next/server";
import { updateEduRequestStatus, getEduRequestById } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { approverId } = body;

  if (!approverId) {
    return NextResponse.json(
      { error: "approverId가 필요합니다." },
      { status: 400 }
    );
  }

  const existing = getEduRequestById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "교육비 신청을 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  if (existing.status !== "Pending") {
    return NextResponse.json(
      { error: "이미 처리된 신청입니다." },
      { status: 400 }
    );
  }

  const updated = updateEduRequestStatus(id, "Approved", approverId);
  return NextResponse.json(updated);
}
