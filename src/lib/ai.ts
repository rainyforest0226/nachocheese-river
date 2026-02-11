import { SurveyData, AiReport } from "@/types";

const COMPETENCY_LABELS: Record<string, string> = {
  leadership: "리더십",
  communication: "커뮤니케이션",
  problemSolving: "문제 해결",
  strategicThinking: "전략적 사고",
  teamwork: "팀워크",
  expertise: "전문성",
};

function buildPrompt(data: SurveyData): string {
  const scores = Object.entries(data.competencies)
    .map(([key, value]) => `- ${COMPETENCY_LABELS[key]}: ${value}/5`)
    .join("\n");

  return `당신은 HR 전문가다. 사용자의 커리어 지향점(${data.careerGoal})을 기준으로 부족한 역량(점수가 낮은 항목)을 분석하고, 구체적인 육성 가이드와 추천 교육 방향을 제시하라.

사용자 이름: ${data.userName}
커리어 지향점: ${data.careerGoal}

역량 평가 결과:
${scores}

다음 JSON 형식으로만 응답하라:
{
  "summary": "전체 분석 요약 (2-3문장)",
  "weaknesses": ["부족한 역량 1에 대한 설명", "부족한 역량 2에 대한 설명"],
  "developmentGuide": ["육성 가이드 1", "육성 가이드 2", "육성 가이드 3"],
  "recommendedTraining": ["추천 교육 1", "추천 교육 2", "추천 교육 3"]
}`;
}

export async function generateAiReport(data: SurveyData): Promise<AiReport> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const { default: OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey });
      const prompt = buildPrompt(data);

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "당신은 경험이 풍부한 HR 전문가입니다. 반드시 유효한 JSON 형식으로만 응답하세요.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0]?.message?.content;
      if (content) {
        return JSON.parse(content) as AiReport;
      }
    } catch (error) {
      console.error("OpenAI API error, falling back to mock:", error);
    }
  }

  return generateMockReport(data);
}

function generateMockReport(data: SurveyData): AiReport {
  const entries = Object.entries(data.competencies) as [string, number][];
  const sorted = entries.sort((a, b) => a[1] - b[1]);
  const weakAreas = sorted.slice(0, 2);
  const strongAreas = sorted.slice(-2);

  const goalKo =
    data.careerGoal === "Leader"
      ? "리더"
      : data.careerGoal === "Expert"
        ? "전문가"
        : data.careerGoal === "Manager"
          ? "관리자"
          : "창업가";

  return {
    summary: `${data.userName}님은 ${goalKo} 경로를 지향하고 있습니다. ${COMPETENCY_LABELS[strongAreas[1][0]]}과 ${COMPETENCY_LABELS[strongAreas[0][0]]} 영역에서 강점을 보이나, ${COMPETENCY_LABELS[weakAreas[0][0]]}과 ${COMPETENCY_LABELS[weakAreas[1][0]]} 역량의 보강이 필요합니다. ${goalKo}로 성장하기 위해 체계적인 역량 개발 계획을 수립할 것을 권장합니다.`,
    weaknesses: weakAreas.map(
      ([key, score]) =>
        `${COMPETENCY_LABELS[key]} (${score}/5): ${goalKo} 역할에서 필수적인 역량이나 현재 평균 이하 수준입니다. 이 영역의 집중적인 개발이 ${goalKo}로의 성장에 핵심이 될 것입니다.`
    ),
    developmentGuide: [
      `${COMPETENCY_LABELS[weakAreas[0][0]]} 역량 강화를 위해 관련 프로젝트에 주도적으로 참여하고, 사내 멘토링 프로그램을 활용하세요.`,
      `${COMPETENCY_LABELS[weakAreas[1][0]]} 향상을 위해 주간 단위 자기 점검 루틴을 만들고, 동료 피드백을 적극 수집하세요.`,
      `${COMPETENCY_LABELS[strongAreas[1][0]]} 강점을 활용하여 약점 영역의 학습을 가속화하는 크로스-스킬링 전략을 추천합니다.`,
    ],
    recommendedTraining: [
      `[핵심] ${COMPETENCY_LABELS[weakAreas[0][0]]} 마스터 클래스 - 실전 사례 기반 워크숍`,
      `[추천] ${goalKo} 역할을 위한 ${COMPETENCY_LABELS[weakAreas[1][0]]} 집중 과정`,
      `[심화] ${goalKo} 리더십 종합 프로그램 - ${COMPETENCY_LABELS[strongAreas[1][0]]}과 ${COMPETENCY_LABELS[weakAreas[0][0]]} 통합 과정`,
    ],
  };
}
