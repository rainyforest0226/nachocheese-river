import { NextRequest, NextResponse } from "next/server";
import {
  getUsersByManagerId,
  getDiagnosisByUserId,
  getEduRequestsByUserId,
} from "@/lib/db";
import { TeamMember } from "@/types";

export async function GET(request: NextRequest) {
  const managerId = request.nextUrl.searchParams.get("managerId");

  if (!managerId) {
    return NextResponse.json(
      { error: "managerId 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  const members = getUsersByManagerId(managerId);

  const teamMembers: TeamMember[] = members.map((user) => {
    const diagnosis = getDiagnosisByUserId(user.id);
    const eduRequests = getEduRequestsByUserId(user.id);
    const hasPendingEduRequest = eduRequests.some(
      (r) => r.status === "Pending"
    );

    let displayStatus: TeamMember["displayStatus"];
    if (!diagnosis) {
      displayStatus = "진단 미실시";
    } else if (hasPendingEduRequest) {
      displayStatus = "교육비 승인 대기";
    } else {
      displayStatus = "진단 완료";
    }

    return {
      user,
      diagnosisStatus: diagnosis ? "완료" : "미실시",
      hasPendingEduRequest,
      displayStatus,
    };
  });

  return NextResponse.json(teamMembers);
}
