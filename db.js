/**
 * 가벼운 JSON 파일 기반 데이터 저장소.
 * 네이티브 모듈(better-sqlite3 등) 컴파일 없이 동작하도록 순수 JS로 구현.
 * 단일 프로세스 데모 환경을 가정하며, 모든 쓰기는 동기적으로 디스크에 반영된다.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 저장 위치는 환경변수로 재정의 가능 (예: Fly.io 영구 볼륨 /data/store)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DATA = {
  users: [],       // { id, email, name, passwordHash, role, createdAt }
  boards: [],      // 무드보드 (아래 createBoard 참고)
  shares: [],      // { token, boardId, active, createdAt }
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
  }
}

function read() {
  ensureStore();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data = JSON.parse(raw);
    // 누락된 컬렉션 보정
    return { ...DEFAULT_DATA, ...data };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

let _data = read();

function persist() {
  fs.writeFileSync(DB_PATH, JSON.stringify(_data, null, 2));
}

function id() {
  return crypto.randomBytes(9).toString('hex');
}

function token() {
  return crypto.randomBytes(16).toString('hex');
}

function now() {
  return new Date().toISOString();
}

// ---- Users ----
function findUserByEmail(email) {
  return _data.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
}

function findUserById(uid) {
  return _data.users.find((u) => u.id === uid);
}

function createUser({ email, name, passwordHash, role = 'user' }) {
  const user = { id: id(), email, name, passwordHash, role, createdAt: now() };
  _data.users.push(user);
  persist();
  return user;
}

function listUsers() {
  return _data.users;
}

// ---- Boards ----
const CATEGORIES = ['concept', 'dress', 'suit', 'hair', 'makeup', 'bouquet'];
const FITTING_TABS = ['shootFitting', 'shootProof', 'mainFitting'];

function createBoard(ownerId, title = '나의 웨딩 무드보드') {
  const board = {
    id: id(),
    ownerId,
    title,
    createdAt: now(),
    updatedAt: now(),
    // 카테고리별 이미지 배열: { id, category, url, filename, note, createdAt }
    images: [],
    // 정보 패널
    info: {
      DATE: '',
      STUDIO: '',
      DRESS: '',
      'MAKE-UP IN·OUT': '',
      'HAIR·TIME': '',
      DIRECTOR: '',
      BOUQUET: '',
    },
    // 가봉·시안 항목: { id, tab, sentiment('like'|'dislike'), url, filename, text, createdAt }
    fittingItems: [],
  };
  _data.boards.push(board);
  persist();
  return board;
}

function findBoard(boardId) {
  return _data.boards.find((b) => b.id === boardId);
}

function listBoardsByOwner(ownerId) {
  return _data.boards
    .filter((b) => b.ownerId === ownerId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function listAllBoards() {
  return _data.boards.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function touchBoard(board) {
  board.updatedAt = now();
  persist();
}

function deleteBoard(boardId) {
  _data.boards = _data.boards.filter((b) => b.id !== boardId);
  _data.shares = _data.shares.filter((s) => s.boardId !== boardId);
  persist();
}

// ---- Shares ----
function createShare(boardId) {
  const share = { token: token(), boardId, active: true, createdAt: now() };
  _data.shares.push(share);
  persist();
  return share;
}

function listSharesByBoard(boardId) {
  return _data.shares
    .filter((s) => s.boardId === boardId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function findShare(tok) {
  return _data.shares.find((s) => s.token === tok);
}

function setShareActive(tok, active) {
  const s = findShare(tok);
  if (s) {
    s.active = active;
    persist();
  }
  return s;
}

module.exports = {
  CATEGORIES,
  FITTING_TABS,
  id,
  now,
  persist,
  raw: () => _data,
  findUserByEmail,
  findUserById,
  createUser,
  listUsers,
  createBoard,
  findBoard,
  listBoardsByOwner,
  listAllBoards,
  touchBoard,
  deleteBoard,
  createShare,
  listSharesByBoard,
  findShare,
  setShareActive,
};
