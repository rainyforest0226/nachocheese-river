"use client";

import { Suspense } from "react";
import MemberDetailContent from "@/components/MemberDetailContent";

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-600 text-lg">팀원 정보를 불러오는 중...</p>
      </div>
    </div>
  );
}

export default function MemberDetailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <MemberDetailContent />
    </Suspense>
  );
}
