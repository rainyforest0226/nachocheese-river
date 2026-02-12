"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { TeamMember } from "@/types";

const STATUS_CONFIG = {
  "진단 미실시": {
    bg: "bg-gray-100",
    text: "text-gray-600",
    border: "border-gray-300",
    dot: "bg-gray-400",
  },
  "진단 완료": {
    bg: "bg-green-100",
    text: "text-green-700",
    border: "border-green-300",
    dot: "bg-green-500",
  },
  "교육비 승인 대기": {
    bg: "bg-amber-100",
    text: "text-amber-700",
    border: "border-amber-300",
    dot: "bg-amber-500",
  },
};

export default function ManagerDashboardContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "Manager") {
      router.push("/");
      return;
    }

    fetch(`/api/manager/team?managerId=${user.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("팀원 목록을 불러오는데 실패했습니다.");
        return res.json();
      })
      .then((data) => {
        setTeamMembers(data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  }, [user, router]);

  const handleLogout = () => {
    router.push("/login");
    window.location.reload();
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

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.push("/login")}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            로그인으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const statusCounts = {
    "진단 미실시": teamMembers.filter(
      (m) => m.displayStatus === "진단 미실시"
    ).length,
    "진단 완료": teamMembers.filter((m) => m.displayStatus === "진단 완료")
      .length,
    "교육비 승인 대기": teamMembers.filter(
      (m) => m.displayStatus === "교육비 승인 대기"
    ).length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              상위자 대시보드
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {user?.name}님 | 팀원 역량 관리
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            로그아웃
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
            <div className="text-2xl font-bold text-gray-800">
              {teamMembers.length}
            </div>
            <div className="text-sm text-gray-500">전체 팀원</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-green-200 p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {statusCounts["진단 완료"]}
            </div>
            <div className="text-sm text-gray-500">진단 완료</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-4 text-center">
            <div className="text-2xl font-bold text-amber-600">
              {statusCounts["교육비 승인 대기"]}
            </div>
            <div className="text-sm text-gray-500">승인 대기</div>
          </div>
        </div>

        {/* Team Members List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">
              팀원 목록
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {teamMembers.map((member) => {
              const config = STATUS_CONFIG[member.displayStatus];
              return (
                <button
                  key={member.user.id}
                  onClick={() => router.push(`/manager/${member.user.id}`)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-purple-700 font-semibold text-sm">
                        {member.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {member.user.name}
                        </span>
                        <span className="text-xs text-gray-400">
                          {member.user.position}
                        </span>
                        {member.user.isFocusGroup && (
                          <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">
                            Focus
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">
                        {member.user.employeeNumber}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${config.dot}`}
                      ></span>
                      {member.displayStatus}
                    </span>
                    <span className="text-gray-300">&rarr;</span>
                  </div>
                </button>
              );
            })}
            {teamMembers.length === 0 && (
              <div className="px-6 py-12 text-center text-gray-400">
                팀원이 없습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
