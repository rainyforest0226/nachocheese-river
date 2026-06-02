# Atelier — 웨딩 무드보드 웹 애플리케이션

예비 부부가 웨딩 촬영·본식 레퍼런스 이미지를 한곳에 모아 체계적으로 관리하고,
웨딩 업체(헬퍼·스튜디오 등)와 **읽기 전용 공유 링크**·**16:9 PDF**로 전문적으로 공유하기 위한 웹앱입니다.

기능명세서(`프로젝트 개요 / 주요 기능 목록`)의 5개 영역을 모두 구현했습니다.

## 빠른 시작

```bash
npm install
npm start
# http://localhost:3000
```

서버 최초 실행 시 데모 관리자 계정이 자동 생성됩니다.

| 구분 | 이메일 | 비밀번호 |
|---|---|---|
| 관리자 | `admin@moodboard.kr` | `admin1234` |

일반 사용자는 화면에서 직접 회원가입하면 됩니다.
환경변수 `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `PORT`로 재정의할 수 있습니다.

## 기술 스택

- **백엔드** Node.js + Express, `express-session`(쿠키 세션), `bcryptjs`(비밀번호 해시), `multer`(이미지 업로드)
- **데이터** `data/db.json` 파일 저장소 — 네이티브 모듈 컴파일 없이 어디서나 실행 가능
- **이미지** `uploads/` 디렉터리에 저장 (10MB 제한, JPG/PNG/WEBP/GIF 검증)
- **프론트** 의존성 없는 vanilla JS SPA(해시 라우팅) — `public/`
- **디자인** 화이트·아이보리·웜그레이 미니멀 팔레트, 세리프 로고 / 모노스페이스 라벨 (명세 5장)

> `data/`와 `uploads/`는 런타임 생성물이며 `.gitignore` 처리되어 있습니다.

## 기능 ↔ 명세 매핑

### 1. 통합 무드보드 생성 및 편집
- 6개 카테고리(촬영 컨셉·드레스·예복·헤어·메이크업·부케) 칩 선택 후 고정 3열 그리드 업로드
- 이미지 검증(형식·10MB), 업로드/삭제(확인 다이얼로그)/교체, 이미지별 메모
- 정보 패널 7개 필드(DATE·STUDIO·DRESS·MAKE-UP IN·OUT·HAIR·TIME·DIRECTOR·BOUQUET) 입력·저장·취소·초기값 로드

### 2. 가봉·시안 상세 기록 탭
- 촬영가봉 / 촬영시안 / 본식가봉·시안 3개 탭 (탭별 데이터 독립)
- 각 탭에서 **좋아하는 드레스 / 싫어하는 드레스** 섹션을 색상으로 구분 (세이지 / 더스티 로즈)
- 이미지 + 텍스트 항목 추가, 텍스트 수정·이미지 교체·삭제(확인)

### 3. 전문적인 공유 및 내보내기
- `/#/share/{token}` 고유 읽기 전용 공유 링크 생성·복사·활성/비활성 관리
- 공유 뷰는 로그인 없이 접근, 모든 편집 기능 비활성화(읽기 전용 배너)
- **PDF 내보내기**: 16:9(1280×720) 인쇄 레이아웃 — 표지·정보패널, 카테고리별 이미지, 가봉·시안 페이지. 브라우저 인쇄 → "PDF로 저장"

### 4. 사용자 인증 및 관리자 기능
- 이메일 회원가입/로그인, 이메일 형식·중복 검증, bcrypt 해시, 7일 세션 쿠키
- 관리자: 전체 무드보드 목록 조회(검색·정렬), 상세 열람(이미지·정보패널·가봉시안)
- 비관리자의 관리자 API 접근은 403 차단

### 5. 미니멀 디자인 및 UX
- 화이트(#FAFAFA)·아이보리(#F5E6D3)·웜그레이(#9B8B7E) 팔레트, 8px 여백 시스템
- 세리프 로고(Cormorant Garamond), 모노스페이스 라벨(IBM Plex Mono) — 네트워크 차단 시 시스템 폰트 폴백
- 이미지 중심 그리드 + 충분한 여백, 토스트 피드백, 데스크톱/태블릿 반응형

## 주요 API

| 메서드 | 경로 | 설명 |
|---|---|---|
| POST | `/api/auth/signup` `/login` `/logout` | 인증 |
| GET/POST | `/api/boards` | 내 보드 목록 / 생성 |
| GET/PUT/DELETE | `/api/boards/:id` | 보드 조회(소유자·관리자) / 제목·정보 / 삭제 |
| POST/PUT/DELETE | `/api/boards/:id/images[/:imgId]` | 업로드 / 메모·교체 / 삭제 |
| POST/PUT/DELETE | `/api/boards/:id/fitting[/:itemId]` | 가봉·시안 항목 CRUD |
| GET/POST | `/api/boards/:id/shares` · PATCH `/api/shares/:token` | 공유 링크 관리 |
| GET | `/api/share/:token` | 공개 읽기 전용 (인증 불필요) |
| GET | `/api/admin/boards` | 관리자 전체 목록 (검색·정렬) |

## 디렉터리 구조

```
server.js        Express 서버 · API 라우트
db.js            JSON 파일 데이터 저장소
public/
  index.html     SPA 셸
  styles.css     디자인 시스템 + 16:9 인쇄(PDF) 스타일
  app.js         SPA 라우팅 · 화면 · API 연동
```
