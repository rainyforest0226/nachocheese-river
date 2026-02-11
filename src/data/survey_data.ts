// ============================================================
// IDP 설문조사 전체 텍스트 데이터
// ============================================================

// --- Part 0. 인적정보 ---

export interface PersonalInfoField {
  id: string;
  label: string;
  tip?: string;
  example?: string;
  type: 'text' | 'date' | 'textarea';
}

export const PART0_TITLE = 'Part 0. 인적정보 (기본 정보)';
export const PART0_GUIDE =
  "시스템 연동이 가능하면 '확인' 절차만 거치고, 연동이 안 될 경우 직접 입력";

export const PERSONAL_INFO_FIELDS: PersonalInfoField[] = [
  { id: 'name', label: '성명', type: 'text' },
  { id: 'department', label: '소속 (본부/팀)', type: 'text' },
  { id: 'position', label: '현 직급/직책', type: 'text' },
  { id: 'joinDate', label: '입사일 (또는 근속연수)', type: 'text' },
  {
    id: 'jobDuration',
    label: '현 직무 수행 기간',
    tip: "현 직무 수행 기간은 '직무 숙련도'를 판단하는 중요한 변수이므로 필수로 입력",
    type: 'text',
  },
  {
    id: 'education',
    label: '최종 학력 (전공 포함)',
    example: 'OO대학교 경영학 석사',
    type: 'text',
  },
  {
    id: 'certifications',
    label: '보유 핵심 자격증',
    tip: '직무와 관련된 주요 자격증 2~3개 기재',
    type: 'text',
  },
  {
    id: 'recentTraining',
    label: '최근 1년 내 수료한 주요 교육',
    tip: '사내외 직무 관련 교육명 기재',
    type: 'text',
  },
];

// --- Part 1. 역량 진단 ---

export interface CompetencyQuestion {
  id: string;
  tag: string;
  text: string;
}

export interface CompetencyCategory {
  id: string;
  title: string;
  titleEn: string;
  questions: CompetencyQuestion[];
}

export const PART1_TITLE = 'Part 1. 역량 진단 (Competency Assessment)';
export const PART1_GUIDE = {
  purpose: 'IDP 수립을 위한 현재 역량 수준(As-Is) 파악',
  scale: '5점 리커트 척도',
  scaleLabels: [
    { value: 1, label: '매우 미흡' },
    { value: 2, label: '미흡' },
    { value: 3, label: '보통' },
    { value: 4, label: '우수' },
    { value: 5, label: '매우 탁월' },
  ],
};

export const COMPETENCY_CATEGORIES: CompetencyCategory[] = [
  {
    id: 'communication',
    title: '소통',
    titleEn: 'Communication',
    questions: [
      {
        id: 'comm_1',
        tag: '이슈 보고',
        text: '업무 수행 중 발생한 이슈나 잠재적 리스크를 적기에 상위자에게 보고하고, 해결을 위한 대안을 함께 제시하는가?',
      },
      {
        id: 'comm_2',
        tag: '맥락 파악',
        text: '타 부서나 이해관계자의 상황과 조직 내 정치적/문화적 맥락을 고려하여 유연하게 소통하는가?',
      },
    ],
  },
  {
    id: 'collaboration',
    title: '부서 간 협업',
    titleEn: 'Inter-departmental Collaboration',
    questions: [
      {
        id: 'collab_1',
        tag: '프로세스 조정',
        text: '부서 간 이해가 상충될 때, 전사적 관점에서 합의점을 도출하고 업무 프로세스를 효율적으로 조정하는가?',
      },
      {
        id: 'collab_2',
        tag: '정보 전달',
        text: '협업 부서가 원활히 업무를 수행할 수 있도록 필요한 정보와 그 배경(Why)을 적시에 정확하게 공유하는가?',
      },
    ],
  },
  {
    id: 'performance',
    title: '성과 관리',
    titleEn: 'Performance Management',
    questions: [
      {
        id: 'perf_1',
        tag: '리소스 배분',
        text: '목표 달성을 위해 한정된 자원(시간, 인력, 예산)의 우선순위를 정하고 효율적으로 배분하는가?',
      },
      {
        id: 'perf_2',
        tag: '성과 추적',
        text: '핵심성과지표(KPI)의 달성 현황을 주기적으로 모니터링하고, 부진 예상 시 즉각적인 만회 대책을 수립하는가?',
      },
    ],
  },
  {
    id: 'risk',
    title: '리스크 관리',
    titleEn: 'Risk Management',
    questions: [
      {
        id: 'risk_1',
        tag: '대안 마련',
        text: '프로젝트 진행 시 예상되는 시나리오별 리스크를 사전에 식별하고, 구체적인 대응책(Plan B)을 보유하고 있는가?',
      },
      {
        id: 'risk_2',
        tag: '관계 활용',
        text: '문제 해결을 위해 사내외 전문가 네트워크나 유관부서의 지원을 적절히 요청하고 활용할 수 있는가?',
      },
    ],
  },
  {
    id: 'problemSolving',
    title: '분석적 문제 해결',
    titleEn: 'Analytical Problem Solving',
    questions: [
      {
        id: 'ps_1',
        tag: '데이터 기반 사고',
        text: '직관이나 경험에만 의존하지 않고, 객관적인 데이터와 사실(Fact)에 근거하여 문제의 원인을 분석하는가?',
      },
      {
        id: 'ps_2',
        tag: '구조적 접근',
        text: '복잡한 문제를 논리적인 단위로 분해(MECE)하여 접근하고, 근본 원인을 찾아 해결하는가?',
      },
    ],
  },
  {
    id: 'learning',
    title: '지속 학습',
    titleEn: 'Continuous Learning',
    questions: [
      {
        id: 'learn_1',
        tag: '학습 민첩성',
        text: '급변하는 트렌드나 새로운 직무 지식을 빠르게 습득하고, 이를 내재화하려는 노력을 지속하는가?',
      },
      {
        id: 'learn_2',
        tag: '현업 적용',
        text: '교육이나 학습을 통해 얻은 인사이트를 실제 업무 현장에 적용하여 성과를 개선하려고 시도하는가?',
      },
    ],
  },
];

// --- Part 2. 커리어 진단 ---

export const PART2_TITLE = 'Part 2. 커리어 진단 (Career Diagnosis)';
export const PART2_GUIDE =
  '향후 성장 방향성(To-Be) 설정 및 IDP 수립 기초 자료 확보';

// 문항 1: 커리어 지향성 (객관식 - 단일 선택)

export interface CareerOrientationOption {
  id: string;
  label: string;
  labelEn: string;
  description: string;
}

export const CAREER_ORIENTATION_QUESTION =
  '자신이 추구하는 장기적인 커리어 성장 모델은 무엇입니까?';

export const CAREER_ORIENTATION_OPTIONS: CareerOrientationOption[] = [
  {
    id: 'expert',
    label: 'Expert',
    labelEn: '직무 전문가',
    description:
      '특정 영역의 깊이 있는 전문성을 가진 대체 불가능한 전문가',
  },
  {
    id: 'leader',
    label: 'Leader',
    labelEn: '조직 관리자',
    description:
      '조직을 이끌고 사람을 육성하며 경영 의사결정에 참여하는 리더',
  },
  {
    id: 'entrepreneur',
    label: 'Entrepreneur',
    labelEn: '사업가형',
    description:
      '신규 사업을 기획하거나 사내 벤처 등을 주도하는 개척자',
  },
  {
    id: 'balancer',
    label: 'Balancer',
    labelEn: '안정 추구형',
    description:
      '워라밸을 중시하며 현재 직무의 안정적인 수행을 선호',
  },
];

// 문항 2: 커리어 목표 및 고민 (서술형)

export interface CareerOpenQuestion {
  id: string;
  label: string;
  question: string;
  example: string;
}

export const CAREER_OPEN_QUESTIONS: CareerOpenQuestion[] = [
  {
    id: 'shortLongGoal',
    label: '단기/장기 목표',
    question:
      '향후 1년, 그리고 3년 뒤 본인이 도달하고 싶은 모습(Role & Responsibility)은 무엇입니까?',
    example:
      '1년 내 팀 내 파트장, 3년 뒤 전사 TF 주도 PM 등',
  },
  {
    id: 'strengthWeakness',
    label: '강점과 보완점',
    question:
      '위 목표를 달성하기 위해 현재 본인이 보유한 핵심 강점과, 시급히 보완해야 할 역량은 무엇이라고 생각합니까?',
    example: '강점은 분석력이나 협상력이 부족함',
  },
  {
    id: 'currentConcern',
    label: '현재의 고민',
    question:
      '현재 직무를 수행하거나 커리어를 개발하는 데 있어 가장 큰 장애물(Bottleneck)이나 고민은 무엇입니까?',
    example: '운영 업무 과중, 커리어 패스 불명확 등',
  },
  {
    id: 'supportRequest',
    label: '지원 요청',
    question:
      '본인의 성장을 위해 회사나 리더에게 바라는 구체적인 지원 사항(교육, 직무 순환, 멘토링 등)은 무엇입니까?',
    example: '',
  },
];
