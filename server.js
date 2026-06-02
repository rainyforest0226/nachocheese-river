/**
 * 웨딩 무드보드 웹 애플리케이션 서버
 * - 이메일 기반 인증(회원가입/로그인/세션)
 * - 무드보드 CRUD, 카테고리별 이미지 업로드/삭제/교체, 정보 패널
 * - 가봉·시안 탭(좋아요/싫어요) 항목 관리
 * - 읽기 전용 공유 링크 생성/관리
 * - 관리자 전체 무드보드 조회/열람
 */
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
// 업로드 위치도 환경변수로 재정의 가능 (예: Fly.io 영구 볼륨 /data/uploads)
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---- 업로드 설정 (최대 10MB, 이미지 형식만) ----
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.img';
    cb(null, `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
    cb(new Error('지원하지 않는 이미지 형식입니다. (JPG, PNG, WEBP, GIF만 허용)'));
  },
});

// ---- 미들웨어 ----
app.use(express.json({ limit: '1mb' }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'wedding-moodboard-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 7 }, // 7일
  })
);
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// ---- 인증 헬퍼 ----
function currentUser(req) {
  if (!req.session.userId) return null;
  return db.findUserById(req.session.userId) || null;
}
function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: '로그인이 필요합니다.' });
  req.user = user;
  next();
}
function requireAdmin(req, res, next) {
  const user = currentUser(req);
  if (!user || user.role !== 'admin') return res.status(403).json({ error: '관리자 권한이 필요합니다.' });
  req.user = user;
  next();
}
function publicUser(u) {
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt };
}
function ownsBoard(user, board) {
  return board && (board.ownerId === user.id || user.role === 'admin');
}
function deleteUpload(url) {
  if (!url) return;
  const file = path.join(UPLOAD_DIR, path.basename(url));
  fs.promises.unlink(file).catch(() => {});
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ===================== 인증 (4. 사용자 인증) =====================
app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ error: '유효한 이메일을 입력해주세요.' });
  if (!password || password.length < 6) return res.status(400).json({ error: '비밀번호는 6자 이상이어야 합니다.' });
  if (db.findUserByEmail(email)) return res.status(409).json({ error: '이미 가입된 이메일입니다.' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = db.createUser({ email, name: name || email.split('@')[0], passwordHash });
  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = db.findUserByEmail(email || '');
  if (!user) return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  const ok = await bcrypt.compare(password || '', user.passwordHash);
  if (!ok) return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/auth/me', (req, res) => {
  res.json({ user: publicUser(currentUser(req)) });
});

// ===================== 무드보드 (1. 통합 무드보드) =====================
app.get('/api/boards', requireAuth, (req, res) => {
  res.json({ boards: db.listBoardsByOwner(req.user.id) });
});

app.post('/api/boards', requireAuth, (req, res) => {
  const { title } = req.body || {};
  const board = db.createBoard(req.user.id, (title || '').trim() || '나의 웨딩 무드보드');
  res.json({ board });
});

app.get('/api/boards/:id', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  if (!ownsBoard(req.user, board)) return res.status(403).json({ error: '접근 권한이 없습니다.' });
  res.json({ board, owner: publicUser(db.findUserById(board.ownerId)) });
});

app.put('/api/boards/:id', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const { title, info } = req.body || {};
  if (typeof title === 'string' && title.trim()) board.title = title.trim();
  if (info && typeof info === 'object') {
    for (const key of Object.keys(board.info)) {
      if (typeof info[key] === 'string') board.info[key] = info[key].slice(0, 500);
    }
  }
  db.touchBoard(board);
  res.json({ board });
});

app.delete('/api/boards/:id', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  board.images.forEach((img) => deleteUpload(img.url));
  board.fittingItems.forEach((it) => deleteUpload(it.url));
  db.deleteBoard(board.id);
  res.json({ ok: true });
});

// ---- 카테고리 이미지 업로드 (1.1) ----
app.post('/api/boards/:id/images', requireAuth, upload.single('image'), (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  }
  const category = req.body.category;
  if (!db.CATEGORIES.includes(category)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(400).json({ error: '유효하지 않은 카테고리입니다.' });
  }
  if (!req.file) return res.status(400).json({ error: '이미지 파일이 필요합니다.' });
  const image = {
    id: db.id(),
    category,
    url: '/uploads/' + req.file.filename,
    filename: req.file.originalname,
    note: '',
    createdAt: db.now(),
  };
  board.images.push(image);
  db.touchBoard(board);
  res.json({ image });
});

// ---- 이미지 메모 수정 ----
app.put('/api/boards/:id/images/:imageId', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const img = board.images.find((i) => i.id === req.params.imageId);
  if (!img) return res.status(404).json({ error: '이미지를 찾을 수 없습니다.' });
  if (typeof req.body.note === 'string') img.note = req.body.note.slice(0, 300);
  db.touchBoard(board);
  res.json({ image: img });
});

// ---- 이미지 교체 (1.6) ----
app.post('/api/boards/:id/images/:imageId/replace', requireAuth, upload.single('image'), (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  }
  const img = board.images.find((i) => i.id === req.params.imageId);
  if (!img) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '이미지를 찾을 수 없습니다.' });
  }
  if (!req.file) return res.status(400).json({ error: '새 이미지 파일이 필요합니다.' });
  deleteUpload(img.url);
  img.url = '/uploads/' + req.file.filename;
  img.filename = req.file.originalname;
  db.touchBoard(board);
  res.json({ image: img });
});

// ---- 이미지 삭제 (1.5) ----
app.delete('/api/boards/:id/images/:imageId', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const img = board.images.find((i) => i.id === req.params.imageId);
  if (!img) return res.status(404).json({ error: '이미지를 찾을 수 없습니다.' });
  deleteUpload(img.url);
  board.images = board.images.filter((i) => i.id !== req.params.imageId);
  db.touchBoard(board);
  res.json({ ok: true });
});

// ===================== 가봉·시안 (2. 가봉·시안 탭) =====================
app.post('/api/boards/:id/fitting', requireAuth, upload.single('image'), (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  }
  const { tab, sentiment, text } = req.body;
  if (!db.FITTING_TABS.includes(tab)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(400).json({ error: '유효하지 않은 탭입니다.' });
  }
  if (!['like', 'dislike'].includes(sentiment)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(400).json({ error: '유효하지 않은 분류입니다.' });
  }
  const item = {
    id: db.id(),
    tab,
    sentiment,
    url: req.file ? '/uploads/' + req.file.filename : '',
    filename: req.file ? req.file.originalname : '',
    text: (text || '').slice(0, 500),
    createdAt: db.now(),
  };
  board.fittingItems.push(item);
  db.touchBoard(board);
  res.json({ item });
});

// ---- 가봉·시안 항목 텍스트 수정 (2.4.2) ----
app.put('/api/boards/:id/fitting/:itemId', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const item = board.fittingItems.find((i) => i.id === req.params.itemId);
  if (!item) return res.status(404).json({ error: '항목을 찾을 수 없습니다.' });
  if (typeof req.body.text === 'string') item.text = req.body.text.slice(0, 500);
  db.touchBoard(board);
  res.json({ item });
});

// ---- 가봉·시안 항목 이미지 교체 (2.4.1) ----
app.post('/api/boards/:id/fitting/:itemId/replace', requireAuth, upload.single('image'), (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  }
  const item = board.fittingItems.find((i) => i.id === req.params.itemId);
  if (!item) {
    if (req.file) deleteUpload('/uploads/' + req.file.filename);
    return res.status(404).json({ error: '항목을 찾을 수 없습니다.' });
  }
  if (!req.file) return res.status(400).json({ error: '새 이미지 파일이 필요합니다.' });
  deleteUpload(item.url);
  item.url = '/uploads/' + req.file.filename;
  item.filename = req.file.originalname;
  db.touchBoard(board);
  res.json({ item });
});

// ---- 가봉·시안 항목 삭제 (2.4.3) ----
app.delete('/api/boards/:id/fitting/:itemId', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const item = board.fittingItems.find((i) => i.id === req.params.itemId);
  if (!item) return res.status(404).json({ error: '항목을 찾을 수 없습니다.' });
  deleteUpload(item.url);
  board.fittingItems = board.fittingItems.filter((i) => i.id !== req.params.itemId);
  db.touchBoard(board);
  res.json({ ok: true });
});

// ===================== 공유 (3. 전문적인 공유) =====================
app.get('/api/boards/:id/shares', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  res.json({ shares: db.listSharesByBoard(board.id) });
});

app.post('/api/boards/:id/shares', requireAuth, (req, res) => {
  const board = db.findBoard(req.params.id);
  if (!board || !ownsBoard(req.user, board)) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const share = db.createShare(board.id);
  res.json({ share });
});

app.patch('/api/shares/:token', requireAuth, (req, res) => {
  const share = db.findShare(req.params.token);
  if (!share) return res.status(404).json({ error: '공유 링크를 찾을 수 없습니다.' });
  const board = db.findBoard(share.boardId);
  if (!board || !ownsBoard(req.user, board)) return res.status(403).json({ error: '권한이 없습니다.' });
  db.setShareActive(req.params.token, !!req.body.active);
  res.json({ share });
});

// ---- 공유 링크 읽기 전용 데이터 (3.3) - 인증 불필요 ----
app.get('/api/share/:token', (req, res) => {
  const share = db.findShare(req.params.token);
  if (!share || !share.active) return res.status(404).json({ error: '유효하지 않거나 비활성화된 공유 링크입니다.' });
  const board = db.findBoard(share.boardId);
  if (!board) return res.status(404).json({ error: '무드보드를 찾을 수 없습니다.' });
  const owner = db.findUserById(board.ownerId);
  res.json({ board, owner: owner ? { name: owner.name } : null, readOnly: true });
});

// ===================== 관리자 (4.4 / 4.5) =====================
app.get('/api/admin/boards', requireAdmin, (req, res) => {
  const { q, sort } = req.query;
  let boards = db.listAllBoards().map((b) => {
    const owner = db.findUserById(b.ownerId);
    return {
      id: b.id,
      title: b.title,
      ownerName: owner ? owner.name : '(삭제된 사용자)',
      ownerEmail: owner ? owner.email : '',
      imageCount: b.images.length,
      fittingCount: b.fittingItems.length,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    };
  });
  if (q) {
    const needle = String(q).toLowerCase();
    boards = boards.filter(
      (b) =>
        b.title.toLowerCase().includes(needle) ||
        b.ownerName.toLowerCase().includes(needle) ||
        b.ownerEmail.toLowerCase().includes(needle)
    );
  }
  if (sort === 'created') boards.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else if (sort === 'name') boards.sort((a, b) => a.ownerName.localeCompare(b.ownerName));
  else boards.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  res.json({ boards });
});

// 관리자 상세 열람은 일반 GET /api/boards/:id 에서 role==='admin' 으로 허용됨

// ---- SPA 폴백 ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---- 에러 핸들러 (업로드 검증 등) ----
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: '파일 크기가 10MB를 초과합니다.' });
  }
  if (err) return res.status(400).json({ error: err.message || '요청 처리 중 오류가 발생했습니다.' });
  next();
});

// ---- 초기 관리자 시드 ----
async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@moodboard.kr';
  if (!db.findUserByEmail(adminEmail)) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin1234', 10);
    db.createUser({ email: adminEmail, name: '관리자', passwordHash, role: 'admin' });
    console.log(`[seed] 관리자 계정 생성: ${adminEmail} / 비밀번호: admin1234`);
  }
}

seedAdmin().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`웨딩 무드보드 서버 실행: http://localhost:${PORT}`);
  });
});
