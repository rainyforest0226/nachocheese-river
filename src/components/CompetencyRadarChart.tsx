"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { CompetencyScores } from "@/types";

interface Props {
  scores: CompetencyScores;
}

const LABELS: Record<keyof CompetencyScores, string> = {
  leadership: "리더십",
  communication: "커뮤니케이션",
  problemSolving: "문제 해결",
  strategicThinking: "전략적 사고",
  teamwork: "팀워크",
  expertise: "전문성",
};

export default function CompetencyRadarChart({ scores }: Props) {
  const data = Object.entries(LABELS).map(([key, label]) => ({
    subject: label,
    score: scores[key as keyof CompetencyScores],
    fullMark: 5,
  }));

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#475569", fontSize: 13, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 5]}
            tickCount={6}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
          />
          <Radar
            name="역량 점수"
            dataKey="score"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
