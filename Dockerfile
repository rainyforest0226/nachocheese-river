# 웨딩 무드보드 — 프로덕션 컨테이너 이미지
FROM node:20-alpine

WORKDIR /app

# 의존성 먼저 설치 (레이어 캐시 활용). 모두 순수 JS라 빌드 도구 불필요.
COPY package*.json ./
RUN npm install --omit=dev

# 애플리케이션 소스 복사
COPY . .

ENV NODE_ENV=production
ENV PORT=3000

# 데이터/업로드는 마운트된 볼륨을 사용하도록 기본값 지정 (fly.toml의 mounts와 일치)
ENV DATA_DIR=/data/store
ENV UPLOAD_DIR=/data/uploads

EXPOSE 3000

CMD ["node", "server.js"]
