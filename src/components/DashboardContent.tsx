"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SurveyData, AiReport } from "@/types";
import CompetencyRadarChart from "@/components/CompetencyRadarChart";
import AiReportCard from "@/components/AiReportCard";
import PdfDownloadButton from "@/components/PdfDownloadButton";

export default function DashboardContent() {
  const searchParams = useSearchParams();
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [aiReport, setAiReport] = useState<AiReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const encodedData = searchParams.get("data");
        if (!encodedData) {
          setError("설문 데이터가 없습니다. 설문을 먼저 완료해주세요.");
          setIsLoading(false);
          return;
        }

        const parsed: SurveyData = JSON.parse(
          decodeURIComponent(atob(encodedData))
        );
        setSurveyData(parsed);

        const response = await fetch("/api/ai-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed),
        });

        if (!response.ok) {
          throw new Error("AI 리포트 생성에 실패했습니다.");
        }

        const report: AiReport = await response.json();
        setAiReport(report);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "데이터 로드에 실패했습니다."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-600 text-lg">
            AI가 역량을 분석하고 있습니다...
          </p>
        </div>
      </div>
    );
  }

  if (error || !surveyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <p className="text-red-600 mb-4">{error || "데이터 오류"}</p>
          <a
            href="/"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            설문으로 돌아가기
          </a>
        </div>
      </div>
    );
  }

  const goalLabels: Record<string, string> = {
    Leader: "리더",
    Expert: "전문가",
    Manager: "관리자",
    Entrepreneur: "창업가",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      {/* Header with PDF button */}
      <div className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            IDP 역량 분석 리포트
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {surveyData.userName}님 | 커리어 지향:{" "}
            {goalLabels[surveyData.careerGoal]}
          </p>
        </div>
        <PdfDownloadButton
          targetRef={dashboardRef}
          fileName={`IDP_Report_${surveyData.userName}`}
        />
      </div>

      {/* Dashboard Content */}
      <div
        ref={dashboardRef}
        className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8"
      >
        {/* Title inside PDF area */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {surveyData.userName}님의 역량 분석 결과
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            커리어 지향: {goalLabels[surveyData.careerGoal]} | 분석일:{" "}
            {new Date().toLocaleDateString("ko-KR")}
          </p>
        </div>

        {/* Main Content: Chart (Left) + Report (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Radar Chart */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              6대 역량 진단 차트
            </h3>
            <CompetencyRadarChart scores={surveyData.competencies} />
            {/* Score summary below chart */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              {Object.entries({
                리더십: surveyData.competencies.leadership,
                커뮤니케이션: surveyData.competencies.communication,
                "문제 해결": surveyData.competencies.problemSolving,
                "전략적 사고": surveyData.competencies.strategicThinking,
                팀워크: surveyData.competencies.teamwork,
                전문성: surveyData.competencies.expertise,
              }).map(([label, score]) => (
                <div
                  key={label}
                  className="text-center bg-white rounded-lg p-2 shadow-sm"
                >
                  <div className="text-xs text-gray-500">{label}</div>
                  <div className="text-lg font-bold text-blue-600">
                    {score}
                    <span className="text-xs text-gray-400">/5</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: AI Analysis */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              AI 분석 결과
            </h3>
            {aiReport ? (
              <AiReportCard report={aiReport} />
            ) : (
              <div className="text-gray-500 text-center py-12">
                AI 분석 결과를 불러오는 중...
              </div>
            )}
          </div>
        </div>

        {/* Bottom: Training Application Button (Focus Group only) */}
        {surveyData.isFocusGroup && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-amber-900">
                  핵심 인재 교육비 지원
                </h4>
                <p className="text-sm text-amber-700 mt-1">
                  Focus Group 소속 인재에게는 역량 개발을 위한 교육비가
                  지원됩니다.
                </p>
              </div>
              <button className="px-6 py-3 bg-amber-500 text-white rounded-lg font-semibold hover:bg-amber-600 transition-colors shadow-md whitespace-nowrap">
                교육비 신청
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
