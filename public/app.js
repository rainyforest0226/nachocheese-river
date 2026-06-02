/* =========================================================
   웨딩 무드보드 — 프론트엔드 SPA (vanilla JS)
   해시 라우팅: #/login #/signup #/ #/board/:id #/admin #/share/:token
   ========================================================= */
'use strict';

const CATEGORIES = [
  { key: 'concept', label: '촬영 컨셉' },
  { key: 'dress', label: '드레스' },
  { key: 'suit', label: '예복' },
  { key: 'hair', label: '헤어' },
  { key: 'makeup', label: '메이크업' },
  { key: 'bouquet', label: '부케' },
];
const FITTING_TABS = [
  { key: 'shootFitting', label: '촬영가봉' },
  { key: 'shootProof', label: '촬영시안' },
  { key: 'mainFitting', label: '본식가봉·시안' },
];
const INFO_FIELDS = ['DATE', 'STUDIO', 'DRESS', 'MAKE-UP IN·OUT', 'HAIR·TIME', 'DIRECTOR', 'BOUQUET'];
const catLabel = (k) => (CATEGORIES.find((c) => c.key === k) || {}).label || k;
const tabLabel = (k) => (FITTING_TABS.find((t) => t.key === k) || {}).label || k;

const app = document.getElementById('app');
let state = { user: null };

/* ---------------- 유틸 ---------------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
function toast(msg, type = '') {
  const wrap = document.getElementById('toast-wrap');
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 250); }, 2600);
}
async function api(method, url, body) {
  const opt = { method, headers: {} };
  if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  const res = await fetch(url, opt);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || '요청에 실패했습니다.');
  return data;
}
async function apiUpload(url, formData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || '업로드에 실패했습니다.');
  return data;
}
function pickFile(cb) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/jpeg,image/png,image/webp,image/gif';
  input.onchange = () => { if (input.files[0]) cb(input.files[0]); };
  input.click();
}
function validateImage(file) {
  const ok = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
  if (!ok) { toast('지원하지 않는 이미지 형식입니다. (JPG, PNG, WEBP, GIF)', 'err'); return false; }
  if (file.size > 10 * 1024 * 1024) { toast('파일 크기가 10MB를 초과합니다.', 'err'); return false; }
  return true;
}
function modal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop">${html}</div>`;
  root.querySelector('.modal-backdrop').addEventListener('click', (e) => { if (e.target.classList.contains('modal-backdrop')) closeModal(); });
  return root.querySelector('.modal');
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }
function confirmDialog(message, onYes, yesLabel = '삭제') {
  const m = modal(`<div class="modal"><h3>확인</h3><p class="muted">${esc(message)}</p>
    <div class="modal-actions"><button class="btn ghost" id="c-no">취소</button><button class="btn danger" id="c-yes">${esc(yesLabel)}</button></div></div>`);
  m.querySelector('#c-no').onclick = closeModal;
  m.querySelector('#c-yes').onclick = () => { closeModal(); onYes(); };
}

/* ---------------- 헤더 ---------------- */
function header() {
  const u = state.user;
  return `<header class="app-header no-print">
    <div class="logo" onclick="location.hash='#/'">Atelier <span class="label" style="margin-left:6px">WEDDING MOODBOARD</span></div>
    <nav>
      ${u ? `${u.role === 'admin' ? `<a href="#/admin">관리자</a>` : ''}
        <span class="muted" style="font-size:13px">${esc(u.name)}</span>
        <a id="logout-link">로그아웃</a>` : `<a href="#/login">로그인</a>`}
    </nav>
  </header>`;
}
function bindHeader() {
  const lo = document.getElementById('logout-link');
  if (lo) lo.onclick = async () => { await api('POST', '/api/auth/logout'); state.user = null; location.hash = '#/login'; };
}

/* ---------------- 인증 화면 (4장) ---------------- */
function renderLogin() {
  app.innerHTML = `<div class="center-narrow"><div class="auth-card">
    <span class="logo">Atelier</span>
    <p class="sub muted">예비 부부를 위한 웨딩 무드보드</p>
    <div class="field"><label class="label">EMAIL</label><input id="email" type="email" placeholder="you@example.com" /></div>
    <div class="field"><label class="label">PASSWORD</label><input id="password" type="password" placeholder="비밀번호" /></div>
    <button class="btn block" id="login-btn">로그인</button>
    <p class="auth-switch">계정이 없으신가요? <a href="#/signup">회원가입</a></p>
    <p class="auth-switch muted" style="margin-top:8px;font-size:11px">데모 관리자: admin@moodboard.kr / admin1234</p>
  </div></div>`;
  const submit = async () => {
    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const { user } = await api('POST', '/api/auth/login', { email, password });
      state.user = user; toast('로그인되었습니다.', 'ok'); location.hash = '#/';
    } catch (e) { toast(e.message, 'err'); }
  };
  document.getElementById('login-btn').onclick = submit;
  document.getElementById('password').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
}
function renderSignup() {
  app.innerHTML = `<div class="center-narrow"><div class="auth-card">
    <span class="logo">Atelier</span>
    <p class="sub muted">회원가입</p>
    <div class="field"><label class="label">NAME</label><input id="name" placeholder="이름" /></div>
    <div class="field"><label class="label">EMAIL</label><input id="email" type="email" placeholder="you@example.com" /></div>
    <div class="field"><label class="label">PASSWORD</label><input id="password" type="password" placeholder="6자 이상" /></div>
    <button class="btn block" id="signup-btn">가입하기</button>
    <p class="auth-switch">이미 계정이 있으신가요? <a href="#/login">로그인</a></p>
  </div></div>`;
  document.getElementById('signup-btn').onclick = async () => {
    try {
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const { user } = await api('POST', '/api/auth/signup', { name, email, password });
      state.user = user; toast('가입이 완료되었습니다.', 'ok'); location.hash = '#/';
    } catch (e) { toast(e.message, 'err'); }
  };
}

/* ---------------- 대시보드 ---------------- */
async function renderDashboard() {
  app.innerHTML = header() + `<div class="container"><div class="loading">불러오는 중…</div></div>`;
  bindHeader();
  let boards = [];
  try { boards = (await api('GET', '/api/boards')).boards; } catch (e) { toast(e.message, 'err'); return; }
  const tiles = boards.map((b) => {
    const cover = b.images[0];
    return `<div class="card board-tile" data-id="${b.id}">
      <div class="thumb">${cover ? `<img src="${cover.url}" alt="" />` : `<span class="empty">No images yet</span>`}</div>
      <div class="meta"><h3>${esc(b.title)}</h3>
        <span class="label">${b.images.length} IMAGES · ${fmtDate(b.updatedAt)}</span></div>
    </div>`;
  }).join('');
  app.innerHTML = header() + `<div class="container">
    <div class="page-title"><h1>나의 무드보드</h1></div>
    <div class="board-grid">
      <div class="card board-tile new-tile" id="new-board"><div><div class="plus">+</div><div class="label" style="margin-top:8px">새 무드보드</div></div></div>
      ${tiles}
    </div></div>`;
  bindHeader();
  document.getElementById('new-board').onclick = async () => {
    try { const { board } = await api('POST', '/api/boards', { title: '나의 웨딩 무드보드' }); location.hash = `#/board/${board.id}`; }
    catch (e) { toast(e.message, 'err'); }
  };
  app.querySelectorAll('.board-tile[data-id]').forEach((t) => { t.onclick = () => { location.hash = `#/board/${t.dataset.id}`; }; });
}

/* ---------------- 무드보드 에디터 ---------------- */
const editor = { board: null, activeCat: 'concept', activeTab: 'shootFitting', readOnly: false };

async function renderBoard(id) {
  app.innerHTML = header() + `<div class="container"><div class="loading">불러오는 중…</div></div>`;
  bindHeader();
  try {
    const { board } = await api('GET', `/api/boards/${id}`);
    editor.board = board; editor.readOnly = false;
    drawBoard();
  } catch (e) { toast(e.message, 'err'); location.hash = '#/'; }
}

function drawBoard() {
  const b = editor.board;
  const ro = editor.readOnly;
  app.innerHTML = header() + `<div class="container" id="board-root">
    ${ro ? `<div class="readonly-banner">읽기 전용 · READ ONLY VIEW</div>` : ''}
    <div class="editor-top">
      ${ro ? `<h1 class="serif" style="font-size:30px">${esc(b.title)}</h1>`
           : `<input class="title-input" id="board-title" value="${esc(b.title)}" />`}
      <div class="toolbar no-print">
        ${ro ? '' : `<button class="btn ghost small" id="back-btn">← 목록</button>`}
        <button class="btn ghost small" id="pdf-btn">PDF 내보내기</button>
        ${ro ? '' : `<button class="btn ghost small" id="share-btn">공유</button>`}
        ${ro ? '' : `<button class="btn ghost small danger" id="del-board-btn">보드 삭제</button>`}
      </div>
    </div>

    <!-- 1. 카테고리 이미지 그리드 -->
    <div class="section">
      <div class="section-head"><h2>무드보드</h2><span class="label">CATEGORY GRID</span></div>
      <div class="cat-tabs" id="cat-tabs"></div>
      <div class="mood-grid" id="mood-grid"></div>
    </div>

    <!-- 1.3 정보 패널 -->
    <div class="section">
      <div class="section-head"><h2>정보 패널</h2><span class="label">INFORMATION</span></div>
      <div class="info-panel"><div class="info-grid" id="info-grid"></div>
        ${ro ? '' : `<div style="margin-top:24px;display:flex;gap:8px;justify-content:flex-end" class="no-print">
          <button class="btn ghost small" id="info-cancel">취소</button>
          <button class="btn small" id="info-save">정보 저장</button></div>`}
      </div>
    </div>

    <!-- 2. 가봉·시안 -->
    <div class="section">
      <div class="section-head"><h2>가봉 · 시안</h2><span class="label">FITTING & PROOF</span></div>
      <div class="fit-tabs" id="fit-tabs"></div>
      <div class="senti-cols" id="senti-cols"></div>
    </div>
  </div>`;
  bindHeader();

  // 제목 / 툴바
  if (!ro) {
    const titleInput = document.getElementById('board-title');
    titleInput.onblur = async () => {
      const v = titleInput.value.trim(); if (!v || v === b.title) return;
      try { await api('PUT', `/api/boards/${b.id}`, { title: v }); b.title = v; toast('제목이 저장되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    };
    document.getElementById('back-btn').onclick = () => { location.hash = '#/'; };
    document.getElementById('share-btn').onclick = openShareModal;
    document.getElementById('del-board-btn').onclick = () => confirmDialog('이 무드보드를 삭제하시겠습니까? 모든 이미지와 기록이 사라집니다.', async () => {
      try { await api('DELETE', `/api/boards/${b.id}`); toast('삭제되었습니다.', 'ok'); location.hash = '#/'; } catch (e) { toast(e.message, 'err'); }
    });
  }
  document.getElementById('pdf-btn').onclick = exportPDF;

  drawCatTabs(); drawMoodGrid(); drawInfoPanel(); drawFitTabs(); drawSenti();
}

function drawCatTabs() {
  const wrap = document.getElementById('cat-tabs');
  wrap.innerHTML = CATEGORIES.map((c) => {
    const n = editor.board.images.filter((i) => i.category === c.key).length;
    return `<button data-cat="${c.key}" class="${editor.activeCat === c.key ? 'active' : ''}">${c.label}${n ? ` · ${n}` : ''}</button>`;
  }).join('');
  wrap.querySelectorAll('button').forEach((btn) => { btn.onclick = () => { editor.activeCat = btn.dataset.cat; drawCatTabs(); drawMoodGrid(); }; });
}

function drawMoodGrid() {
  const b = editor.board; const ro = editor.readOnly;
  const imgs = b.images.filter((i) => i.category === editor.activeCat);
  const grid = document.getElementById('mood-grid');
  const cells = imgs.map((img) => `
    <div class="mood-cell" data-id="${img.id}">
      <img src="${img.url}" alt="${esc(img.filename)}" />
      ${img.note ? `<div class="cell-note">${esc(img.note)}</div>` : ''}
      ${ro ? '' : `<div class="cell-actions">
        <button class="icon-btn" data-act="note" title="메모">✎</button>
        <button class="icon-btn" data-act="replace" title="교체">⇄</button>
        <button class="icon-btn del" data-act="delete" title="삭제">✕</button>
      </div>`}
    </div>`).join('');
  const adder = ro ? '' : `<div class="mood-cell add-cell" id="add-img"><div><div class="plus">+</div><div class="label">${catLabel(editor.activeCat)} 추가</div></div></div>`;
  grid.innerHTML = cells + adder;
  if (imgs.length === 0 && ro) grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">등록된 이미지가 없습니다.</div>`;

  if (!ro) {
    const add = document.getElementById('add-img');
    if (add) add.onclick = () => pickFile((file) => uploadCategoryImage(file));
    grid.querySelectorAll('.mood-cell[data-id]').forEach((cell) => {
      const imgId = cell.dataset.id;
      cell.querySelectorAll('[data-act]').forEach((btn) => {
        btn.onclick = (e) => { e.stopPropagation(); handleImageAction(btn.dataset.act, imgId); };
      });
    });
  }
}

async function uploadCategoryImage(file) {
  if (!validateImage(file)) return;
  const fd = new FormData(); fd.append('image', file); fd.append('category', editor.activeCat);
  try {
    const { image } = await apiUpload(`/api/boards/${editor.board.id}/images`, fd);
    editor.board.images.push(image); drawCatTabs(); drawMoodGrid(); toast('이미지가 업로드되었습니다.', 'ok');
  } catch (e) { toast(e.message, 'err'); }
}
function handleImageAction(act, imgId) {
  const b = editor.board;
  const img = b.images.find((i) => i.id === imgId);
  if (act === 'delete') {
    confirmDialog('정말 삭제하시겠습니까?', async () => {
      try { await api('DELETE', `/api/boards/${b.id}/images/${imgId}`); b.images = b.images.filter((i) => i.id !== imgId); drawCatTabs(); drawMoodGrid(); toast('삭제되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    });
  } else if (act === 'replace') {
    pickFile(async (file) => {
      if (!validateImage(file)) return;
      const fd = new FormData(); fd.append('image', file);
      try { const { image } = await apiUpload(`/api/boards/${b.id}/images/${imgId}/replace`, fd); Object.assign(img, image); drawMoodGrid(); toast('이미지가 교체되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    });
  } else if (act === 'note') {
    const m = modal(`<div class="modal"><h3>이미지 메모</h3>
      <textarea id="note-input" placeholder="이 이미지에 대한 메모를 남겨보세요">${esc(img.note)}</textarea>
      <div class="modal-actions"><button class="btn ghost" id="n-cancel">취소</button><button class="btn" id="n-save">저장</button></div></div>`);
    m.querySelector('#n-cancel').onclick = closeModal;
    m.querySelector('#n-save').onclick = async () => {
      const note = m.querySelector('#note-input').value;
      try { await api('PUT', `/api/boards/${b.id}/images/${imgId}`, { note }); img.note = note; closeModal(); drawMoodGrid(); toast('메모가 저장되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    };
  }
}

function drawInfoPanel() {
  const b = editor.board; const ro = editor.readOnly;
  const grid = document.getElementById('info-grid');
  grid.innerHTML = INFO_FIELDS.map((f) => `<div class="info-row">
    <label class="label">${esc(f)}</label>
    ${ro ? `<div class="info-value">${esc(b.info[f]) || '<span class="muted">—</span>'}</div>`
         : `<input data-field="${esc(f)}" value="${esc(b.info[f])}" placeholder="입력" />`}
  </div>`).join('');
  if (!ro) {
    const snapshot = JSON.parse(JSON.stringify(b.info));
    document.getElementById('info-save').onclick = async () => {
      const info = {};
      grid.querySelectorAll('input[data-field]').forEach((inp) => { info[inp.dataset.field] = inp.value; });
      try { await api('PUT', `/api/boards/${b.id}`, { info }); b.info = info; toast('정보가 저장되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    };
    document.getElementById('info-cancel').onclick = () => { b.info = JSON.parse(JSON.stringify(snapshot)); drawInfoPanel(); };
  }
}

function drawFitTabs() {
  const wrap = document.getElementById('fit-tabs');
  wrap.innerHTML = FITTING_TABS.map((t) => `<button data-tab="${t.key}" class="${editor.activeTab === t.key ? 'active' : ''}">${t.label}</button>`).join('');
  wrap.querySelectorAll('button').forEach((btn) => { btn.onclick = () => { editor.activeTab = btn.dataset.tab; drawFitTabs(); drawSenti(); }; });
}

function drawSenti() {
  const b = editor.board; const ro = editor.readOnly;
  const cols = document.getElementById('senti-cols');
  const make = (sentiment, title) => {
    const items = b.fittingItems.filter((i) => i.tab === editor.activeTab && i.sentiment === sentiment);
    const list = items.map((it) => `<div class="fit-item" data-id="${it.id}">
      ${it.url ? `<img class="fit-thumb" src="${it.url}" alt="" />` : `<div class="fit-thumb"></div>`}
      <div class="fit-text">${esc(it.text) || '<span class="muted">설명 없음</span>'}</div>
      ${ro ? '' : `<div class="fit-actions">
        <button class="icon-btn" data-act="edit" title="텍스트 수정">✎</button>
        <button class="icon-btn" data-act="reimg" title="이미지 교체">⇄</button>
        <button class="icon-btn del" data-act="del" title="삭제">✕</button>
      </div>`}
    </div>`).join('');
    return `<div class="senti-col ${sentiment}">
      <div class="senti-head"><span class="dot"></span><h3>${title}</h3></div>
      <div class="fit-list">${list || `<div class="empty-state" style="padding:24px;font-size:14px">아직 기록이 없습니다.</div>`}</div>
      ${ro ? '' : `<button class="btn ghost small" style="margin-top:16px" data-add="${sentiment}">+ 항목 추가</button>`}
    </div>`;
  };
  cols.innerHTML = make('like', '좋아하는 드레스') + make('dislike', '싫어하는 드레스');
  if (ro) return;
  cols.querySelectorAll('[data-add]').forEach((btn) => { btn.onclick = () => openFittingAddModal(btn.dataset.add); });
  cols.querySelectorAll('.fit-item[data-id]').forEach((item) => {
    const itemId = item.dataset.id;
    item.querySelectorAll('[data-act]').forEach((btn) => { btn.onclick = () => handleFittingAction(btn.dataset.act, itemId); });
  });
}

function openFittingAddModal(sentiment) {
  const isLike = sentiment === 'like';
  let chosenFile = null;
  const m = modal(`<div class="modal"><h3>${isLike ? '좋아하는' : '싫어하는'} 항목 추가</h3>
    <div class="field"><label class="label">IMAGE</label>
      <button class="btn ghost block" id="fa-pick">이미지 선택</button>
      <div id="fa-preview" style="margin-top:10px"></div></div>
    <div class="field"><label class="label">${isLike ? '설명 / 메모' : '불호 이유 / 메모'}</label>
      <textarea id="fa-text" placeholder="${isLike ? '마음에 드는 이유를 적어보세요' : '마음에 들지 않는 이유를 적어보세요'}"></textarea></div>
    <div class="modal-actions"><button class="btn ghost" id="fa-cancel">취소</button><button class="btn" id="fa-save">추가</button></div></div>`);
  m.querySelector('#fa-pick').onclick = () => pickFile((file) => {
    if (!validateImage(file)) return;
    chosenFile = file;
    m.querySelector('#fa-preview').innerHTML = `<img src="${URL.createObjectURL(file)}" style="max-height:160px;border-radius:2px" />`;
  });
  m.querySelector('#fa-cancel').onclick = closeModal;
  m.querySelector('#fa-save').onclick = async () => {
    const text = m.querySelector('#fa-text').value;
    if (!chosenFile && !text.trim()) { toast('이미지 또는 텍스트를 입력해주세요.', 'err'); return; }
    const fd = new FormData();
    if (chosenFile) fd.append('image', chosenFile);
    fd.append('tab', editor.activeTab); fd.append('sentiment', sentiment); fd.append('text', text);
    try { const { item } = await apiUpload(`/api/boards/${editor.board.id}/fitting`, fd); editor.board.fittingItems.push(item); closeModal(); drawSenti(); toast('항목이 추가되었습니다.', 'ok'); }
    catch (e) { toast(e.message, 'err'); }
  };
}

function handleFittingAction(act, itemId) {
  const b = editor.board;
  const item = b.fittingItems.find((i) => i.id === itemId);
  if (act === 'del') {
    confirmDialog('이 항목을 삭제하시겠습니까?', async () => {
      try { await api('DELETE', `/api/boards/${b.id}/fitting/${itemId}`); b.fittingItems = b.fittingItems.filter((i) => i.id !== itemId); drawSenti(); toast('삭제되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    });
  } else if (act === 'reimg') {
    pickFile(async (file) => {
      if (!validateImage(file)) return;
      const fd = new FormData(); fd.append('image', file);
      try { const { item: updated } = await apiUpload(`/api/boards/${b.id}/fitting/${itemId}/replace`, fd); Object.assign(item, updated); drawSenti(); toast('이미지가 교체되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    });
  } else if (act === 'edit') {
    const m = modal(`<div class="modal"><h3>텍스트 수정</h3>
      <textarea id="ft-input">${esc(item.text)}</textarea>
      <div class="modal-actions"><button class="btn ghost" id="ft-cancel">취소</button><button class="btn" id="ft-save">저장</button></div></div>`);
    m.querySelector('#ft-cancel').onclick = closeModal;
    m.querySelector('#ft-save').onclick = async () => {
      const text = m.querySelector('#ft-input').value;
      try { await api('PUT', `/api/boards/${b.id}/fitting/${itemId}`, { text }); item.text = text; closeModal(); drawSenti(); toast('저장되었습니다.', 'ok'); }
      catch (e) { toast(e.message, 'err'); }
    };
  }
}

/* ---------------- 공유 모달 (3장) ---------------- */
async function openShareModal() {
  const b = editor.board;
  const m = modal(`<div class="modal"><h3>공유 링크</h3>
    <p class="muted" style="font-size:13px">읽기 전용 링크를 생성하여 헬퍼·스튜디오에 전달하세요.</p>
    <button class="btn block" id="gen-link" style="margin:16px 0">+ 새 공유 링크 생성</button>
    <div id="share-list"></div>
    <div class="modal-actions"><button class="btn ghost" id="share-close">닫기</button></div></div>`);
  m.querySelector('#share-close').onclick = closeModal;
  const listEl = m.querySelector('#share-list');
  async function refresh() {
    const { shares } = await api('GET', `/api/boards/${b.id}/shares`);
    if (!shares.length) { listEl.innerHTML = `<p class="muted" style="font-size:13px">생성된 링크가 없습니다.</p>`; return; }
    listEl.innerHTML = shares.map((s) => {
      const url = `${location.origin}/#/share/${s.token}`;
      return `<div class="share-row">
        <span class="tk" title="${esc(url)}">/share/${s.token.slice(0, 10)}…</span>
        <span style="display:flex;gap:6px;align-items:center">
          <span class="badge ${s.active ? 'on' : 'off'}">${s.active ? 'ACTIVE' : 'OFF'}</span>
          <button class="btn ghost small" data-copy="${esc(url)}">복사</button>
          <button class="btn ghost small" data-toggle="${s.token}" data-active="${s.active}">${s.active ? '비활성화' : '활성화'}</button>
        </span></div>`;
    }).join('');
    listEl.querySelectorAll('[data-copy]').forEach((btn) => { btn.onclick = () => { navigator.clipboard.writeText(btn.dataset.copy).then(() => toast('링크가 복사되었습니다.', 'ok')); }; });
    listEl.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.onclick = async () => {
        try { await api('PATCH', `/api/shares/${btn.dataset.toggle}`, { active: btn.dataset.active !== 'true' }); refresh(); }
        catch (e) { toast(e.message, 'err'); }
      };
    });
  }
  m.querySelector('#gen-link').onclick = async () => {
    try { await api('POST', `/api/boards/${b.id}/shares`); toast('공유 링크가 생성되었습니다.', 'ok'); refresh(); }
    catch (e) { toast(e.message, 'err'); }
  };
  refresh();
}

/* ---------------- 공유 읽기 전용 뷰 (3.3) ---------------- */
async function renderShare(token) {
  app.innerHTML = `<div class="container"><div class="loading">불러오는 중…</div></div>`;
  try {
    const { board } = await api('GET', `/api/share/${token}`);
    editor.board = board; editor.readOnly = true; editor.activeCat = 'concept'; editor.activeTab = 'shootFitting';
    drawBoard();
  } catch (e) {
    app.innerHTML = `<div class="container"><div class="empty-state">${esc(e.message)}</div></div>`;
  }
}

/* ---------------- PDF 내보내기 (3.4) — 16:9 인쇄 ---------------- */
function exportPDF() {
  const b = editor.board;
  const old = document.getElementById('print-root');
  if (old) old.remove();
  const root = document.createElement('div');
  root.id = 'print-root'; root.className = 'print-only';

  // 표지
  const cover = `<div class="print-page" style="justify-content:center;align-items:center;text-align:center">
    <div class="logo" style="font-size:52px">Atelier</div>
    <div style="font-size:30px;font-family:var(--serif);margin-top:12px">${esc(b.title)}</div>
    <div class="label" style="margin-top:24px">WEDDING MOODBOARD · ${fmtDate(b.updatedAt)}</div>
    <div style="margin-top:32px;display:grid;grid-template-columns:1fr 1fr;gap:8px 40px;text-align:left">
      ${INFO_FIELDS.filter((f) => b.info[f]).map((f) => `<div><span class="label">${esc(f)}</span><div>${esc(b.info[f])}</div></div>`).join('')}
    </div></div>`;

  // 카테고리별 이미지 페이지
  const catPages = CATEGORIES.map((c) => {
    const imgs = b.images.filter((i) => i.category === c.key);
    if (!imgs.length) return '';
    return `<div class="print-page">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px">
        <div style="font-family:var(--serif);font-size:26px">${c.label}</div><span class="label">MOODBOARD</span></div>
      <div class="print-grid">${imgs.map((i) => `<div class="print-cell"><img src="${i.url}" /></div>`).join('')}</div></div>`;
  }).join('');

  // 가봉·시안 페이지
  const fitPages = FITTING_TABS.map((t) => {
    const items = b.fittingItems.filter((i) => i.tab === t.key);
    if (!items.length) return '';
    const col = (sent, title) => {
      const its = items.filter((i) => i.sentiment === sent);
      return `<div style="flex:1"><div style="font-family:var(--serif);font-size:18px;margin-bottom:10px">${title}</div>
        ${its.map((i) => `<div style="display:flex;gap:10px;margin-bottom:8px;align-items:flex-start">
          ${i.url ? `<img src="${i.url}" style="width:80px;height:80px;object-fit:cover;border-radius:2px" />` : ''}
          <div style="font-size:12px">${esc(i.text)}</div></div>`).join('') || '<div class="muted" style="font-size:12px">—</div>'}</div>`;
    };
    return `<div class="print-page">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px">
        <div style="font-family:var(--serif);font-size:26px">${t.label}</div><span class="label">FITTING & PROOF</span></div>
      <div style="display:flex;gap:32px;flex:1">${col('like', '좋아하는 드레스')}${col('dislike', '싫어하는 드레스')}</div></div>`;
  }).join('');

  root.innerHTML = cover + catPages + fitPages;
  document.body.appendChild(root);
  toast('인쇄 창에서 "대상: PDF로 저장"을 선택하세요.', 'ok');
  setTimeout(() => window.print(), 350);
}

/* ---------------- 관리자 (4.4 / 4.5) ---------------- */
async function renderAdmin() {
  if (!state.user || state.user.role !== 'admin') { location.hash = '#/'; return; }
  app.innerHTML = header() + `<div class="container">
    <div class="page-title"><h1>관리자 · 전체 무드보드</h1></div>
    <div class="admin-controls">
      <input id="adm-q" placeholder="제목 · 이름 · 이메일 검색" />
      <select id="adm-sort"><option value="updated">최근 수정순</option><option value="created">생성일순</option><option value="name">사용자명순</option></select>
    </div>
    <div id="adm-table"></div></div>`;
  bindHeader();
  const tableEl = document.getElementById('adm-table');
  async function load() {
    const q = document.getElementById('adm-q').value.trim();
    const sort = document.getElementById('adm-sort').value;
    const { boards } = await api('GET', `/api/admin/boards?q=${encodeURIComponent(q)}&sort=${sort}`);
    if (!boards.length) { tableEl.innerHTML = `<div class="empty-state">무드보드가 없습니다.</div>`; return; }
    tableEl.innerHTML = `<table class="admin"><thead><tr>
      <th>제목</th><th>소유자</th><th>이메일</th><th>이미지</th><th>가봉·시안</th><th>생성일</th><th>수정일</th></tr></thead>
      <tbody>${boards.map((b) => `<tr data-id="${b.id}">
        <td class="serif" style="font-size:15px">${esc(b.title)}</td><td>${esc(b.ownerName)}</td><td class="muted">${esc(b.ownerEmail)}</td>
        <td>${b.imageCount}</td><td>${b.fittingCount}</td><td>${fmtDate(b.createdAt)}</td><td>${fmtDate(b.updatedAt)}</td></tr>`).join('')}</tbody></table>`;
    tableEl.querySelectorAll('tr[data-id]').forEach((tr) => { tr.onclick = () => { location.hash = `#/board/${tr.dataset.id}`; }; });
  }
  document.getElementById('adm-q').oninput = load;
  document.getElementById('adm-sort').onchange = load;
  load();
}

/* ---------------- 라우터 ---------------- */
async function ensureUser() {
  if (state.user) return;
  try { const { user } = await api('GET', '/api/auth/me'); state.user = user; } catch (e) { /* ignore */ }
}

async function router() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');

  // 공유 뷰는 인증 불필요
  if (parts[0] === 'share' && parts[1]) return renderShare(parts[1]);

  await ensureUser();

  if (parts[0] === 'login') return state.user ? (location.hash = '#/') : renderLogin();
  if (parts[0] === 'signup') return state.user ? (location.hash = '#/') : renderSignup();

  if (!state.user) return renderLogin();

  if (parts[0] === '' || parts[0] === undefined) return renderDashboard();
  if (parts[0] === 'board' && parts[1]) return renderBoard(parts[1]);
  if (parts[0] === 'admin') return renderAdmin();
  return renderDashboard();
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);
router();
