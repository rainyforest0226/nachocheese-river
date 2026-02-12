"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  Diagnosis,
  IdpReport,
  EduRequest,
  CoachingTips,
} from "@/types";
import CompetencyRadarChart from "@/components/CompetencyRadarChart";
import AiReportCard from "@/components/AiReportCard";

interface MemberData {
  user: User;
  diagnosis: Diagnosis | null;
  idpReport: IdpReport | null;
  eduRequests: EduRequest[];
}

const GOAL_LABELS: Record<string, string> = {
  Leader: "리더",
  Expert: "전문가",
  Manager: "관리자",
  Entrepreneur: "창업가",
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  Pending: { label: "승인 대기", color: "text-amber-600 bg-amber-50" },
  Approved: { label: "승인 완료", color: "text-green-600 bg-green-50" },
  Rejected: { label: "반려", color: "text-red-600 bg-red-50" },
};

export default function MemberDetailContent() {
  const router = useRouter();
  const params = useParams();
  const { user: authUser } = useAuth();
  const userId = params.userId as string;

  const [memberData, setMemberData] = useState<MemberData | null>(null);
  const [coachingTips, setCoachingTips] = useState<CoachingTips | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCoachingLoading, setIsCoachingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authUser) {
      router.push("/login");
      return;
    }
    if (authUser.role !== "Manager") {
      router.push("/");
      return;
    }

    // Fetch member data
    fetch(`/api/manager/member/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("팀원 정보를 불러오는데 실패했습니다.");
        return res.json();
      })
      .then((data: MemberData) => {
        setMemberData(data);
        setIsLoading(false);

        // If diagnosis exists, fetch coaching tips
        if (data.diagnosis) {
          setIsCoachingLoading(true);
          fetch(`/api/manager/coaching-tips?userId=${userId}`)
            .then((res) => res.json())
            .then((tips) => {
              setCoachingTips(tips);
              setIsCoachingLoading(false);
            })
            .catch(() => setIsCoachingLoading(false));
        }
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  }, [authUser, userId, router]);

  const handleApproval = async (
    requestId: string,
    action: "approve" | "reject"
  ) => {
    if (!authUser) return;
    setProcessingId(requestId);

    try {
      const res = await fetch(`/api/edu-requests/${requestId}/${action}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approverId: authUser.id }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "처리에 실패했습니다.");
      }

      const updated: EduRequest = await res.json();

      // Update local state
      setMemberData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          eduRequests: prev.eduRequests.map((r) =>
            r.id === requestId ? updated : r
          ),
        };
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "처리에 실패했습니다.");
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-600 text-lg">팀원 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !memberData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <p className="text-red-600 mb-4">{error || "데이터 오류"}</p>
          <button
            onClick={() => router.push("/manager")}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            대시보드로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const { user: member, diagnosis, idpReport, eduRequests } = memberData;
  const pendingRequests = eduRequests.filter((r) => r.status === "Pending");
  const processedRequests = eduRequests.filter((r) => r.status !== "Pending");

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              onClick={() => router.push("/manager")}
              className="text-sm text-purple-600 hover:text-purple-800 mb-2 inline-flex items-center gap-1"
            >
              &larr; 대시보드로 돌아가기
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {member.name}님의 IDP 상세 보기
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {member.team} / {member.position} / {member.employeeNumber}
              {member.isFocusGroup && (
                <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                  Focus Group
                </span>
              )}
            </p>
          </div>
        </div>

        {/* No diagnosis case */}
        {!diagnosis && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              진단 미실시
            </h3>
            <p className="text-gray-400">
              {member.name}님은 아직 역량 진단을 실시하지 않았습니다.
            </p>
          </div>
        )}

        {/* Diagnosis exists */}
        {diagnosis && (
          <>
            {/* Read-only IDP Dashboard */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
              <div className="mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-gray-900">
                    {member.name}님의 역량 분석 결과
                  </h2>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded">
                    읽기 전용
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  커리어 지향: {GOAL_LABELS[diagnosis.careerGoal]} | 진단일:{" "}
                  {new Date(diagnosis.createdAt).toLocaleDateString("ko-KR")}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Radar Chart */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    6대 역량 진단 차트
                  </h3>
                  <CompetencyRadarChart scores={diagnosis.competencies} />
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {Object.entries({
                      리더십: diagnosis.competencies.leadership,
                      커뮤니케이션: diagnosis.competencies.communication,
                      "문제 해결": diagnosis.competencies.problemSolving,
                      "전략적 사고": diagnosis.competencies.strategicThinking,
                      팀워크: diagnosis.competencies.teamwork,
                      전문성: diagnosis.competencies.expertise,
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
                  {idpReport ? (
                    <AiReportCard report={idpReport.aiAnalysis} />
                  ) : (
                    <div className="text-gray-400 text-center py-12">
                      AI 분석 리포트가 없습니다.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Coaching Tips Section (Manager-only) */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-6 border-l-4 border-purple-500">
              <div className="flex items-center gap-2 mb-6">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
                <h2 className="text-xl font-bold text-purple-900">
                  AI 코칭 팁 (면담 가이드)
                </h2>
                <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                  관리자 전용
                </span>
              </div>

              {isCoachingLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block w-8 h-8 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-3" />
                  <p className="text-gray-500">
                    AI가 코칭 팁을 생성하고 있습니다...
                  </p>
                </div>
              ) : coachingTips ? (
                <div className="space-y-6">
                  {/* Interview Guide */}
                  <div>
                    <h3 className="text-sm font-semibold text-purple-800 mb-3">
                      면담 가이드
                    </h3>
                    <ul className="space-y-2">
                      {coachingTips.interviewGuide.map((tip, i) => (
                        <li
                          key={i}
                          className="flex gap-3 text-sm text-gray-700 bg-purple-50 rounded-lg p-3"
                        >
                          <span className="text-purple-500 font-bold shrink-0">
                            {i + 1}.
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Strengths to Leverage */}
                  <div>
                    <h3 className="text-sm font-semibold text-green-800 mb-3">
                      활용할 강점
                    </h3>
                    <ul className="space-y-2">
                      {coachingTips.strengthsToLeverage.map((item, i) => (
                        <li
                          key={i}
                          className="flex gap-3 text-sm text-gray-700 bg-green-50 rounded-lg p-3"
                        >
                          <span className="text-green-600 shrink-0">
                            &#10003;
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Development Priorities */}
                  <div>
                    <h3 className="text-sm font-semibold text-orange-800 mb-3">
                      개발 우선순위
                    </h3>
                    <ul className="space-y-2">
                      {coachingTips.developmentPriorities.map((item, i) => (
                        <li
                          key={i}
                          className="flex gap-3 text-sm text-gray-700 bg-orange-50 rounded-lg p-3"
                        >
                          <span className="text-orange-600 font-bold shrink-0">
                            !
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Conversation Starters */}
                  <div>
                    <h3 className="text-sm font-semibold text-blue-800 mb-3">
                      대화 시작 질문
                    </h3>
                    <ul className="space-y-2">
                      {coachingTips.conversationStarters.map((item, i) => (
                        <li
                          key={i}
                          className="flex gap-3 text-sm text-gray-700 bg-blue-50 rounded-lg p-3"
                        >
                          <span className="text-blue-600 shrink-0">Q.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-4">
                  코칭 팁을 불러올 수 없습니다.
                </p>
              )}
            </div>
          </>
        )}

        {/* Education Budget Requests Section */}
        {eduRequests.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 border-l-4 border-amber-500">
            <div className="flex items-center gap-2 mb-6">
              <svg
                className="w-6 h-6 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h2 className="text-xl font-bold text-amber-900">
                교육비 신청 내역
              </h2>
            </div>

            {/* Pending requests - with action buttons */}
            {pendingRequests.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-amber-700 mb-3">
                  승인 대기 중
                </h3>
                <div className="space-y-3">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="border border-amber-200 rounded-xl p-4 bg-amber-50"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">
                            {req.courseName}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            {req.reason}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-sm font-medium text-amber-700">
                              {req.cost.toLocaleString()}원
                            </span>
                            <span className="text-xs text-gray-400">
                              신청일:{" "}
                              {new Date(req.createdAt).toLocaleDateString(
                                "ko-KR"
                              )}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleApproval(req.id, "approve")}
                            disabled={processingId === req.id}
                            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                          >
                            {processingId === req.id ? "처리 중..." : "승인"}
                          </button>
                          <button
                            onClick={() => handleApproval(req.id, "reject")}
                            disabled={processingId === req.id}
                            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                          >
                            {processingId === req.id ? "처리 중..." : "반려"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Processed requests */}
            {processedRequests.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-600 mb-3">
                  처리 완료
                </h3>
                <div className="space-y-2">
                  {processedRequests.map((req) => {
                    const statusInfo = STATUS_LABELS[req.status];
                    return (
                      <div
                        key={req.id}
                        className="border border-gray-200 rounded-xl p-4 bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-700">
                              {req.courseName}
                            </h4>
                            <span className="text-sm text-gray-500">
                              {req.cost.toLocaleString()}원
                            </span>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}
                          >
                            {statusInfo.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
