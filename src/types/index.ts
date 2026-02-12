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

// User roles
export type UserRole = "Talent" | "Manager" | "Admin";

// User model
export interface User {
  id: string;
  name: string;
  team: string;
  position: string;
  employeeNumber: string;
  role: UserRole;
  isFocusGroup: boolean;
  managerId: string | null;
}

// Diagnosis status for team member display
export type DiagnosisStatus = "미실시" | "완료";

// Team member with status info
export interface TeamMember {
  user: User;
  diagnosisStatus: DiagnosisStatus;
  hasPendingEduRequest: boolean;
  displayStatus: "진단 미실시" | "진단 완료" | "교육비 승인 대기";
}

// Diagnosis record
export interface Diagnosis {
  id: string;
  userId: string;
  competencies: CompetencyScores;
  careerGoal: "Leader" | "Expert" | "Manager" | "Entrepreneur";
  createdAt: string;
}

// Education request
export type EduRequestStatus = "Pending" | "Approved" | "Rejected";

export interface EduRequest {
  id: string;
  userId: string;
  courseName: string;
  cost: number;
  reason: string;
  status: EduRequestStatus;
  approverId: string | null;
  createdAt: string;
}

// IDP Report stored per user
export interface IdpReport {
  id: string;
  userId: string;
  diagnosisId: string;
  aiAnalysis: AiReport;
  createdAt: string;
}

// Coaching tips from AI for manager
export interface CoachingTips {
  interviewGuide: string[];
  strengthsToLeverage: string[];
  developmentPriorities: string[];
  conversationStarters: string[];
}

// Auth context
export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
}
