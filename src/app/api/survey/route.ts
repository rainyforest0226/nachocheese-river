import { NextRequest, NextResponse } from "next/server";
import { SurveyData } from "@/types";

// In-memory store for demo purposes
const surveyStore = new Map<string, SurveyData>();

export async function POST(request: NextRequest) {
  try {
    const data: SurveyData = await request.json();

    if (!data.userName || !data.careerGoal || !data.competencies) {
      return NextResponse.json(
        { error: "필수 항목이 누락되었습니다." },
        { status: 400 }
      );
    }

    const scores = Object.values(data.competencies);
    if (scores.some((s) => s < 1 || s > 5)) {
      return NextResponse.json(
        { error: "역량 점수는 1~5 범위여야 합니다." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    surveyStore.set(id, data);

    return NextResponse.json({ id, message: "설문이 저장되었습니다." });
  } catch {
    return NextResponse.json(
      { error: "설문 저장에 실패했습니다." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  if (id && surveyStore.has(id)) {
    return NextResponse.json(surveyStore.get(id));
  }

  return NextResponse.json(
    { error: "설문 데이터를 찾을 수 없습니다." },
    { status: 404 }
  );
}
