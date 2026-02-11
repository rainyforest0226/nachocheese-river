"use client";

import { AiReport } from "@/types";

interface Props {
  report: AiReport;
}

export default function AiReportCard({ report }: Props) {
  return (
    <div className="space-y-5">
      {/* 요약 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">
          AI 종합 분석
        </h3>
        <p className="text-sm text-blue-900 leading-relaxed">
          {report.summary}
        </p>
      </div>

      {/* 부족한 역량 */}
      <div>
        <h3 className="text-sm font-semibold text-red-700 mb-2">
          보완이 필요한 역량
        </h3>
        <ul className="space-y-2">
          {report.weaknesses.map((item, i) => (
            <li
              key={i}
              className="flex gap-2 text-sm text-gray-700 bg-red-50 rounded-lg p-3"
            >
              <span className="text-red-500 font-bold shrink-0">!</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 육성 가이드 */}
      <div>
        <h3 className="text-sm font-semibold text-green-700 mb-2">
          육성 가이드
        </h3>
        <ul className="space-y-2">
          {report.developmentGuide.map((item, i) => (
            <li
              key={i}
              className="flex gap-2 text-sm text-gray-700 bg-green-50 rounded-lg p-3"
            >
              <span className="text-green-600 font-bold shrink-0">
                {i + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 추천 교육 */}
      <div>
        <h3 className="text-sm font-semibold text-purple-700 mb-2">
          추천 교육 방향
        </h3>
        <ul className="space-y-2">
          {report.recommendedTraining.map((item, i) => (
            <li
              key={i}
              className="flex gap-2 text-sm text-gray-700 bg-purple-50 rounded-lg p-3"
            >
              <span className="text-purple-600 shrink-0">&#8226;</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
