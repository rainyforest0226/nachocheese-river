export interface CompetencyScores {
  leadership: number;
  communication: number;
  problemSolving: number;
  strategicThinking: number;
  teamwork: number;
  expertise: number;
}

export interface SurveyData {
  userName: string;
  careerGoal: "Leader" | "Expert" | "Manager" | "Entrepreneur";
  competencies: CompetencyScores;
  isFocusGroup: boolean;
}

export interface AiReport {
  summary: string;
  weaknesses: string[];
  developmentGuide: string[];
  recommendedTraining: string[];
}

export interface DashboardData {
  surveyData: SurveyData;
  aiReport: AiReport;
}
