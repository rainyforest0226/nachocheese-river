"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SurveyData, CompetencyScores } from "@/types";

const COMPETENCIES: { key: keyof CompetencyScores; label: string; description: string }[] = [
  { key: "leadership", label: "리더십", description: "비전 제시, 의사결정, 동기부여 능력" },
  { key: "communication", label: "커뮤니케이션", description: "소통, 발표, 경청, 피드백 능력" },
  { key: "problemSolving", label: "문제 해결", description: "분석적 사고, 창의적 해결, 의사결정 능력" },
  { key: "strategicThinking", label: "전략적 사고", description: "장기적 관점, 시장 분석, 계획 수립 능력" },
  { key: "teamwork", label: "팀워크", description: "협업, 갈등 관리, 팀 빌딩 능력" },
  { key: "expertise", label: "전문성", description: "직무 지식, 기술 역량, 업계 이해도" },
];

const CAREER_GOALS = [
  { value: "Leader" as const, label: "리더 (Leader)", description: "조직을 이끌고 비전을 제시하는 역할" },
  { value: "Expert" as const, label: "전문가 (Expert)", description: "특정 분야의 깊은 전문성을 갖춘 역할" },
  { value: "Manager" as const, label: "관리자 (Manager)", description: "팀과 프로젝트를 효율적으로 관리하는 역할" },
  { value: "Entrepreneur" as const, label: "창업가 (Entrepreneur)", description: "새로운 사업을 기획하고 실행하는 역할" },
];

export default function SurveyPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [careerGoal, setCareerGoal] = useState<SurveyData["careerGoal"]>("Leader");
  const [isFocusGroup, setIsFocusGroup] = useState(false);
  const [scores, setScores] = useState<CompetencyScores>({
    leadership: 3,
    communication: 3,
    problemSolving: 3,
    strategicThinking: 3,
    teamwork: 3,
    expertise: 3,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleScoreChange = (key: keyof CompetencyScores, value: number) => {
    setScores((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;

    setIsSubmitting(true);

    const surveyData: SurveyData = {
      userName,
      careerGoal,
      competencies: scores,
      isFocusGroup,
    };

    const params = new URLSearchParams({
      data: btoa(encodeURIComponent(JSON.stringify(surveyData))),
    });

    router.push(`/dashboard?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI IDP 역량 진단 설문
          </h1>
          <p className="text-gray-600">
            개인 역량을 평가하고 AI 기반 맞춤형 육성 가이드를 받아보세요
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 기본 정보 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">기본 정보</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이름
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="이름을 입력하세요"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  커리어 지향점
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {CAREER_GOALS.map((goal) => (
                    <label
                      key={goal.value}
                      className={`flex flex-col p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        careerGoal === goal.value
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="careerGoal"
                        value={goal.value}
                        checked={careerGoal === goal.value}
                        onChange={() => setCareerGoal(goal.value)}
                        className="sr-only"
                      />
                      <span className="font-medium text-gray-800">{goal.label}</span>
                      <span className="text-xs text-gray-500 mt-1">{goal.description}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="focusGroup"
                  checked={isFocusGroup}
                  onChange={(e) => setIsFocusGroup(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="focusGroup" className="text-sm text-gray-700">
                  핵심 인재 그룹 (Focus Group) 소속
                </label>
              </div>
            </div>
          </div>

          {/* Part 1: 역량 평가 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-1">
              Part 1. 역량 자가 평가
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              각 역량에 대해 1(매우 부족)~5(매우 우수) 점수를 선택하세요
            </p>
            <div className="space-y-6">
              {COMPETENCIES.map((comp) => (
                <div key={comp.key}>
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <span className="font-medium text-gray-800">{comp.label}</span>
                      <span className="text-xs text-gray-500 ml-2">{comp.description}</span>
                    </div>
                    <span className="text-sm font-semibold text-blue-600">
                      {scores[comp.key]}/5
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleScoreChange(comp.key, val)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                          scores[comp.key] === val
                            ? "bg-blue-600 text-white shadow-md"
                            : scores[comp.key] > val
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 제출 버튼 */}
          <button
            type="submit"
            disabled={isSubmitting || !userName.trim()}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-semibold text-lg shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? "분석 중..." : "AI 역량 분석 시작"}
          </button>
        </form>
      </div>
    </div>
  );
}
