import { NextRequest, NextResponse } from "next/server";
import {
  getUserById,
  getDiagnosisByUserId,
  getIdpReportByUserId,
} from "@/lib/db";
import { CoachingTips, CompetencyScores } from "@/types";

const COMPETENCY_LABELS: Record<keyof CompetencyScores, string> = {
  leadership: "리더십",
  communication: "커뮤니케이션",
  problemSolving: "문제 해결",
  strategicThinking: "전략적 사고",
  teamwork: "팀워크",
  expertise: "전문성",
};

const GOAL_LABELS: Record<string, string> = {
  Leader: "리더",
  Expert: "전문가",
  Manager: "관리자",
  Entrepreneur: "창업가",
};

function generateCoachingTips(
  userName: string,
  competencies: CompetencyScores,
  careerGoal: string
): CoachingTips {
  const entries = Object.entries(competencies) as [
    keyof CompetencyScores,
    number,
  ][];
  const sorted = [...entries].sort((a, b) => a[1] - b[1]);
  const weakest = sorted.slice(0, 2);
  const strongest = sorted.slice(-2);
  const goalKo = GOAL_LABELS[careerGoal] || careerGoal;

  return {
    interviewGuide: [
      `${userName}님은 ${goalKo} 경로를 지향하고 있습니다. 면담 시 ${goalKo}로서의 구체적인 목표와 타임라인을 함께 설정하세요.`,
      `${COMPETENCY_LABELS[weakest[0][0]]}(${weakest[0][1]}/5) 역량이 가장 낮습니다. "최근 ${COMPETENCY_LABELS[weakest[0][0]]}이 필요했던 상황에서 어떻게 대처했나요?"라고 질문하여 자기 인식 수준을 확인하세요.`,
      `${COMPETENCY_LABELS[strongest[0][0]]}(${strongest[0][1]}/5) 강점을 인정해주고, 이를 활용한 성장 방법을 함께 논의하세요.`,
      `면담 마무리 시 "다음 분기까지 어떤 변화를 만들고 싶은가요?"라는 열린 질문으로 자발적 목표 설정을 유도하세요.`,
    ],
    strengthsToLeverage: [
      `${COMPETENCY_LABELS[strongest[1][0]]}(${strongest[1][1]}/5): 팀 내에서 이 역량이 필요한 프로젝트에 참여시켜 자신감을 높여주세요.`,
      `${COMPETENCY_LABELS[strongest[0][0]]}(${strongest[0][1]}/5): 이 분야의 멘토 역할을 맡겨 리더십 경험을 쌓게 하세요.`,
    ],
    developmentPriorities: [
      `[1순위] ${COMPETENCY_LABELS[weakest[0][0]]}(${weakest[0][1]}/5): ${goalKo} 역할의 핵심 역량입니다. 3개월 내 실질적 개선을 위한 구체적 액션 플랜을 수립하세요.`,
      `[2순위] ${COMPETENCY_LABELS[weakest[1][0]]}(${weakest[1][1]}/5): 중장기적 관점에서 점진적 개발이 필요합니다. 월 1회 관련 활동 참여를 권장하세요.`,
    ],
    conversationStarters: [
      `"요즘 업무에서 가장 보람 있는 부분은 무엇인가요?" - 동기부여 요인을 파악합니다.`,
      `"${COMPETENCY_LABELS[weakest[0][0]]} 역량을 키우기 위해 어떤 지원이 필요한가요?" - 필요한 자원을 확인합니다.`,
      `"5년 후 어떤 모습이 되고 싶은가요?" - 장기적 커리어 비전을 확인합니다.`,
      `"현재 업무에서 가장 어려운 점은 무엇인가요?" - 즉각적인 지원 포인트를 찾습니다.`,
    ],
  };
}

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { error: "userId 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  const user = getUserById(userId);
  if (!user) {
    return NextResponse.json(
      { error: "사용자를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const diagnosis = getDiagnosisByUserId(userId);
  if (!diagnosis) {
    return NextResponse.json(
      { error: "진단 데이터가 없습니다." },
      { status: 404 }
    );
  }

  // Try OpenAI first, fall back to mock
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    try {
      const { default: OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey });
      const report = getIdpReportByUserId(userId);

      const prompt = `당신은 팀 관리자(상위자)를 위한 코칭 전문가입니다. 아래 팀원의 역량 진단 결과를 바탕으로 관리자가 면담에서 활용할 수 있는 코칭 팁을 제공하세요.

팀원 이름: ${user.name}
직급: ${user.position}
커리어 지향: ${diagnosis.careerGoal}
역량 점수:
${Object.entries(diagnosis.competencies)
  .map(
    ([key, value]) =>
      `- ${COMPETENCY_LABELS[key as keyof CompetencyScores]}: ${value}/5`
  )
  .join("\n")}
${report ? `\nAI 분석 요약: ${report.aiAnalysis.summary}` : ""}

다음 JSON 형식으로만 응답하라:
{
  "interviewGuide": ["면담 가이드 1", "면담 가이드 2", "면담 가이드 3", "면담 가이드 4"],
  "strengthsToLeverage": ["활용할 강점 1", "활용할 강점 2"],
  "developmentPriorities": ["개발 우선순위 1", "개발 우선순위 2"],
  "conversationStarters": ["대화 시작 질문 1", "대화 시작 질문 2", "대화 시작 질문 3", "대화 시작 질문 4"]
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "당신은 HR 전문 코칭 컨설턴트입니다. 반드시 유효한 JSON 형식으로만 응답하세요.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0]?.message?.content;
      if (content) {
        return NextResponse.json(JSON.parse(content) as CoachingTips);
      }
    } catch (error) {
      console.error("OpenAI API error for coaching tips, using fallback:", error);
    }
  }

  // Fallback: generate mock coaching tips
  const tips = generateCoachingTips(
    user.name,
    diagnosis.competencies,
    diagnosis.careerGoal
  );
  return NextResponse.json(tips);
}
