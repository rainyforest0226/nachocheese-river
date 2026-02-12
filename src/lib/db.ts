import { User, Diagnosis, EduRequest, IdpReport, CompetencyScores } from "@/types";

// In-memory data store (simulates database)
interface DB {
  users: User[];
  diagnoses: Diagnosis[];
  eduRequests: EduRequest[];
  idpReports: IdpReport[];
}

const db: DB = {
  users: [],
  diagnoses: [],
  eduRequests: [],
  idpReports: [],
};

// ========== SEED DATA ==========
function seedIfEmpty() {
  if (db.users.length > 0) return;

  // Manager account
  db.users.push({
    id: "mgr-001",
    name: "김부장",
    team: "전략기획팀",
    position: "부장",
    employeeNumber: "EMP-2020-001",
    role: "Manager",
    isFocusGroup: false,
    managerId: null,
  });

  // Talent accounts (team members under the manager)
  db.users.push(
    {
      id: "tal-001",
      name: "이수현",
      team: "전략기획팀",
      position: "대리",
      employeeNumber: "EMP-2022-010",
      role: "Talent",
      isFocusGroup: true,
      managerId: "mgr-001",
    },
    {
      id: "tal-002",
      name: "박지민",
      team: "전략기획팀",
      position: "사원",
      employeeNumber: "EMP-2023-005",
      role: "Talent",
      isFocusGroup: true,
      managerId: "mgr-001",
    },
    {
      id: "tal-003",
      name: "최영호",
      team: "전략기획팀",
      position: "과장",
      employeeNumber: "EMP-2021-008",
      role: "Talent",
      isFocusGroup: false,
      managerId: "mgr-001",
    },
    {
      id: "tal-004",
      name: "정다은",
      team: "전략기획팀",
      position: "대리",
      employeeNumber: "EMP-2022-015",
      role: "Talent",
      isFocusGroup: true,
      managerId: "mgr-001",
    }
  );

  // Diagnoses - some have completed, some haven't
  // tal-001: completed diagnosis
  db.diagnoses.push({
    id: "diag-001",
    userId: "tal-001",
    competencies: {
      leadership: 3,
      communication: 4,
      problemSolving: 2,
      strategicThinking: 3,
      teamwork: 5,
      expertise: 4,
    },
    careerGoal: "Expert",
    createdAt: "2025-01-15T09:00:00Z",
  });

  // tal-002: completed diagnosis
  db.diagnoses.push({
    id: "diag-002",
    userId: "tal-002",
    competencies: {
      leadership: 2,
      communication: 3,
      problemSolving: 4,
      strategicThinking: 2,
      teamwork: 3,
      expertise: 3,
    },
    careerGoal: "Leader",
    createdAt: "2025-01-16T10:00:00Z",
  });

  // tal-004: completed diagnosis
  db.diagnoses.push({
    id: "diag-003",
    userId: "tal-004",
    competencies: {
      leadership: 4,
      communication: 3,
      problemSolving: 3,
      strategicThinking: 5,
      teamwork: 4,
      expertise: 2,
    },
    careerGoal: "Manager",
    createdAt: "2025-01-18T14:00:00Z",
  });

  // tal-003: NO diagnosis (미실시)

  // IDP Reports
  db.idpReports.push(
    {
      id: "rpt-001",
      userId: "tal-001",
      diagnosisId: "diag-001",
      aiAnalysis: {
        summary:
          "이수현님은 전문가 경로를 지향하고 있습니다. 팀워크와 커뮤니케이션 영역에서 강점을 보이나, 문제 해결과 리더십 역량의 보강이 필요합니다.",
        weaknesses: [
          "문제 해결 (2/5): 전문가 역할에서 핵심적인 역량이나 현재 평균 이하 수준입니다.",
          "리더십 (3/5): 전문가로 성장하면서도 리더십은 필수적인 역량입니다.",
        ],
        developmentGuide: [
          "문제 해결 역량 강화를 위해 사내 케이스 스터디에 적극 참여하세요.",
          "리더십 향상을 위해 소규모 프로젝트 리딩 기회를 잡으세요.",
          "팀워크 강점을 활용하여 협업 기반의 문제 해결 연습을 하세요.",
        ],
        recommendedTraining: [
          "[핵심] 문제 해결 마스터 클래스 - 실전 사례 기반 워크숍",
          "[추천] 전문가를 위한 리더십 집중 과정",
          "[심화] 전문가 리더십 종합 프로그램",
        ],
      },
      createdAt: "2025-01-15T10:00:00Z",
    },
    {
      id: "rpt-002",
      userId: "tal-002",
      diagnosisId: "diag-002",
      aiAnalysis: {
        summary:
          "박지민님은 리더 경로를 지향하고 있습니다. 문제 해결 역량에서 강점을 보이나, 리더십과 전략적 사고 역량의 집중 개발이 필요합니다.",
        weaknesses: [
          "리더십 (2/5): 리더 역할의 핵심 역량으로 시급한 개발이 필요합니다.",
          "전략적 사고 (2/5): 장기적 비전 수립과 전략 기획 능력이 부족합니다.",
        ],
        developmentGuide: [
          "리더십 역량을 위해 팀 프로젝트 리딩 기회를 적극 활용하세요.",
          "전략적 사고 향상을 위해 경영 전략 스터디 그룹에 참여하세요.",
          "문제 해결 강점을 바탕으로 전략적 의사결정 연습을 하세요.",
        ],
        recommendedTraining: [
          "[핵심] 신임 리더를 위한 리더십 기초 과정",
          "[추천] 전략적 사고와 기획력 향상 과정",
          "[심화] 리더 역할 전환 종합 프로그램",
        ],
      },
      createdAt: "2025-01-16T11:00:00Z",
    },
    {
      id: "rpt-003",
      userId: "tal-004",
      diagnosisId: "diag-003",
      aiAnalysis: {
        summary:
          "정다은님은 관리자 경로를 지향하고 있습니다. 전략적 사고와 리더십에서 강점을 보이나, 전문성과 커뮤니케이션 역량의 보강이 필요합니다.",
        weaknesses: [
          "전문성 (2/5): 관리자 역할에서도 업무 전문성은 기본 요건입니다.",
          "커뮤니케이션 (3/5): 관리자로서 팀원과의 소통 능력이 더 필요합니다.",
        ],
        developmentGuide: [
          "전문성 강화를 위해 직무 관련 자격증 취득을 추진하세요.",
          "커뮤니케이션 향상을 위해 발표 및 퍼실리테이션 연습을 하세요.",
          "전략적 사고 강점을 활용하여 팀 커뮤니케이션 체계를 개선하세요.",
        ],
        recommendedTraining: [
          "[핵심] 직무 전문성 심화 과정 - 실무 역량 강화",
          "[추천] 관리자를 위한 커뮤니케이션 스킬 향상 과정",
          "[심화] 관리자 종합 역량 개발 프로그램",
        ],
      },
      createdAt: "2025-01-18T15:00:00Z",
    }
  );

  // Education requests - some pending, some approved
  db.eduRequests.push(
    {
      id: "edu-001",
      userId: "tal-001",
      courseName: "문제 해결 마스터 클래스 - 실전 사례 기반 워크숍",
      cost: 500000,
      reason: "문제 해결 역량이 2/5로 가장 부족하여 집중 보강이 필요합니다.",
      status: "Pending",
      approverId: null,
      createdAt: "2025-01-20T09:00:00Z",
    },
    {
      id: "edu-002",
      userId: "tal-002",
      courseName: "신임 리더를 위한 리더십 기초 과정",
      cost: 350000,
      reason: "리더 경로 지향 중 리더십 역량이 2/5로 시급한 개발이 필요합니다.",
      status: "Pending",
      approverId: null,
      createdAt: "2025-01-21T10:00:00Z",
    },
    {
      id: "edu-003",
      userId: "tal-004",
      courseName: "직무 전문성 심화 과정",
      cost: 450000,
      reason: "전문성 역량이 2/5로 가장 부족하며, 관리자 역할의 기본 요건입니다.",
      status: "Pending",
      approverId: null,
      createdAt: "2025-01-22T11:00:00Z",
    }
  );
}

// Initialize with seed data
seedIfEmpty();

// ========== QUERY FUNCTIONS ==========

export function getUsers(): User[] {
  return db.users;
}

export function getUserById(id: string): User | undefined {
  return db.users.find((u) => u.id === id);
}

export function getUsersByManagerId(managerId: string): User[] {
  return db.users.filter((u) => u.managerId === managerId);
}

export function getDiagnosisByUserId(userId: string): Diagnosis | undefined {
  return db.diagnoses.find((d) => d.userId === userId);
}

export function getIdpReportByUserId(userId: string): IdpReport | undefined {
  return db.idpReports.find((r) => r.userId === userId);
}

export function getEduRequestsByUserId(userId: string): EduRequest[] {
  return db.eduRequests.filter((e) => e.userId === userId);
}

export function getEduRequestById(id: string): EduRequest | undefined {
  return db.eduRequests.find((e) => e.id === id);
}

export function updateEduRequestStatus(
  id: string,
  status: "Approved" | "Rejected",
  approverId: string
): EduRequest | undefined {
  const req = db.eduRequests.find((e) => e.id === id);
  if (req) {
    req.status = status;
    req.approverId = approverId;
  }
  return req;
}

export function createEduRequest(
  data: Omit<EduRequest, "id" | "status" | "approverId" | "createdAt">
): EduRequest {
  const req: EduRequest = {
    ...data,
    id: `edu-${Date.now()}`,
    status: "Pending",
    approverId: null,
    createdAt: new Date().toISOString(),
  };
  db.eduRequests.push(req);
  return req;
}

export function createDiagnosis(
  data: Omit<Diagnosis, "id" | "createdAt">
): Diagnosis {
  const diag: Diagnosis = {
    ...data,
    id: `diag-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.diagnoses.push(diag);
  return diag;
}

export function createIdpReport(
  data: Omit<IdpReport, "id" | "createdAt">
): IdpReport {
  const rpt: IdpReport = {
    ...data,
    id: `rpt-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.idpReports.push(rpt);
  return rpt;
}

export function resetAndSeed() {
  db.users.length = 0;
  db.diagnoses.length = 0;
  db.eduRequests.length = 0;
  db.idpReports.length = 0;
  seedIfEmpty();
}
