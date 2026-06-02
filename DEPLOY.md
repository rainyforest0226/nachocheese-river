# 배포 가이드 — Fly.io (데이터 영구 보존)

이미지 업로드와 무드보드 데이터를 **영구 볼륨**에 저장해, 재시작·재배포 후에도 유지되는 방식입니다.
배포가 끝나면 `https://<앱이름>.fly.dev` 형태의 실제 접속 URL이 생성됩니다.

> 코드는 이미 GitHub(`rainyforest0226/nachocheese-river`, 브랜치 `claude/tender-carson-AjRVv`)에 올라가 있습니다.
> 아래는 **본인 PC**에서 한 번만 진행하면 됩니다. (이 작업 컨테이너는 외부 접속이 막혀 있어 직접 URL을 만들 수 없습니다.)

## 0. 준비물
- [Fly.io 계정](https://fly.io/app/sign-up) (무료 가입)
- flyctl CLI 설치
  - macOS: `brew install flyctl`
  - Windows(PowerShell): `iwr https://fly.io/install.ps1 -useb | iex`
  - Linux: `curl -L https://fly.io/install.sh | sh`

## 1. 코드 가져오기
```bash
git clone https://github.com/rainyforest0226/nachocheese-river.git
cd nachocheese-river
git checkout claude/tender-carson-AjRVv
```

## 2. 로그인
```bash
fly auth login
```

## 3. 앱 생성 (배포는 다음 단계에서)
```bash
fly launch --no-deploy --copy-config --name <원하는-고유-앱이름> --region nrt
```
- `<원하는-고유-앱이름>`은 전역에서 유일해야 합니다(예: `my-wedding-moodboard-0418`).
- 이미 있는 `fly.toml`/`Dockerfile`을 그대로 사용합니다. Postgres/Redis는 **No**를 선택하세요.

## 4. 영구 볼륨 생성
```bash
fly volumes create moodboard_data --size 1 --region nrt
```
- 볼륨 이름 `moodboard_data`는 `fly.toml`의 `[[mounts]] source` 값과 반드시 일치해야 합니다.

## 5. 보안 비밀값 설정 (권장)
```bash
fly secrets set SESSION_SECRET="$(openssl rand -hex 32)"
fly secrets set ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="강력한-비밀번호"
```
- 설정하지 않으면 기본 데모 관리자(`admin@moodboard.kr` / `admin1234`)가 생성됩니다. 운영 시 반드시 변경하세요.

## 6. 배포
```bash
fly deploy
```
완료되면 출력에 접속 URL이 표시됩니다:
```bash
fly open          # 브라우저로 바로 열기
fly status        # 상태 확인
fly logs          # 로그 보기
```

## 참고 사항
- **데이터 영구 보존**: 업로드 이미지(`/data/uploads`)와 데이터(`/data/store/db.json`)가 볼륨에 저장됩니다.
- **세션**: 세션은 메모리에 보관되므로, 유휴로 머신이 정지/재기동되면 로그인은 풀립니다(데이터는 유지). 다시 로그인하면 됩니다. 항상 켜두려면 `fly.toml`의 `min_machines_running = 1`로 변경하세요.
- **확장**: 머신을 2대 이상으로 늘리려면 단일 볼륨을 공유할 수 없으므로, 객체 스토리지(S3 등)와 외부 세션 스토어로 전환이 필요합니다. 현재 구성은 단일 머신 데모/소규모 운영에 적합합니다.

## 로컬에서 먼저 확인하려면
```bash
npm install
npm start
# http://localhost:3000  (관리자: admin@moodboard.kr / admin1234)
```
