import { NextRequest, NextResponse } from "next/server";
import { SurveyData } from "@/types";
import { generateAiReport } from "@/lib/ai";

export async function POST(request: NextRequest) {
  try {
    const data: SurveyData = await request.json();

    if (!data.userName || !data.careerGoal || !data.competencies) {
      return NextResponse.json(
        { error: "필수 항목이 누락되었습니다." },
        { status: 400 }
      );
    }

    const report = await generateAiReport(data);

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "AI 리포트 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}
