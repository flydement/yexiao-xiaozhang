/* 夜校校长 - 界面层 */
(function () {
'use strict';
const { SLOTS, SEGS, COURSES, COURSE_IDS, TEACHERS, TEACHER_IDS, THEMES, CIRCLES, LABEL, REP_NAME } = G;
let S, tab = 'sched', form = null;
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const yen = n => (n < 0 ? '-¥' : '¥') + Math.abs(Math.round(n)).toLocaleString();
const bar = (v, cls) => `<div class="bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;

/* ---------- 音效(WebAudio 简单合成,无外部资源) ---------- */
let AC = null, muted = false; try { muted = localStorage.getItem('yexiao_mute') === '1'; } catch (e) { /* ignore */ }
function tone(freq, t0, dur, type, vol) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, AC.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol || 0.08, AC.currentTime + t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + t0 + dur);
  o.connect(g); g.connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dur + 0.05);
}
const SFX = { click: [[660, 0, .06]], ok: [[523, 0, .09], [784, .08, .14]], coin: [[988, 0, .07, 'square', .05], [1319, .07, .18, 'square', .05]], bad: [[220, 0, .16, 'sawtooth', .06], [165, .13, .22, 'sawtooth', .06]], event: [[440, 0, .12], [554, .12, .12], [659, .24, .2]], week: [[392, 0, .1], [523, .1, .1], [659, .2, .1], [784, .3, .25]], grade: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .35]] };
function sfx(name) {
  if (muted) return;
  try { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); } if (AC.state === 'suspended') AC.resume(); (SFX[name] || []).forEach(n => tone(n[0], n[1], n[2], n[3], n[4])); } catch (e) { /* 无音频设备时忽略 */ }
}
function floatText(text, good) {
  const e = document.createElement('div'); e.className = 'float ' + (good ? 'up' : 'down'); e.textContent = text;
  const r = $('top').getBoundingClientRect(); e.style.left = Math.min(window.innerWidth - 120, r.left + 160) + 'px'; e.style.top = (r.bottom + 4) + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1600);
}

function save() { try { localStorage.setItem(G.SAVE_KEY, G.serialize(S)); } catch (e) { /* 存储不可用时忽略 */ } }
function load() { try { const t = localStorage.getItem(G.SAVE_KEY); if (t) return G.deserialize(t); } catch (e) { console.warn('存档读取失败', e); } return null; }
let toastT; function toast(t, bad) { const e = $('toast'); e.textContent = t; e.classList.toggle('bad', !!bad); e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
function res(r) { if (r && r.msg) { toast(r.msg, !r.ok); sfx(r.ok ? 'ok' : 'bad'); } after(); }

/* ---------- 顶栏/侧栏 ---------- */
function weekLabel() {
  if (S.phase === 'summary') return '学期结算';
  const d = G.dateInfo(S);
  return S.week === 0 ? `第${d.year}年${d.season}学期 · 筹备周` : `第${d.year}年${d.season}学期 · 第${S.week}/12周(${d.month}月)`;
}
function renderTop() {
  const st = G.stats(S); const lv = G.repLevel(S.rep);
  $('top').innerHTML = `<h1>🌙 夜校校长</h1><span class="stat">${weekLabel()}</span><span class="stat">💰 <b>${yen(S.cash)}</b></span>
  <span class="stat">口碑 <b>${REP_NAME[lv]}</b> ${Math.floor(S.rep)}</span><span class="stat">👥 在读 <b>${st.enrolled}</b></span><span class="sp"></span>
  <button class="btn" data-a="menu">☰ 菜单</button>
  <button class="btn pri" data-a="next" ${S.queue.length || S.phase === 'summary' ? 'disabled' : ''}>${S.week === 0 ? '▶ 开始第1周' : S.week >= 12 ? '▶ 结束学期' : '▶ 下一周'}</button>`;
}
function renderGuide() {
  const hired = G.TEACHER_IDS.filter(i => S.teachers[i].hired).length; const cls = G.live(S).length; let g = '', hint = '';
  if (S.sem === 1 && S.week === 0) {
    if (!hired) { g = '① 新手引导:先到「教师」页聘请周姨(八段锦)和林老师(书法),固定课时费最稳。'; hint = 'teach'; }
    else if (!cls) { g = '② 到「课表」页,点空格(或点「🤖 智能推荐」一键排课)。看红黄绿提示,避开冲突。'; hint = 'sched'; }
    else if (S.flags.newsWeek < 0 && S.flags.poster === 0) { g = '③ 到「招生」页发一次邻里群简章,再办一场体验课。'; hint = 'recruit'; }
    else g = '④ 都准备好了?点右上角「开始第1周」开学。每周记得招生、看待办。';
  } else if (S.sem === 1 && S.week === 1) g = '第1周:有设备小状况要你决定。开班要达到最低人数,招生页每周发一次简章。';
  else if (S.sem === 1 && S.week === 2) g = '💡 排好的课如果时段不合适,点课表里的班 →「调课」。招生期调课免费。';
  else if (S.week === 3) g = '本周留意退费预警:满意度低的学员会连累整个社交圈。';
  else if (S.sem === 1 && S.week === 4) g = '💡 在读学员满意度≥80 时,「教师」页可培养助教:老师能多带课、教学力+3。';
  else if (S.week >= 11 && S.week <= 12 && !S.flags.earlyBird) g = '学期尾声:可到「招生」页开早鸟续报(9折,续报+10%)。';
  $('guide').textContent = g;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('pulse', b.dataset.v === hint));
}
function renderSide() {
  const todos = G.todos(S);
  const en = S.students.filter(s => s.state === 'enrolled').sort((a, b) => a.sat - b.sat);
  $('side').innerHTML = `<div class="box todo"><h3>📋 本周待办</h3>${todos.length ? '<ul>' + todos.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : '<span class="muted">一切正常</span>'}</div>
  <div class="box"><h3>💬 课堂短评</h3>${S.report && S.report.length ? S.report.map(r => `<div class="${r.good ? 'good' : 'bad'}" style="font-size:12px">${r.good ? '☺' : '☹'} ${esc(r.text)}</div>`).join('') : '<span class="muted">上课后这里会出现学员的手写短评</span>'}</div>
  <div class="box"><h3>👥 学员名册 <span class="muted">在读${en.length} / 共${S.students.length}</span></h3><div class="roster">${en.map(s => `<div class="stu"><span>${s.icon}</span><span style="width:48px">${esc(s.name)}</span>${bar(s.sat, s.sat < 45 ? 'r' : s.sat >= 75 ? 'g' : '')}<span>${Math.round(s.sat)}</span>${s.circle ? `<span class="chip">${esc(CIRCLES[s.circle].name)}</span>` : ''}</div>`).join('') || '<span class="muted">还没有学员</span>'}</div></div>`;
}
function renderTabs() {
  const T = [['sched', '📅 课表'], ['teach', '🧑‍🏫 教师'], ['recruit', '📣 招生'], ['market', '📊 市场'], ['books', '📒 账本']];
  $('tabs').innerHTML = T.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('');
}

/* ---------- 课表 ---------- */
function cellClass(slot, room) {
  const l = S.classes.filter(c => c.slot === slot && c.room === room && (['recruit', 'running', 'pending'].includes(c.status)));
  if (l.length) return l.sort((a, b) => a.start - b.start)[0];
  return S.classes.filter(c => c.slot === slot && c.room === room && c.status === 'done' && c.sem === undefined).pop();
}
function renderSched() {
  const lib = COURSE_IDS.map(id => { const c = COURSES[id]; return `<div class="ccard" draggable="true" data-drag="${id}" data-a="newclass" data-course="${id}" style="background:${c.color}"><b>${c.name}</b><small>${c.weeks}周 · ¥${c.tuition} · ${c.min}-${c.cap}人</small><small>${{ dance: '需舞蹈房', bar: '需咖啡吧台', normal: '普通教室' }[c.room]} · ${c.note}</small></div>`; }).join('');
  let rows = SLOTS.map(sl => `<tr><td class="sl">${sl.name}</td>${S.rooms.map(r => {
    const c = cellClass(sl.id, r.id);
    if (!c) return `<td class="cell" data-a="newclass" data-slot="${sl.id}" data-room="${r.id}" data-drop="1"><span class="muted">＋ 排课</span></td>`;
    const co = COURSES[c.courseId]; const st = c.status === 'running' ? `第${c.week}/${c.weeks}周` : c.status === 'done' ? '已结课' : c.status === 'pending' ? '待决定' : `第${c.start}周开班`;
    return `<td class="cell has" data-a="cls" data-id="${c.id}" style="background:${co.color};${c.status === 'done' ? 'opacity:.55' : ''}"><div class="t">${co.name}</div><div class="m">${TEACHERS[c.teacherId].name} · ${st}</div><div class="m">${c.status === 'done' ? (c.finalCount + '人 满意' + c.avgSat) : c.students.length + '/' + c.cap + '人'} ${bar(c.students.length / c.cap * 100)}</div></td>`;
  }).join('')}</tr>`).join('');
  $('panel').innerHTML = `<div class="sec"><h3>课程库 <span class="muted">点击或拖进下方格子排课</span> <button class="btn sm pri" data-a="rec">🤖 智能推荐排课</button></h3><div class="lib">${lib}</div></div>
  <table class="grid"><tr><th></th>${S.rooms.map(r => `<th>${r.name}<div class="muted">${r.cap}座</div></th>`).join('')}</tr>${rows}</table>
  <div class="muted">晚课 19:00-21:00。课程一旦开班,时段在周期内锁定。</div>`;
}
function showRec() {
  const l = G.recommend(S, 5);
  modal(`<div class="dlg"><h2>🤖 智能推荐排课</h2><div class="muted">按预计满班率、收入与课酬估算,避开冲突与重复课程。只用已聘用的老师。</div>
  ${l.length ? l.map((o, i) => `<div class="rec"><div><b>${COURSES[o.p.courseId].name}</b> · ${G.slotName(o.p.slot)} · ${S.rooms.find(r => r.id === o.p.room).name} · ${TEACHERS[o.p.teacherId].name}<br><span class="muted">预计 ${o.est.lo}-${o.est.hi} 人 · 估算收益 ${yen(o.score)} ${o.lv === 'yellow' ? '· 🟡' + esc(o.issues.map(x => x.text)[0]) : '· 🟢'}</span></div><button class="btn sm pri" data-a="recopen" data-i="${i}">采用</button></div>`).join('') : '<p>暂时没有合适的排法:先聘请老师,或者空档已满。</p>'}
  <div class="opts"><button class="btn" data-a="close">关闭</button></div></div>`);
  recList = l;
}
let recList = [];
function moveHtml(c) {
  const f = form; const r = G.checkClass(S, { courseId: c.courseId, teacherId: c.teacherId, room: f.room, slot: f.slot, start: c.status === 'running' ? Math.max(1, S.week) : c.start, end: G.clsEnd(c), price: c.price, cap: c.cap, ignoreId: c.id });
  const icon = { red: '🔴', yellow: '🟡', green: '🟢' };
  return r.issues.length ? r.issues.map(i => `<div class="lv-${i.lv}">${icon[i.lv]} ${esc(i.text)}</div>`).join('') : '<div class="lv-green">🟢 可以调</div>';
}
function showMove(id) {
  const c = S.classes.find(x => x.id === +id); form = { moveId: c.id, slot: c.slot, room: c.room };
  modal(`<div class="dlg"><h2>调课:${COURSES[c.courseId].name}</h2><div class="muted">${c.status === 'running' ? '已开班:只能调一次,花费 ¥100,每位学员满意度 -6' : '招生期调课免费'}</div>
  <label>新时段</label><select data-f="mslot">${SLOTS.map(s => `<option value="${s.id}" ${s.id === c.slot ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
  <label>新教室</label><select data-f="mroom">${S.rooms.map(r => `<option value="${r.id}" ${r.id === c.room ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
  <div class="chk" id="chk">${moveHtml(c)}</div><div class="opts"><button class="btn pri" data-a="domove">确认调课</button><button class="btn" data-a="close">取消</button></div></div>`);
}
function showTA(tid) {
  const l = G.taCandidates(S, tid);
  modal(`<div class="dlg"><h2>培养助教 · ${TEACHERS[tid].name}</h2><div class="muted">选一位满意度≥80 的在读学员,¥300 培养;之后每周补贴 ¥80,老师可带6节课、教学力+3。最多2名助教。</div>
  ${l.map(s => `<div class="rec"><span>${s.icon} ${esc(s.name)} · 满意度 ${Math.round(s.sat)}</span><button class="btn sm pri" data-a="ta" data-sid="${s.id}" data-tid="${tid}">任命</button></div>`).join('') || '<p>目前没有满意度≥80 的在读学员,等课上几周再来。</p>'}<div class="opts"><button class="btn" data-a="close">关闭</button></div></div>`);
}
function chkHtml() {
  const f = form; if (!f.teacherId || !f.slot || !f.room) return '<div class="chk muted">选好老师、教室和时段后,这里显示冲突与预计满班率。</div>';
  const r = G.checkClass(S, f); const e = r.est; const c = COURSES[f.courseId];
  const icon = { red: '🔴', yellow: '🟡', green: '🟢' };
  return `<div class="chk">${r.issues.length ? r.issues.map(i => `<div class="lv-${i.lv}">${icon[i.lv]} ${esc(i.text)}</div>`).join('') : '<div class="lv-green">🟢 没有冲突</div>'}
  ${e ? `<div style="margin-top:6px">预计满班率:${e.lo}-${e.hi} 人 / ${f.cap}座 ${bar(e.hi / f.cap * 100)}<span class="muted">潜在兴趣学员 ${e.n} 人,最低开班 ${c.min} 人</span></div>` : ''}</div>`;
}
function formHtml() {
  const f = form; const c = COURSES[f.courseId];
  const tchs = TEACHER_IDS.filter(t => TEACHERS[t].skills.includes(f.courseId));
  if (!tchs.includes(f.teacherId)) f.teacherId = (tchs.find(t => S.teachers[t].hired) || tchs[0]);
  const okRoom = S.rooms.filter(r => r.cap > 0);
  return `<h2>排课:${c.name}</h2>
  <label>老师</label><select data-f="teacherId">${tchs.map(t => `<option value="${t}" ${f.teacherId === t ? 'selected' : ''}>${TEACHERS[t].name}${S.teachers[t].hired ? '' : '(未聘用)'}</option>`).join('')}</select>
  <label>教室</label><select data-f="room">${okRoom.map(r => `<option value="${r.id}" ${f.room === r.id ? 'selected' : ''}>${r.name}(${r.cap}座)</option>`).join('')}</select>
  <label>时段</label><select data-f="slot">${SLOTS.map(s => `<option value="${s.id}" ${f.slot === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
  <label>开班周(${c.weeks}周的课,最晚第${13 - c.weeks}周开)</label><select data-f="start">${Array.from({ length: 13 - c.weeks }, (_, i) => i + 1).filter(w => w >= Math.max(1, S.week)).map(w => `<option value="${w}" ${f.start === w ? 'selected' : ''}>第${w}周</option>`).join('')}</select>
  <label>学费(默认 ¥${c.tuition})</label><select data-f="price">${[0.8, 0.9, 1, 1.15, 1.3].map(m => { const v = Math.round(c.tuition * m); return `<option value="${v}" ${f.price === v ? 'selected' : ''}>¥${v}${m === 1 ? '(原价)' : ''}</option>`; }).join('')}</select>
  <label>班额(最多${c.cap})</label><select data-f="cap">${Array.from({ length: c.cap - c.min + 1 }, (_, i) => c.min + i).map(n => `<option value="${n}" ${f.cap === n ? 'selected' : ''}>${n}人</option>`).join('')}</select>
  <div id="chk">${chkHtml()}</div>
  <div class="opts"><button class="btn pri" data-a="openclass">确认开班</button><button class="btn" data-a="close">取消</button></div>`;
}
function showForm(courseId, slot, room) {
  const c = COURSES[courseId]; const tch = TEACHER_IDS.find(t => TEACHERS[t].skills.includes(courseId) && S.teachers[t].hired) || TEACHER_IDS.find(t => TEACHERS[t].skills.includes(courseId));
  const special = c.room !== 'normal' && S.rooms.find(r => r.type === c.room); const rm = room || (special ? special.id : 'A');
  form = { courseId, teacherId: tch, room: rm, slot: slot || SLOTS[0].id, start: Math.max(1, S.week), price: c.tuition, cap: Math.min(c.cap, S.rooms.find(r => r.id === rm).cap) };
  modal(`<div class="dlg">${formHtml()}</div>`);
}

/* ---------- 教师 ---------- */
function renderTeach() {
  $('panel').innerHTML = '<div class="cards">' + TEACHER_IDS.map(id => {
    const t = TEACHERS[id], ts = S.teachers[id];
    const cls = S.classes.filter(c => c.teacherId === id && ['recruit', 'running', 'pending'].includes(c.status));
    const six = [['教学力', t.teach], ['人气', t.pop], ['稳定性', t.stab]].map(([k, v]) => `<div class="row"><span class="k">${k}</span>${bar(v)}<span>${v}</span></div>`).join('');
    return `<div class="tcard"><h4>${t.icon} ${t.name} <span class="tag">${t.skills.map(s => COURSES[s].name).join('/')}</span></h4>${six}
    <div class="muted">课时费 ¥${G.teacherRate(S, id)}/节 · ${t.trait}<br>风险:${t.risk}</div>
    ${ts.left ? '<div class="bad">已离开</div>' : ts.hired ? `<div class="good">已聘用 · ${ts.mode === 'share' ? '分成' + Math.round(ts.share * 100) + '%' : '固定课时费'} · 关系 ${Math.round(ts.relation)}</div><div class="muted">当前课程:${cls.map(c => COURSES[c.courseId].name + '(' + G.slotName(c.slot) + ')').join('、') || '无'}</div>
      ${(() => { const ta = S.tas.find(x => x.tid === id); return ta ? `<div class="good">🎓 助教:${esc(S.students[ta.sid].name)} <button class="btn sm" data-a="dta" data-tid="${id}">卸任</button></div>` : `<button class="btn sm" data-a="mkta" data-tid="${id}">🎓 培养助教</button>`; })()}`
      : `<div class="row"><button class="btn sm" data-a="hire" data-id="${id}" data-mode="fixed">聘用·固定课时费</button><button class="btn sm" data-a="hire" data-id="${id}" data-mode="share">聘用·分成${id === 'ken' ? '40' : '35'}%</button></div>`}</div>`;
  }).join('') + '</div><p class="muted">固定课时费:按节结算,适合试水。分成:老师拿学费的 30%-40%,淡季风险共担。每名老师每周最多 4 节,多了会疲劳。</p>';
}

/* ---------- 招生 ---------- */
function renderRecruit() {
  const st = S.students; const cnt = k => st.filter(x => x.state === k).length; const f = S.flags;
  const hiredT = TEACHER_IDS.filter(t => S.teachers[t].hired && !S.teachers[t].left);
  const tr = COURSE_IDS.map(c => `<option value="${c}">${COURSES[c].name}</option>`).join('');
  $('panel').innerHTML = `<div class="sec"><h3>招生漏斗</h3><span class="chip">不知道 ${cnt('idle')}</span><span class="chip">知晓/有意向 ${cnt('aware') + cnt('intent')}</span><span class="chip">在读 ${cnt('enrolled')}</span><span class="muted"> 知晓的人 3 周内不报名就会忘掉</span></div>
  <div class="sec"><h3>📰 邻里群简章 ¥200/次(每周一次)</h3><div class="muted">选一个标题,决定谁更容易看到。覆盖人数随口碑上升。</div>${THEMES.map((t, i) => `<button class="btn sm" data-a="news" data-i="${i}" style="margin:3px">${t.name}</button>`).join('')}</div>
  <div class="sec"><h3>🪧 门店海报 ¥300/学期</h3><button class="btn sm" data-a="poster" ${f.poster > 0 ? 'disabled' : ''}>${f.poster > 0 ? '已张贴(剩' + f.poster + '周)' : '贴海报'}</button></div>
  <div class="sec"><h3>🎓 体验课 ¥30/人(筹备周与前两周,每周一场)</h3>
    <select id="trC">${tr}</select> <select id="trT">${hiredT.map(t => `<option value="${t}">${TEACHERS[t].name}</option>`).join('') || '<option value="">(先聘请老师)</option>'}</select>
    <button class="btn sm" data-a="trial">办体验课</button><div class="muted">到场人数看推广覆盖与老师人气;老师教学力≥80 转化更高。</div></div>
  <div class="sec"><h3>🤝 长期渠道</h3><label><input type="checkbox" data-a="tog" data-k="referral" ${f.referral ? 'checked' : ''}> 老带新(每成功 1 人返 ¥50 券,满意度≥80 的学员会带朋友,退休学员效果翻倍)</label><br>
  <label><input type="checkbox" data-a="tog" data-k="rent" ${f.rent ? 'checked' : ''}> 空置日间时段出租(每半日 ¥300,不影响已排课程)</label></div>
  <div class="sec"><h3>🏫 校区与其他</h3>
    <button class="btn sm" data-a="dance" ${S.rooms.some(r => r.type === 'dance') ? 'disabled' : ''}>改造舞蹈房 ¥6,000(爵士舞满意度更高)</button>
    <button class="btn sm" data-a="bar" ${S.rooms.some(r => r.type === 'bar') ? 'disabled' : ''}>改造咖啡吧台 ¥5,000(咖啡拉花专用)</button>
    <button class="btn sm" data-a="early" ${S.week < 11 || f.earlyBird ? 'disabled' : ''}>开早鸟续报(第11-12周)</button>
    <button class="btn sm" data-a="charity">举办公益活动 ¥300(口碑 +2)${f.charity ? ' · 微基金还需' + f.charity + '场' : ''}</button>
    <button class="btn sm" data-a="fund" ${f.fundUsed || S.cash >= 5000 ? 'disabled' : ''}>申请社区文化微基金 +¥10,000(资金低于¥5,000)</button></div>`;
}

/* ---------- 市场 ---------- */
function renderMarket() {
  const seg = SEGS.map(s => { const m = S.students.filter(x => x.seg === s.id); const best = SLOTS.slice().sort((a, b) => G.CONV[s.id][b.id] - G.CONV[s.id][a.id]).slice(0, 2).map(x => x.name).join('、'); return `<tr><td>${s.icon} ${s.name}</td><td>${m.length}</td><td>¥${s.pay[0]}-${s.pay[1]}</td><td>${best}</td><td>${s.pref.map(c => COURSES[c].name).join('、')}</td></tr>`; }).join('');
  const cr = COURSE_IDS.map(id => { const c = COURSES[id]; const n = S.students.filter(x => x.interests.includes(id)).length; const aff = S.students.filter(x => x.interests.includes(id) && c.tuition <= x.maxPay).length; const best = SLOTS.slice().sort((a, b) => avgConv(id, b.id) - avgConv(id, a.id))[0]; return `<tr><td>${c.name}</td><td>${n}</td><td>${aff}</td><td>${best.name}</td><td>${Math.round(c.renew * 100)}%</td><td>${{ dance: '舞蹈房', bar: '咖啡吧台', normal: '普通' }[c.room]}</td></tr>`; }).join('');
  $('panel').innerHTML = `<div class="sec"><h3>课程需求</h3><table class="t"><tr><th>课程</th><th>有兴趣</th><th>付得起</th><th>最方便时段</th><th>基础续报</th><th>场地</th></tr>${cr}</table></div>
  <div class="sec"><h3>人群画像</h3><table class="t"><tr><th>人群</th><th>人数</th><th>预算</th><th>方便时段</th><th>偏好课程</th></tr>${seg}</table></div>
  <div class="muted">竞争对手「星光夜校」老吴:会挖老师、打价格战。留住好老师,别只靠加钱。</div>`;
}
function avgConv(cid, slot) { const l = S.students.filter(x => x.interests.includes(cid)); return l.length ? l.reduce((a, s) => a + G.CONV[s.seg][slot], 0) / l.length : 0; }

/* ---------- 账本 ---------- */
function renderBooks() {
  const t = o => Object.keys(o || {}).map(k => `<tr><td>${LABEL[k] || k}</td><td style="text-align:right" class="${o[k] >= 0 ? 'good' : 'bad'}">${o[k] >= 0 ? '+' : ''}${Math.round(o[k])}</td></tr>`).join('') || '<tr><td class="muted">暂无</td></tr>';
  $('panel').innerHTML = `<div class="sec"><h3>上周收支</h3><table class="t">${t(S.lastWk)}</table></div><div class="sec"><h3>本学期累计</h3><table class="t">${t(S.tot)}</table></div>
  <div class="sec"><h3>历史学期</h3>${S.history.map(h => `<div>第${h.sem}学期:评级 ${h.grade}(${h.total}分),资金 ${yen(h.cash)},学员 ${h.enrolled},${h.end}</div>`).join('') || '<span class="muted">还没结算过</span>'}</div>
  <div class="sec"><h3>大事记</h3>${S.log.slice(0, 25).map(l => `<div class="muted">第${l.sem}学期${l.week ? '第' + l.week + '周' : '筹备'}:${esc(l.text)}</div>`).join('')}</div>`;
}
function renderPanel() { ({ sched: renderSched, teach: renderTeach, recruit: renderRecruit, market: renderMarket, books: renderBooks })[tab](); bindDrop(); }

/* ---------- 弹窗 ---------- */
function modal(html) { const m = $('modal'); m.innerHTML = html; m.hidden = false; }
function closeModal() { $('modal').hidden = true; $('modal').innerHTML = ''; form = null; }
function showEvent() {
  const ev = G.currentEvent(S); if (!ev) return false;
  sfx(ev.id === 'summary' ? 'grade' : 'event');
  modal(`<div class="dlg"><h2>${esc(ev.title)}</h2><div>${ev.id === 'summary' ? ev.text : esc(ev.text)}</div><div class="opts">${ev.opts.map((o, i) => `<button class="btn ${i === 0 ? 'pri' : ''}" data-a="ev" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`);
  return true;
}
function showClass(id) {
  const c = S.classes.find(x => x.id === +id); const co = COURSES[c.courseId];
  const stu = c.students.map(i => S.students[i]);
  modal(`<div class="dlg"><h2>${co.name} · ${G.slotName(c.slot)} · ${S.rooms.find(r => r.id === c.room).name}</h2>
  <div class="muted">${TEACHERS[c.teacherId].name} · ¥${c.price} · 第${c.start}-${G.clsEnd(c)}周 · ${c.students.length}/${c.cap}人(最低${co.min})${c.status === 'done' ? ' · 已结课,平均满意度' + c.avgSat : ''}</div>
  <div class="roster" style="margin-top:6px">${stu.map(s => `<div class="stu">${s.icon} ${esc(s.name)} ${bar(s.sat, s.sat < 45 ? 'r' : s.sat >= 75 ? 'g' : '')} ${Math.round(s.sat)} ${s.circle ? `<span class="chip">${esc(CIRCLES[s.circle].name)}</span>` : ''}</div>`).join('') || '<span class="muted">还没有学员</span>'}</div>
  <div class="opts">${['recruit', 'running', 'pending'].includes(c.status) && !(c.moved && c.status === 'running') ? `<button class="btn" data-a="move" data-id="${c.id}">🔀 调课(换时段/教室)</button>` : ''}${['recruit', 'running', 'pending'].includes(c.status) ? `<button class="btn" data-a="cancelcls" data-id="${c.id}">取消这个班(退费,${c.status === 'recruit' && !c.students.length ? '无损失' : '口碑 -3'})</button>` : ''}<button class="btn pri" data-a="close">关闭</button></div></div>`);
}
function showMenu() {
  modal(`<div class="dlg"><h2>菜单</h2><div class="opts"><button class="btn" data-a="savenow">💾 立即存档(已自动存档)</button><button class="btn" data-a="loadnow">📂 读取存档</button><button class="btn" data-a="export">📤 导出存档文本</button><button class="btn" data-a="newgame">🔄 重新开始</button><button class="btn" data-a="help">❓ 玩法说明</button><button class="btn" data-a="mute">${muted ? '🔇 音效:关(点击开启)' : '🔊 音效:开(点击关闭)'}</button><button class="btn pri" data-a="close">返回</button></div></div>`);
}
function showHelp() {
  modal(`<div class="dlg"><h2>玩法说明</h2><p>接手一间快倒闭的社区夜校。每周:招生 → 排课 → 点「下一周」上课结算。</p><ul>
  <li>聘老师 → 在课表排课(看红黄绿提示) → 招生(简章/体验课/海报/老带新) → 开学。</li><li>人数不到最低开班人数时会问你:补招/降额开班/取消。</li><li>满意度由老师教学、课程匹配、时段便利、教室、同学氛围、成果感决定;连续两周低于 40 学员会申请退费,同社交圈可能连带退。</li>
  <li>第12周办成果展,学期结算续报、评级与结局。资金不足可申请微基金或延后课酬。</li><li>数据保存在浏览器 localStorage,自动存档。</li></ul><div class="opts"><button class="btn pri" data-a="close">明白了</button></div></div>`);
}

/* ---------- 拖放 ---------- */
function bindDrop() {
  document.querySelectorAll('[data-drag]').forEach(e => e.addEventListener('dragstart', ev => ev.dataTransfer.setData('text/plain', e.dataset.drag)));
  document.querySelectorAll('[data-drop]').forEach(e => {
    e.addEventListener('dragover', ev => { ev.preventDefault(); e.classList.add('over'); });
    e.addEventListener('dragleave', () => e.classList.remove('over'));
    e.addEventListener('drop', ev => { ev.preventDefault(); e.classList.remove('over'); const c = ev.dataTransfer.getData('text/plain'); if (COURSES[c]) showForm(c, e.dataset.slot, e.dataset.room); });
  });
}

/* ---------- 主流程 ---------- */
function render() { renderTop(); renderTabs(); renderGuide(); renderPanel(); renderSide(); }
function after() {
  save(); render();
  if (S.queue.length) showEvent(); else if (!$('modal').hidden && $('modal').querySelector('[data-a="ev"]')) closeModal();
}
function newGame() { S = G.newGame(); tab = 'sched'; closeModal(); after(); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, d = el.dataset;
  if (a !== 'next' && a !== 'ev') sfx('click');
  switch (a) {
    case 'tab': tab = d.v; render(); break;
    case 'next': { const c0 = S.cash, w0 = S.week; const r = G.advanceWeek(S); if (r.msg) toast(r.msg, true); const d = Math.round(S.cash - c0); if (S.week !== w0 && d) { floatText((d > 0 ? '+' : '-') + '¥' + Math.abs(d).toLocaleString(), d > 0); sfx(d > 0 ? 'coin' : 'week'); } else sfx('week'); after(); break; }
    case 'ev': { const msg = G.resolve(S, +d.i); if (S.restart) { newGame(); break; } if (msg) toast(msg); sfx('ok'); closeModal(); after(); break; }
    case 'hire': res(G.hire(S, d.id, d.mode)); break;
    case 'newclass': if (d.course) showForm(d.course, d.slot, d.room); else modal(`<div class="dlg"><h2>在 ${G.slotName(d.slot)} 开什么课?</h2><div class="opts">${COURSE_IDS.map(c => `<button class="btn" data-a="pickc" data-course="${c}" data-slot="${d.slot}" data-room="${d.room}">${COURSES[c].name}(¥${COURSES[c].tuition},${COURSES[c].weeks}周)</button>`).join('')}<button class="btn" data-a="close">取消</button></div></div>`); break;
    case 'pickc': showForm(d.course, d.slot, d.room); break;
    case 'openclass': { const r = G.openClass(S, form); if (!r.ok) { toast(r.msg, true); sfx('bad'); break; } closeModal(); res(r); break; }
    case 'cls': showClass(d.id); break;
    case 'cancelcls': closeModal(); res(G.cancelPlayerClass(S, +d.id)); break;
    case 'news': res(G.sendNewsletter(S, +d.i)); break;
    case 'poster': res(G.buyPoster(S)); break;
    case 'trial': res(G.runTrial(S, $('trC').value, $('trT').value)); break;
    case 'dance': res(G.buildDance(S)); break;
    case 'bar': res(G.buildRoom(S, 'bar')); break;
    case 'rec': showRec(); break;
    case 'recopen': { const o = recList[+d.i]; const r = G.openClass(S, o.p); closeModal(); res(r); break; }
    case 'move': showMove(d.id); break;
    case 'domove': { const r = G.moveClass(S, form.moveId, form.slot, form.room); if (!r.ok) { toast(r.msg, true); sfx('bad'); break; } closeModal(); res(r); break; }
    case 'mkta': showTA(d.tid); break;
    case 'ta': closeModal(); res(G.recruitTA(S, +d.sid, d.tid)); break;
    case 'dta': res(G.dismissTA(S, d.tid)); break;
    case 'mute': muted = !muted; try { localStorage.setItem('yexiao_mute', muted ? '1' : '0'); } catch (e) { /* ignore */ } toast(muted ? '音效已关闭' : '音效已开启'); sfx('ok'); showMenu(); break;
    case 'early': res(G.openEarlyBird(S)); break;
    case 'charity': res(G.holdCharity(S)); break;
    case 'fund': res(G.applyFund(S)); break;
    case 'tog': S.flags[d.k] = el.checked; after(); break;
    case 'menu': showMenu(); break;
    case 'close': closeModal(); break;
    case 'savenow': save(); toast('已存档'); closeModal(); break;
    case 'loadnow': { const s = load(); if (s) { S = s; closeModal(); after(); toast('已读取'); } else toast('没有存档'); break; }
    case 'export': modal(`<div class="dlg"><h2>存档文本</h2><textarea style="width:100%;height:200px" readonly>${esc(G.serialize(S))}</textarea><div class="opts"><button class="btn pri" data-a="close">关闭</button></div></div>`); break;
    case 'newgame': if (confirm('确定重新开始?当前存档会被覆盖。')) newGame(); break;
    case 'help': showHelp(); break;
  }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-f]'); if (!el || !form) return;
  const k = el.dataset.f;
  if (form.moveId) { form[k === 'mslot' ? 'slot' : 'room'] = el.value; $('chk').innerHTML = moveHtml(S.classes.find(x => x.id === form.moveId)); return; } form[k] = ['start', 'price', 'cap'].includes(k) ? +el.value : el.value;
  if (k === 'courseId') return;
  if (k === 'room') form.cap = Math.min(form.cap, S.rooms.find(r => r.id === form.room).cap);
  $('chk').innerHTML = chkHtml();
});

S = load() || G.newGame();
render();
if (S.queue.length) showEvent(); else if (S.sem === 1 && S.week === 0 && !G.live(S).length) showHelp();
window.__game = { get S() { return S; }, render, after };
})();
