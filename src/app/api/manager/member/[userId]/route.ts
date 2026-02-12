import { NextRequest, NextResponse } from "next/server";
import {
  getUserById,
  getDiagnosisByUserId,
  getIdpReportByUserId,
  getEduRequestsByUserId,
} from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  const user = getUserById(userId);
  if (!user) {
    return NextResponse.json(
      { error: "사용자를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const diagnosis = getDiagnosisByUserId(userId);
  const idpReport = getIdpReportByUserId(userId);
  const eduRequests = getEduRequestsByUserId(userId);

  return NextResponse.json({
    user,
    diagnosis,
    idpReport,
    eduRequests,
  });
}
