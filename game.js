/* 夜校校长 - 核心逻辑(无 DOM,可在 node 中测试) */
(function (root) {
'use strict';

/* ================= 配置表 ================= */
const SLOTS = [
  { id: 'Mon', name: '周一晚', night: true }, { id: 'Tue', name: '周二晚', night: true },
  { id: 'Wed', name: '周三晚', night: true }, { id: 'Thu', name: '周四晚', night: true },
  { id: 'Fri', name: '周五晚', night: true },
  { id: 'SatAM', name: '周六上午' }, { id: 'SatPM', name: '周六下午' },
  { id: 'SunAM', name: '周日上午' }, { id: 'SunPM', name: '周日下午' },
];
const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const SEGS = [
  { id: 0, name: '下班白领', icon: '🧑‍💼', pay: [500, 900], pref: ['photo', 'jazz', 'gui'], pref2: ['coffee', 'video', 'voice'] },
  { id: 1, name: '年轻宝妈', icon: '👩‍🍼', pay: [300, 700], pref: ['bdj', 'photo', 'cal'], pref2: ['book', 'craft', 'coffee'] },
  { id: 2, name: '退休长辈', icon: '👵', pay: [200, 550], pref: ['cal', 'bdj', 'gui'], pref2: ['craft', 'book', 'voice'] },
  { id: 3, name: '情侣朋友', icon: '🧑‍🤝‍🧑', pay: [400, 700], pref: ['jazz', 'gui', 'photo'], pref2: ['coffee', 'craft', 'voice'] },
  { id: 4, name: '自由职业', icon: '🧑‍💻', pay: [600, 1000], pref: ['photo', 'gui', 'cal'], pref2: ['video', 'voice', 'coffee'] },
];
const SEG_COUNT = [31, 18, 23, 10, 8];
// 各人群对各时段的方便程度(0-100)
const CONV = [
  { Mon: 72, Tue: 72, Wed: 72, Thu: 72, Fri: 80, SatAM: 58, SatPM: 85, SunAM: 58, SunPM: 82 },
  { Mon: 55, Tue: 55, Wed: 55, Thu: 55, Fri: 50, SatAM: 88, SatPM: 76, SunAM: 86, SunPM: 74 },
  { Mon: 62, Tue: 62, Wed: 62, Thu: 62, Fri: 55, SatAM: 90, SatPM: 80, SunAM: 90, SunPM: 78 },
  { Mon: 68, Tue: 68, Wed: 68, Thu: 68, Fri: 82, SatAM: 60, SatPM: 86, SunAM: 62, SunPM: 84 },
  { Mon: 85, Tue: 85, Wed: 85, Thu: 85, Fri: 78, SatAM: 70, SatPM: 72, SunAM: 68, SunPM: 70 },
];
const COURSES = {
  cal: { id: 'cal', name: '毛笔书法', weeks: 8, cap: 12, min: 6, tuition: 499, material: 40, room: 'normal', tag: '书法', renew: 0.55, color: '#8c6b4a', note: '稳,退休学员多' },
  bdj: { id: 'bdj', name: '八段锦养生', weeks: 8, cap: 20, min: 8, tuition: 399, material: 30, room: 'normal', tag: '养生', renew: 0.70, color: '#5f9a78', note: '单价低、易满班' },
  gui: { id: 'gui', name: '吉他弹唱', weeks: 10, cap: 10, min: 5, tuition: 699, material: 60, room: 'normal', tag: '吉他', renew: 0.60, color: '#c4743c', note: '青年社交,成果展亮点' },
  jazz: { id: 'jazz', name: '爵士舞', weeks: 10, cap: 16, min: 8, tuition: 699, material: 30, room: 'dance', tag: '舞蹈', renew: 0.65, color: '#b5547a', note: '需舞蹈房,人气高、退费也高' },
  coffee: { id: 'coffee', name: '咖啡拉花', weeks: 6, cap: 10, min: 5, tuition: 699, material: 80, room: 'bar', tag: '咖啡', renew: 0.50, color: '#7a5640', note: '需咖啡吧台,白领爱,材料贵' },
  craft: { id: 'craft', name: '手作花艺', weeks: 8, cap: 12, min: 6, tuition: 599, material: 70, room: 'normal', tag: '手作', renew: 0.60, color: '#a35b8f', note: '宝妈与长辈都爱,稳' },
  video: { id: 'video', name: '短视频剪辑', weeks: 8, cap: 12, min: 6, tuition: 799, material: 20, room: 'normal', tag: '剪辑', renew: 0.45, color: '#3f8a9a', note: '客单价高,偏年轻人,续报低' },
  voice: { id: 'voice', name: '配音朗读', weeks: 6, cap: 10, min: 5, tuition: 599, material: 20, room: 'normal', tag: '配音', renew: 0.50, color: '#6c6fb5', note: '小班,晚间受欢迎' },
  book: { id: 'book', name: '亲子绘本', weeks: 6, cap: 10, min: 5, tuition: 499, material: 40, room: 'normal', tag: '绘本', renew: 0.65, color: '#d08a4a', note: '宝妈首选,周末为佳' },
  photo: { id: 'photo', name: '手机摄影', weeks: 6, cap: 12, min: 6, tuition: 599, material: 50, room: 'normal', tag: '摄影', renew: 0.40, color: '#4f7fb0', note: '白领多' },
};
const COURSE_IDS = Object.keys(COURSES);
const TEACHERS = {
  lin: { id: 'lin', name: '林老师', icon: '🖌️', skills: ['cal'], teach: 85, pop: 40, stab: 90, rate: 280, trait: '温和、守时,老派', risk: '不接营销活动', mode: '固定课时', comments: ['林老师的字帖批注好细', '林老师很有耐心', '今天学会了悬腕'] },
  zhou: { id: 'zhou', name: '周姨', icon: '🧘', skills: ['bdj'], teach: 72, pop: 50, stab: 95, rate: 200, trait: '社区威望高', risk: '只上周中晚课', slots: WEEKDAY, comments: ['周姨喊大家一起练,气氛好', '跟着周姨腰不酸了', '周姨还带了自家种的菜'] },
  mo: { id: 'mo', name: '老莫', icon: '🎸', skills: ['gui'], teach: 80, pop: 35, stab: 85, rate: 260, trait: '随和,会带学员组乐队', risk: '嗓子不好会临时请假', comments: ['老莫说下次排个小合奏', '今天终于弹顺了F和弦', '老莫的嗓子又哑了'] },
  ken: { id: 'ken', name: '阿 KEN', icon: '🕺', skills: ['jazz'], teach: 75, pop: 85, stab: 45, rate: 420, trait: '网红型、粉丝多', risk: '被同行挖角,要求分成40%', comments: ['今天阿 KEN 多教了一段,赚到了', '阿 KEN 拍的视频我都点赞了', '阿 KEN 迟到了十分钟'] },
  ann: { id: 'ann', name: '阿宁', icon: '☕', skills: ['coffee'], teach: 78, pop: 65, stab: 60, rate: 320, trait: '咖啡师出身,爱聊天', risk: '嫌排课太满会闹情绪', comments: ['阿宁的拉花天鹅成了!', '今天闻着咖啡香,好治愈', '阿宁说下次教冰滴'] },
  qin: { id: 'qin', name: '秦姐', icon: '💐', skills: ['craft'], teach: 80, pop: 55, stab: 80, rate: 260, trait: '细腻,爱讲故事', risk: '材料预算大,爱加料', comments: ['秦姐帮我改了花束比例', '今天做的干花送给妈妈了', '秦姐的花店有好多花材'] },
  jay: { id: 'jay', name: '小杰', icon: '🎬', skills: ['video'], teach: 74, pop: 75, stab: 55, rate: 360, trait: '博主,节奏快', risk: '可能私下接商单', comments: ['小杰教的转场好炫', '剪完发朋友圈有人点赞了', '小杰讲得有点快'] },
  yu: { id: 'yu', name: '小雨', icon: '🎙', skills: ['voice'], teach: 82, pop: 60, stab: 65, rate: 300, trait: '播音专业,声音好听', risk: '周末常有商演', comments: ['小雨的气息课太有用了', '今天读了一段散文', '小雨夸我声音有磁性'] },
  tong: { id: 'tong', name: '童老师', icon: '📖', skills: ['book'], teach: 84, pop: 45, stab: 88, rate: 240, trait: '幼教老师,特别耐心', risk: '只想上周末', slots: ['SatAM', 'SatPM', 'SunAM', 'SunPM'], comments: ['童老师讲故事孩子都听迷了', '亲子共读好温馨', '今天一起做了绘本小书'] },
  liu: { id: 'liu', name: '大刘', icon: '📷', skills: ['photo'], teach: 76, pop: 45, stab: 70, rate: 300, trait: '实用派,说话直', risk: '课堂爱吐槽学员', comments: ['大刘教的构图真能用', '大刘又吐槽我的照片了', '外拍那次最有收获'] },
};
const TEACHER_IDS = Object.keys(TEACHERS);
const LOW_TALK = ['椅子太硬了', '教室有点吵', '这个时间对我不太方便', '有点跟不上进度', '感觉人多顾不过来', '老师讲得太快了'];
const HIGH_TALK = ['今天好开心', '下课还想再练', '回家给家人展示了', '教室暖灯很舒服', '同学们都很友善'];
const THEMES = [
  { name: '「下班两小时,给自己充电」', segs: [0, 4] },
  { name: '「周末亲子,宝妈也要有自己的课」', segs: [1] },
  { name: '「银发养生,邻里一起学」', segs: [2] },
  { name: '「喊上闺蜜/搭子,团报立减」', segs: [3, 0] },
];
const SURN = '王李张刘陈杨赵黄周吴徐孙马朱胡郭何林高罗'.split('');
const GIVEN = [['婷', '磊', '敏', '佳', '浩', '雪', '宇', '琳'], ['丽', '娟', '燕', '芳', '倩', '静'], ['秀英', '桂兰', '建国', '玉梅', '国强', '淑芬', '德华', '美玲'], ['欣', '阳', '萌', '哲', '妍', '凯'], ['一鸣', '子墨', '可心', '思远', '乐乐']];
const CIRCLES = [
  null,
  { name: '同事团', seg: 0, n: 3 }, { name: '妈妈群', seg: 1, n: 3 }, { name: '广场舞小队', seg: 2, n: 4 },
  { name: '闺蜜团', seg: 3, n: 3 }, { name: '同事团·二组', seg: 0, n: 2 }, { name: '老邻居', seg: 2, n: 2 },
];
const VENUES = [
  { name: '校区走廊', cost: 500, power: 1 }, { name: '社区广场', cost: 1500, power: 2 },
  { name: '合作书店', cost: 2500, power: 2.6 }, { name: '文化馆', cost: 3000, power: 3 },
];
const LABEL = { tuition: '学费', ta: '助教补贴', material: '材料费', matcost: '物料耗材', refund: '退费', pay: '教师课酬', fixed: '房租工资水电', promo: '推广', rent: '场地出租', event: '事件/活动', fund: '微基金', penalty: '违约金/罚款', build: '改造' };
const WEEK_FIXED = 1825;
const SAVE_KEY = 'yexiao_xiaozhang_save_v1';

/* ================= 工具 ================= */
function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) >>> 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const chance = (s, p) => rnd(s) < p;
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const repLevel = r => r >= 70 ? 4 : r >= 45 ? 3 : r >= 25 ? 2 : r >= 10 ? 1 : 0;
const REP_NAME = ['街坊不知道', '小有耳闻', '街坊认可', '远近闻名', '城市名片'];
const clsEnd = c => c.start + c.weeks - 1;
const overlap = (a1, a2, b1, b2) => a1 <= b2 && b1 <= a2;
const live = s => s.classes.filter(c => c.status === 'recruit' || c.status === 'running' || c.status === 'pending');
const slotName = id => SLOTS.find(x => x.id === id).name;
function money(s, key, amt) { s.cash += amt; s.wk[key] = (s.wk[key] || 0) + amt; s.tot[key] = (s.tot[key] || 0) + amt; }
function note(s, text) { s.log.unshift({ sem: s.sem, week: s.week, text }); if (s.log.length > 60) s.log.length = 60; }
function dateInfo(s) {
  const spring = s.sem % 2 === 0; const start = spring ? 3 : 9;
  const w = clamp(s.week, 1, 12); const m = start + Math.floor((w - 1) / 4);
  return { year: Math.ceil(s.sem / 2), season: spring ? '春季' : '秋季', month: m };
}

/* ================= 新游戏 ================= */
function newGame(seed) {
  const s = {
    v: 2, rng: (seed == null ? (Date.now() & 0xffffffff) : seed) >>> 0, sem: 1, week: 0, phase: 'prep', cash: 40000, rep: 0,
    rooms: [{ id: 'A', name: 'A 普通教室', cap: 20, type: 'normal' }, { id: 'B', name: 'B 普通教室', cap: 16, type: 'normal' }],
    teachers: {}, classes: [], students: [], log: [], report: [], wk: {}, tot: {}, lastWk: {},
    flags: { poster: 0, referral: true, rent: false, charity: 0, fundUsed: false, buzz: 1, done: {}, trialWeek: -1, newsWeek: -1, envBonus: 0, earlyBird: false, charityDone: 0, power: 0 },
    tas: [], skip: {}, queue: [], adv: 0, owed: 0, nextId: 1, sem1: null, summary: null, history: [], ended: false,
  };
  TEACHER_IDS.forEach(id => { s.teachers[id] = { hired: false, mode: 'fixed', share: 0.35, relation: 60, mood: 70, rateMult: 1, left: false }; });
  let id = 0; const bySeg = [];
  SEG_COUNT.forEach((n, seg) => { bySeg[seg] = []; for (let i = 0; i < n; i++) bySeg[seg].push(makeStudent(s, id++, seg)); });
  s.students = [].concat(...bySeg);
  // 社交圈
  for (let c = 1; c < CIRCLES.length; c++) {
    const cc = CIRCLES[c]; const free = s.students.filter(st => st.seg === cc.seg && !st.circle);
    free.slice(0, cc.n).forEach(st => { st.circle = c; });
  }
  const mm = s.students.find(st => st.circle === 2); if (mm) mm.name = '小敏';
  s.students.forEach(st => { st.id = s.students.indexOf(st); });
  return s;
}
function makeStudent(s, id, seg) {
  const sg = SEGS[seg]; const pool = sg.pref.slice(); const interests = [];
  while (interests.length < 2) { const c = pool.splice(Math.floor(rnd(s) * pool.length), 1)[0]; interests.push(c); }
  if (chance(s, 0.4)) { const o = pick(s, sg.pref2); if (!interests.includes(o)) interests.push(o); }
  if (chance(s, 0.15)) { const o = pick(s, COURSE_IDS); if (!interests.includes(o)) interests.push(o); }
  const icon = seg === 2 ? (chance(s, 0.5) ? '👵' : '👴') : sg.icon;
  return { id, name: pick(s, SURN) + pick(s, GIVEN[seg]), seg, icon, maxPay: Math.round(sg.pay[0] + rnd(s) * (sg.pay[1] - sg.pay[0])), interests, circle: 0, state: 'idle', awareWeeks: 0, intent: null, renewNext: false, classId: null, sat: 60, lowWeeks: 0, complained: false, earlyBird: false, ref: false, paid: 0, ever: false };
}

/* ================= 教师 ================= */
const hasTA = (s, tid) => (s.tas || []).some(x => x.tid === tid);
const teachLimit = (s, tid) => hasTA(s, tid) ? 6 : 4;
function teacherQ(s, tid, fatigue) {
  const t = TEACHERS[tid], ts = s.teachers[tid]; let q = t.teach + (hasTA(s, tid) ? 3 : 0);
  if (fatigue) q -= 15; if (ts.mood < 40) q -= 8; if (ts.relation > 80) q += 3;
  return clamp(q, 20, 100);
}
function hire(s, tid, mode) {
  const ts = s.teachers[tid], t = TEACHERS[tid];
  if (ts.hired) return { ok: false, msg: '已经聘用' };
  ts.hired = true; ts.mode = mode;
  if (mode === 'share') ts.share = tid === 'ken' ? 0.4 : 0.35;
  note(s, `聘用 ${t.name}(${mode === 'share' ? '分成' + Math.round(ts.share * 100) + '%' : '固定课时费 ¥' + t.rate})`);
  return { ok: true, msg: `${t.name} 加入了夜校` };
}
const teacherRate = (s, tid) => Math.round(TEACHERS[tid].rate * s.teachers[tid].rateMult);

/* ================= 排课 ================= */
function interestedPool(s, courseId) {
  return s.students.filter(st => st.interests.includes(courseId) && st.state !== 'enrolled');
}
function estimateFill(s, p) {
  const c = COURSES[p.courseId], t = TEACHERS[p.teacherId];
  const pool = interestedPool(s, c.id);
  // 同一门课已排的班会分走一部分潜在学员
  const claimed = live(s).filter(o => o.courseId === c.id && o.id !== p.ignoreId).reduce((a, o) => a + Math.max(o.students.length, Math.round(o.cap * 0.5)), 0);
  const n = Math.max(0, (pool.length || 0) - claimed);
  const price = p.price || c.tuition;
  const bs = pool.length ? avg(pool.map(st => price <= st.maxPay ? 1 : price <= st.maxPay * 1.2 ? 0.4 : 0.05)) : 0;
  const cv = pool.length ? avg(pool.map(st => CONV[st.seg][p.slot])) : 70;
  const f = (cv / 70) * (0.85 + (t ? t.pop : 40) / 250 + 0.04 * repLevel(s.rep));
  const hi = Math.min(p.cap || c.cap, Math.round(n * 0.62 * f * bs));
  const lo = Math.min(hi, Math.round(n * 0.28 * f * bs));
  return { lo, hi, n, conv: Math.round(cv) };
}
function checkClass(s, p) {
  const issues = []; const c = COURSES[p.courseId], t = TEACHERS[p.teacherId]; const ts = s.teachers[p.teacherId];
  const room = s.rooms.find(r => r.id === p.room); const end = p.end || (p.start + c.weeks - 1);
  const liveO = () => live(s).filter(o => o.id !== p.ignoreId);
  const R = x => issues.push({ lv: 'red', text: x }), Y = x => issues.push({ lv: 'yellow', text: x });
  if (!t) R('请选择老师'); else if (!ts.hired || ts.left) R(`${t.name}还没有聘用`); else if (!t.skills.includes(c.id)) R(`${t.name}不教${c.name}`);
  if (t && t.slots && !t.slots.includes(p.slot)) R(`${t.name}只上${t.slots === WEEKDAY ? '周一至周五晚' : '周末'}`);
  if (!room) R('请选择教室');
  if (p.start < Math.max(1, s.week)) R('开班周已经过去');
  if (end > 12) R(`${c.weeks}周的课最晚第${13 - c.weeks}周开班,否则排出学期`);
  const clash = liveO().find(o => o.room === p.room && o.slot === p.slot && overlap(o.start, clsEnd(o), p.start, end));
  if (clash) R(`教室冲突:${COURSES[clash.courseId].name}占用(第${clash.start}-${clsEnd(clash)}周)`);
  if (t) {
    const busy = liveO().find(o => o.teacherId === t.id && o.slot === p.slot && overlap(o.start, clsEnd(o), p.start, end));
    if (busy) R(`老师忙:${t.name}该时段已有${COURSES[busy.courseId].name}`);
    else {
      let over = false;
      for (let w = p.start; w <= end; w++) if (liveO().filter(o => o.teacherId === t.id && o.start <= w && clsEnd(o) >= w).length + 1 > teachLimit(s, t.id)) over = true;
      if (over) Y(`${t.name}每周已超过${teachLimit(s, t.id)}个课时,会疲劳、教学质量下降`);
    }
  }
  if (room && c.room !== 'normal' && room.type !== c.room) Y(c.room === 'dance' ? '普通教室没有镜子和地胶,满意度偏低(可改造舞蹈房)' : '没有咖啡吧台,满意度偏低(可改造咖啡吧台)');
  if (room && p.cap > room.cap) R(`教室只有${room.cap}个座位`);
  if (p.slot) {
    const est = estimateFill(s, p);
    if (est.conv < 66) Y(`目标人群在这个时段不太方便(便利度${est.conv})`);
    if (est.hi < c.min || est.hi / (p.cap || c.cap) < 0.5) Y(`预期满班率低(预计${est.lo}-${est.hi}人,最低开班${c.min}人)`);
  }
  if (p.start - s.week < 1 && s.week > 0) Y('招生时间不足一周');
  const lv = issues.some(i => i.lv === 'red') ? 'red' : issues.length ? 'yellow' : 'green';
  return { lv, issues, est: p.slot && p.courseId ? estimateFill(s, p) : null };
}
function openClass(s, p) {
  const chk = checkClass(s, p);
  if (chk.lv === 'red') return { ok: false, msg: chk.issues.find(i => i.lv === 'red').text };
  const c = COURSES[p.courseId];
  const cls = { id: s.nextId++, courseId: c.id, teacherId: p.teacherId, room: p.room, slot: p.slot, price: p.price || c.tuition, cap: Math.min(p.cap || c.cap, c.cap), start: p.start, weeks: c.weeks, status: 'recruit', week: 0, students: [], tuitionPaid: 0, revenue: 0, checked: false };
  s.classes.push(cls); note(s, `开设「${c.name}」${slotName(p.slot)} ${TEACHERS[p.teacherId].name} 第${p.start}周开班`);
  return { ok: true, msg: `已排入课表,第${p.start}周开班`, cls };
}
function removeFromClass(s, cls, st, refundRatio) {
  cls.students = cls.students.filter(i => i !== st.id);
  if (refundRatio > 0 && st.paid) money(s, 'refund', -Math.round(st.paid * refundRatio));
  st.paid = 0; st.classId = null; st.state = 'idle'; st.lowWeeks = 0; st.intent = null; st.renewNext = false;
}
function cancelClass(s, cls, penalty) {
  const ratio = cls.status === 'running' ? (cls.weeks - cls.week) / cls.weeks : 1;
  cls.students.slice().forEach(id => removeFromClass(s, cls, s.students[id], ratio));
  cls.status = 'cancelled'; if (penalty) { s.rep = Math.max(0, s.rep - 3); }
  note(s, `「${COURSES[cls.courseId].name}」停办,已退费${penalty ? ',口碑 -3' : ''}`);
}

/* ================= 招生 ================= */
function buyPoster(s) {
  if (s.flags.poster > 0) return { ok: false, msg: '本学期海报已贴' };
  if (s.cash < 300) return { ok: false, msg: '资金不足' };
  money(s, 'promo', -300); s.flags.poster = 12; return { ok: true, msg: '海报贴到了门店和小区,每周稳定带来几位路人' };
}
function sendNewsletter(s, ti) {
  if (s.flags.newsWeek === s.week + s.sem * 100) return { ok: false, msg: '这周已经发过了' };
  if (s.cash < 200) return { ok: false, msg: '资金不足' };
  money(s, 'promo', -200); s.flags.newsWeek = s.week + s.sem * 100;
  const th = THEMES[ti]; const n = Math.round((8 + 3 * repLevel(s.rep)) * s.flags.buzz);
  const cand = s.students.filter(st => st.state === 'idle').map(st => ({ st, w: (th.segs.includes(st.seg) ? 3 : 1) * (0.5 + rnd(s)) })).sort((a, b) => b.w - a.w).slice(0, n);
  cand.forEach(x => { x.st.state = 'aware'; x.st.awareWeeks = 0; });
  return { ok: true, msg: `陈姐帮忙转发,${cand.length} 位街坊看到了简章` };
}
function runTrial(s, courseId, tid) {
  const c = COURSES[courseId], t = TEACHERS[tid], ts = s.teachers[tid];
  if (!(s.week <= 2)) return { ok: false, msg: '体验课只能在筹备周和前两周办' };
  if (!ts || !ts.hired || ts.left) return { ok: false, msg: '请先聘用这位老师' };
  if (!t.skills.includes(courseId)) return { ok: false, msg: `${t.name}不教${c.name}` };
  if (s.flags.trialWeek === s.week + s.sem * 100) return { ok: false, msg: '这周已经办过体验课' };
  const pool = s.students.filter(st => st.interests.includes(courseId) && st.state !== 'enrolled');
  const att = pool.filter(st => chance(s, clamp((st.state === 'idle' ? 0.2 : 0.75) * (0.6 + t.pop / 150) * s.flags.buzz, 0, 0.95))).slice(0, 15);
  if (!att.length) { s.flags.trialWeek = s.week + s.sem * 100; return { ok: true, msg: '没人来……先发邻里群简章再办吧', n: 0, conv: 0 }; }
  const cost = att.length * 30; if (s.cash < cost) return { ok: false, msg: '资金不足' };
  money(s, 'promo', -cost); s.flags.trialWeek = s.week + s.sem * 100;
  const q = teacherQ(s, tid); const p = clamp(0.35 + (q >= 80 ? 0.1 : 0) + t.pop / 400, 0.35, 0.65); let conv = 0;
  att.forEach(st => { if (chance(s, p)) { st.state = 'intent'; st.intent = courseId; st.awareWeeks = 0; conv++; } else { st.state = 'aware'; st.awareWeeks = 0; } });
  return { ok: true, msg: `体验课到场 ${att.length} 人,${conv} 人有报名意向(花费 ¥${cost})`, n: att.length, conv };
}
function enrollProb(s, st, cls) {
  const c = COURSES[cls.courseId], t = TEACHERS[cls.teacherId];
  let p = st.interests.includes(c.id) ? 0.4 : 0.04;
  p *= cls.price <= st.maxPay ? 1 : cls.price <= st.maxPay * 1.2 ? 0.4 : 0.05;
  p *= CONV[st.seg][cls.slot] / 70;
  p *= 0.85 + t.pop / 250 + 0.04 * repLevel(s.rep);
  if (st.circle && cls.students.some(i => s.students[i].circle === st.circle)) p *= 1.8;
  if (st.intent === c.id) p *= 2;
  return clamp(p * s.flags.buzz, 0, 0.85);
}
function doEnroll(s, st, cls) {
  const c = COURSES[cls.courseId];
  const mate = st.circle && cls.students.some(i => s.students[i].circle === st.circle);
  const price = Math.round(cls.price * (mate ? 0.95 : 1) * (st.earlyBird ? 0.9 : 1));
  money(s, 'tuition', price); money(s, 'material', c.material); money(s, 'matcost', -Math.round(c.material * 0.8));
  if (st.ref) { money(s, 'promo', -50); st.ref = false; }
  cls.students.push(st.id); cls.tuitionPaid += price; cls.revenue += price + c.material; st.paid = price;
  st.state = 'enrolled'; st.classId = cls.id; st.sat = 62; st.lowWeeks = 0; st.complained = false; st.ever = true; st.earlyBird = false; st.intent = null; st.renewNext = false;
}
function recruitTick(s) {
  const f = s.flags;
  // 被动曝光
  let passive = repLevel(s.rep) + (f.poster > 0 ? 2 : 0); if (f.poster > 0) f.poster--;
  s.students.filter(st => st.state === 'idle').sort(() => rnd(s) - 0.5).slice(0, passive).forEach(st => { st.state = 'aware'; st.awareWeeks = 0; });
  // 老带新
  if (f.referral) s.students.filter(st => st.state === 'enrolled' && st.sat >= 80).forEach(st => {
    if (chance(s, 0.15 * (st.seg === 2 ? 2 : 1))) {
      const t = s.students.filter(o => o.state === 'idle' && o.interests.includes(s.classes.find(c => c.id === st.classId).courseId));
      if (t.length) { const o = pick(s, t); o.state = 'intent'; o.intent = s.classes.find(c => c.id === st.classId).courseId; o.ref = true; o.awareWeeks = 0; note(s, `${st.name}带来了朋友 ${o.name}`); }
    }
  });
  // 报名决策
  const open = s.classes.filter(c => c.status === 'recruit' || (c.status === 'running' && c.week <= 1));
  s.students.filter(st => st.state === 'aware' || st.state === 'intent').sort(() => rnd(s) - 0.5).forEach(st => {
    const opts = open.filter(c => c.students.length < c.cap).map(c => ({ c, p: enrollProb(s, st, c) })).sort((a, b) => b.p - a.p);
    if (opts.length && chance(s, opts[0].p)) doEnroll(s, st, opts[0].c);
  });
  s.students.forEach(st => { if ((st.state === 'aware' || st.state === 'intent') && !st.renewNext) { if (++st.awareWeeks > 3) { st.state = 'idle'; st.intent = null; st.ref = false; } } });
}
function startCheck(s) {
  s.classes.filter(c => c.status === 'recruit' && c.start <= s.week && s.week >= 1).forEach(c => {
    if (c.students.length >= COURSES[c.courseId].min) { c.status = 'running'; return; }
    c.status = 'pending'; s.queue.push({ id: 'underfilled', data: { cid: c.id } });
  });
}

/* ================= 每周结算 ================= */
function satTarget(s, cls, st, q) {
  const c = COURSES[cls.courseId]; const room = s.rooms.find(r => r.id === cls.room);
  const match = st.interests.includes(c.id) ? 90 : 50; const conv = CONV[st.seg][cls.slot];
  const env = (c.room !== 'normal' && room.type !== c.room) ? 50 : 80 + s.flags.envBonus;
  const mates = st.circle && cls.students.some(i => i !== st.id && s.students[i].circle === st.circle);
  const atm = 40 + (mates ? 15 : 0) + 35 * Math.min(1, cls.students.length / cls.cap / 0.8);
  const result = 35 + 65 * (cls.week / cls.weeks);
  const raw = 0.25 * q + 0.15 * match + 0.15 * conv + 0.10 * env + 0.10 * atm + 0.25 * result;
  return clamp((raw - 35) * 1.65, 0, 100);
}
function simulateWeek(s) {
  const running = s.classes.filter(c => c.status === 'running'); const tcount = {}; const talk = [];
  running.forEach(c => {
    const wd = WEEKDAY.includes(c.slot);
    if (s.skip.all || (s.skip.wd && wd) || (s.skip.cls && s.skip.cls[c.id])) { c.skipped = true; return; }
    c.skipped = false; tcount[c.teacherId] = (tcount[c.teacherId] || 0) + 1;
  });
  running.forEach(c => {
    if (c.skipped) { note(s, `「${COURSES[c.courseId].name}」本周停课`); return; }
    const co = COURSES[c.courseId], t = TEACHERS[c.teacherId], ts = s.teachers[c.teacherId];
    const q = teacherQ(s, c.teacherId, tcount[c.teacherId] > teachLimit(s, c.teacherId));
    c.week++;
    let att = 0;
    c.students.forEach(id => {
      const st = s.students[id]; const tg = satTarget(s, c, st, q);
      st.sat = clamp(st.sat + (tg - st.sat) * 0.4 + (rnd(s) - 0.5) * 6, 0, 100);
      if (chance(s, 0.5 + 0.45 * st.sat / 100)) att++;
    });
    c.lastAtt = att;
    if (c.teacherId === 'liu' && c.students.length && chance(s, 0.25)) { const v = s.students[pick(s, c.students)]; v.sat = clamp(v.sat - 4, 0, 100); talk.push({ text: `大刘又吐槽了${v.name}的作业,${v.name}有点尴尬`, good: false }); }
    if (c.teacherId === 'mo' && chance(s, 0.12)) { talk.push({ text: '老莫嗓子哑了,今天少唱了两首', good: false }); }
    // 课酬
    const pay = ts.mode === 'share' ? Math.round(ts.share * c.tuitionPaid / c.weeks) : teacherRate(s, c.teacherId);
    money(s, 'pay', -pay);
    // 短评
    if (c.students.length) {
      const sorted = c.students.map(i => s.students[i]);
      const lo = sorted.slice().sort((a, b) => a.sat - b.sat)[0], hi = sorted.slice().sort((a, b) => b.sat - a.sat)[0];
      if (hi.sat >= 70) talk.push({ text: `「${hi.name}」${chance(s, 0.5) ? pick(s, t.comments) : pick(s, HIGH_TALK)}`, good: true, cls: co.name });
      if (lo.sat < 60) talk.push({ text: `「${lo.name}」${pick(s, LOW_TALK)}`, good: false, cls: co.name });
    }
    if (c.students.length / c.cap >= 0.8) s.rep += 0.4;
  });
  // 退费检测
  running.forEach(c => {
    if (c.skipped) return;
    c.students.slice().forEach(id => {
      const st = s.students[id];
      if (st.sat < 40) st.lowWeeks++; else st.lowWeeks = 0;
      if (st.lowWeeks >= 2 && !st.complained && !s.queue.some(q => q.id === 'refundReq' && q.data.sid === id)) { st.complained = true; s.queue.push({ id: 'refundReq', data: { sid: id } }); }
    });
  });
  // 疲劳提醒
  Object.keys(tcount).forEach(tid => { if (tcount[tid] > teachLimit(s, tid)) talk.push({ text: `${TEACHERS[tid].name}本周排了${tcount[tid]}节,太累了`, good: false }); });
  s.report = talk.slice(0, 6);
  if (s.flags.rent) {
    let n = 0; s.rooms.forEach(r => SLOTS.filter(x => !x.night).forEach(x => { if (!running.some(c => c.room === r.id && c.slot === x.id)) n++; }));
    if (n) money(s, 'rent', n * 300);
  }
  // 结课
  running.forEach(c => { if (c.week >= c.weeks) finishClass(s, c); });
  s.skip = {};
}
function finishClass(s, c) {
  c.status = 'done'; const co = COURSES[c.courseId]; const ts = s.teachers[c.teacherId];
  const sats = []; let renewed = 0; c.finalCount = c.students.length;
  c.students.slice().forEach(id => {
    const st = s.students[id]; sats.push(st.sat);
    let p = co.renew * (st.sat / 70) * (ts.left ? 0.6 : 1) + (s.flags.earlyBird ? 0.1 : 0);
    p = clamp(p, 0.05, 0.9);
    st.classId = null; st.paid = 0; st.lowWeeks = 0;
    if (chance(s, p)) { st.state = 'intent'; st.intent = c.courseId; st.renewNext = true; st.earlyBird = s.flags.earlyBird; renewed++; } else { st.state = 'idle'; }
  });
  c.avgSat = Math.round(avg(sats)); c.renewed = renewed;
  s.rep += c.avgSat >= 75 ? 1.5 : c.avgSat >= 60 ? 0.5 : -1;
  note(s, `「${co.name}」结课:${c.finalCount}人,平均满意度${c.avgSat},${renewed}人有续报意向`);
}

/* ================= 事件 ================= */
function leaveTeacher(s, tid) {
  s.teachers[tid].left = true; s.tas = (s.tas || []).filter(x => x.tid !== tid);
  s.classes.filter(c => c.teacherId === tid && ['recruit', 'running', 'pending'].includes(c.status)).forEach(c => cancelClass(s, c, true));
}
function circleFallout(s, st) {
  s.students.filter(o => o.circle && o.circle === st.circle && o.id !== st.id && o.state === 'enrolled').forEach(o => { o.sat = Math.max(0, o.sat - 15); if (chance(s, 0.3)) o.lowWeeks = 2; });
}
const E = {
  equip: { title: '教室小状况', text: () => '第一节课,投影仪灯泡闪烁,后排的椅子也有点晃。学员们边上课边皱眉。', opts: () => [
    { t: '当场修理并换椅子(¥300)', fn: s => { money(s, 'event', -300); s.flags.envBonus += 2; return '设备换好了,教室环境 +'; } },
    { t: '先凑合上课', fn: s => { s.students.filter(x => x.state === 'enrolled').forEach(x => x.sat = Math.max(0, x.sat - 3)); return '学员有点不满,满意度 -3'; } }] },
  refundReq: { title: '有人想退费', text: (s, d) => { const st = s.students[d.sid]; const c = s.classes.find(x => x.id === st.classId); return `${st.icon}${st.name}连续两周满意度偏低(${Math.round(st.sat)}),在「${c ? COURSES[c.courseId].name : ''}」的群里说想退费。${st.circle ? `她所在的${CIRCLES[st.circle].name}有可能跟着退。` : ''}`; }, opts: (s, d) => { const st = s.students[d.sid]; return [
    { t: '公开道歉 + 免费补课(¥200)', fn: s => { money(s, 'event', -200); if (chance(s, st.sat >= 25 ? 0.75 : 0.45)) { st.sat = Math.min(100, st.sat + 18); st.lowWeeks = 0; st.complained = false; return `${st.name}被打动了,愿意留下`; } const c = s.classes.find(x => x.id === st.classId); if (c) removeFromClass(s, c, st, (c.weeks - c.week) / c.weeks); s.rep = Math.max(0, s.rep - 2); circleFallout(s, st); return `${st.name}还是退了,口碑 -2`; } },
    { t: '同意退费(口碑 -3,同圈满意度 -15)', fn: s => { const c = s.classes.find(x => x.id === st.classId); if (c) removeFromClass(s, c, st, (c.weeks - c.week) / c.weeks); s.rep = Math.max(0, s.rep - 3); circleFallout(s, st); return '已退费'; } }]; } },
  poach: { title: '同行来挖人', text: (s, d) => `${TEACHERS[d.tid].name}收到了老吴「星光夜校」的邀约,开价更高。他今天来找你「聊聊」。`, opts: (s, d) => [
    { t: '涨课时费 15%', fn: s => { s.teachers[d.tid].rateMult *= 1.15; s.teachers[d.tid].relation += 10; if (chance(s, 0.2)) { leaveTeacher(s, d.tid); return '加了钱还是走了'; } return '留下了,但成本升高'; } },
    { t: '改为分成 40%', fn: s => { const ts = s.teachers[d.tid]; ts.mode = 'share'; ts.share = 0.4; ts.relation += 15; return '改为分成 40%,淡旺季风险共担'; } },
    { t: '办一场专场表演留人(¥1000)', fn: s => { money(s, 'event', -1000); if (chance(s, 0.65)) { s.teachers[d.tid].relation += 15; s.rep += 1; return '专场很成功,留下了'; } leaveTeacher(s, d.tid); return '没留住,他走了'; } },
    { t: '放人,收违约金 ¥1500', fn: s => { money(s, 'penalty', 1500); leaveTeacher(s, d.tid); return '老师离开,他的班全部停办退费'; } }] },
  noise: { title: '邻居投诉噪音', text: () => '晚课的吉他声和音乐声传到楼上,邻居上门投诉。', opts: () => [
    { t: '加装隔音棉(¥800)', fn: s => { money(s, 'event', -800); s.flags.envBonus += 3; s.flags.done.noiseFixed = true; return '隔音做好了'; } },
    { t: '上门沟通送小礼物', fn: s => { if (chance(s, 0.6)) return '邻居理解了'; s.rep = Math.max(0, s.rep - 2); return '没谈拢,口碑 -2'; } },
    { t: '不理会', fn: s => { s.rep = Math.max(0, s.rep - 3); return '邻居到街道投诉,口碑 -3'; } }] },
  fire: { title: '消防检查', text: () => '街道消防检查今天上门:灭火器、应急灯、通道都要查。', opts: () => [
    { t: '全面整改(¥1500)', fn: s => { money(s, 'event', -1500); s.rep += 1; return '顺利通过,还被表扬'; } },
    { t: '简单整改(¥500)', fn: s => { money(s, 'event', -500); if (chance(s, 0.6)) return '勉强通过'; s.skip.all = true; s.rep = Math.max(0, s.rep - 2); return '不合格!本周全部停课,口碑 -2'; } }] },
  rain: { title: '暴雨红色预警', text: () => '今晚暴雨红色预警,工作日课程怎么办?', opts: () => [
    { t: '顺延一周(本周工作日课停课)', fn: s => { s.skip.wd = true; return '已在群里通知,课程顺延'; } },
    { t: '改线上直播', fn: s => { s.students.filter(x => x.state === 'enrolled').forEach(x => x.sat = Math.max(0, x.sat - 4)); return '线上效果一般,满意度 -4'; } }] },
  bigcorp: { title: '大厂团报', text: () => '附近一家公司想包一批晚课,愿出 ¥4,500,时间集中在本周。', opts: () => [
    { t: '接下(+¥4,500,学员满意度 -3)', fn: s => { money(s, 'event', 4500); s.rep += 2; s.students.filter(x => x.state === 'enrolled').forEach(x => x.sat = Math.max(0, x.sat - 3)); return '赚到了,但教室被挤占'; } },
    { t: '婉拒', fn: () => '保持正常教学' }] },
  star: { title: '明星学员', text: (s, d) => `${s.students[d.sid].name}的作品在市级比赛中获奖,街坊都在夸。`, opts: (s, d) => [
    { t: '办一场表彰(¥300)', fn: s => { money(s, 'event', -300); s.rep += 4; s.students.filter(x => x.state === 'idle').slice(0, 6).forEach(x => { x.state = 'aware'; x.awareWeeks = 0; }); return '口碑 +4,更多人知道了'; } },
    { t: '低调处理', fn: s => { s.rep += 2; return '口碑 +2'; } }] },
  sick: { title: '老莫嗓子哑了', text: () => '老莫今晚想请假,吉他课怎么办?', opts: () => [
    { t: '找人代课(¥300)', fn: s => { money(s, 'event', -300); return '代课老师顶上了'; } },
    { t: '停课一周', fn: s => { s.classes.filter(c => c.teacherId === 'mo' && c.status === 'running').forEach(c => { s.skip.cls = s.skip.cls || {}; s.skip.cls[c.id] = true; }); return '本周吉他课停课,不付课酬'; } }] },
  underfilled: { title: '人数不够开班', text: (s, d) => { const c = s.classes.find(x => x.id === d.cid); const co = COURSES[c.courseId]; return `「${co.name}」(${slotName(c.slot)})只有 ${c.students.length} 人,最低开班 ${co.min} 人。`; }, opts: (s, d) => { const c = s.classes.find(x => x.id === d.cid); return [
    { t: '补招一周', fn: s => { if (clsEnd(c) + 1 > 12) { c.status = 'running'; return '来不及再推迟了,只能直接开班'; } c.start++; c.status = 'recruit'; return `改为第${c.start}周开班`; } },
    { t: '降额开班(有亏损风险)', fn: s => { c.status = 'running'; return '先开起来,争取口碑'; } },
    { t: '取消并全额退费(口碑 -3)', fn: s => { cancelClass(s, c, true); return '已取消'; } }]; } },
  cashShort: { title: '资金吃紧', text: s => `账上现金 ¥${Math.round(s.cash)}。可以和老师们沟通,把本周课酬延后一周发放。`, opts: s => [
    { t: '延后课酬一周(群里说明)', fn: s => { const amt = Math.min(-s.cash, Math.abs(s.wk.pay || 0)); s.cash += amt; s.wk.pay += amt; s.owed += amt; return `延后 ¥${Math.round(amt)},下周补发`; } },
    { t: '硬撑', fn: () => '先这样' }] },
  privateGig: { title: '老师私下接单', text: (s, d) => `${TEACHERS[d.tid].name}在外面接了商单,这周想请一次假。听说对方给的价不低。`, opts: (s, d) => [
    { t: '批准,但要求补课', fn: s => { s.teachers[d.tid].relation += 5; s.students.filter(x => x.state === 'enrolled').forEach(x => x.sat = Math.max(0, x.sat - 1)); return '补课安排好了,学员略有不满'; } },
    { t: '不批,谈兼职规则', fn: s => { const ts = s.teachers[d.tid]; ts.relation -= 8; if (chance(s, 0.25 * (1 - TEACHERS[d.tid].stab / 120))) { leaveTeacher(s, d.tid); return '谈崩了,老师离开,班级停办退费'; } return '老师有点不爽,关系 -8,但留下了'; } },
    { t: '给他加课时费 10% 换忠诚', fn: s => { s.teachers[d.tid].rateMult *= 1.1; s.teachers[d.tid].relation += 8; return '成本升高,关系 +8'; } }] },
  power: { title: '电费上涨', text: () => '物业通知:本学期起电费上调,每周多 ¥150。也可以换节能灯具一次性解决。', opts: () => [
    { t: '换节能灯具(¥1,200,不涨价)', fn: s => { money(s, 'event', -1200); s.flags.envBonus += 1; return '换好了,教室更亮'; } },
    { t: '先认下', fn: s => { s.flags.power = (s.flags.power || 0) + 150; return '每周固定成本 +¥150'; } }] },
  bookstore: { title: '书店邀约', text: () => '街角书店老板想和你联办一场读书分享会,给你的学员留座位。', opts: () => [
    { t: '联办(¥400,口碑 +2,拉来新街坊)', fn: s => { money(s, 'event', -400); s.rep += 2; s.students.filter(x => x.state === 'idle').slice(0, 8).forEach(x => { x.state = 'aware'; x.awareWeeks = 0; }); return '分享会很成功,8位街坊知道了夜校'; } },
    { t: '婉拒', fn: () => '保持专注教学' }] },
  copycat: { title: '课程被抄袭', text: () => '老吴的「星光夜校」推出了和你一模一样的课程,价格还便宜 15%。', opts: () => [
    { t: '办免费公开课争口碑(¥500)', fn: s => { money(s, 'event', -500); s.rep += 1.5; s.students.filter(x => x.state === 'idle').slice(0, 5).forEach(x => { x.state = 'aware'; x.awareWeeks = 0; }); return '公开课吸引了老街坊,口碑 +1.5'; } },
    { t: '不理会', fn: s => { s.students.filter(x => x.state === 'aware').slice(0, 6).forEach(x => { x.state = 'idle'; }); return '6位犹豫的街坊被抢走了'; } }] },
  groupbuy: { title: '单位团报', text: (s, d) => { const c = s.classes.find(x => x.id === d.cid); return `社区工会想让 ${d.n} 位职工一起报「${COURSES[c.courseId].name}」,要求 85 折。`; }, opts: (s, d) => [
    { t: '接受团报(85折)', fn: s => { const c = s.classes.find(x => x.id === d.cid); const pool = s.students.filter(x => x.state === 'idle' || x.state === 'aware'); let n = 0; pool.slice(0, d.n).forEach(st => { if (c.students.length >= c.cap) return; const price = Math.round(c.price * 0.85); const co = COURSES[c.courseId]; money(s, 'tuition', price); money(s, 'material', co.material); money(s, 'matcost', -Math.round(co.material * 0.8)); c.students.push(st.id); c.tuitionPaid += price; c.revenue += price + co.material; st.paid = price; st.state = 'enrolled'; st.classId = c.id; st.sat = 62; st.lowWeeks = 0; st.complained = false; st.ever = true; st.intent = null; st.renewNext = false; n++; }); return `团报到账,${n}人入班`; } },
    { t: '婉拒', fn: () => '保持原价' }] },
  exhibit: { title: '学员成果展', text: () => '学期最后一周,办一场成果展吧。场地和投入越高,曝光越大。', opts: s => VENUES.map((v, i) => ({ t: `${v.name}(¥${v.cost})`, fn: s => exhibit(s, i) })).concat([{ t: '不办了', fn: s => exhibit(s, -1) }]) },
  summary: { title: '学期结算', text: s => s.summary.html, opts: s => s.ended && s.summary.over ? [{ t: '重新开始', fn: s => { s.restart = true; return ''; } }] : [{ t: '进入下一学期', fn: s => { nextSemester(s); return '新学期筹备开始'; } }] },
};
function exhibit(s, vi) {
  const done = s.classes.filter(c => c.status === 'done' && c.sem === undefined);
  const sat = avg(done.map(c => c.avgSat || 60)); let power = 0, cost = 0;
  if (vi >= 0) { const v = VENUES[vi]; if (s.cash >= v.cost) { cost = v.cost; power = v.power; money(s, 'event', -cost); } else vi = -1; }
  const score = clamp(sat * 0.3 + Math.min(done.length, 6) * 6 + cost / 60, 0, 100);
  s.exScore = vi < 0 ? 10 : score; s.rep += vi < 0 ? 0 : 1 + power * 1.5;
  s.students.filter(st => st.state === 'idle').slice(0, Math.round(4 + power * 3)).forEach(st => { st.state = 'aware'; st.awareWeeks = 0; });
  let msg = `成果展办完:曝光评分 ${Math.round(s.exScore)}`;
  if (cost >= 1500 && chance(s, 0.5)) { s.flags.buzz = 1.25; msg += ',本地媒体转发,下期报名 +25%'; }
  finishSemester(s); return msg;
}
function rollEvents(s) {
  const w = s.week, f = s.flags.done, q = s.queue; const key = n => `${s.sem}_${n}`;
  const once = n => { if (f[key(n)]) return false; f[key(n)] = true; return true; };
  const running = s.classes.filter(c => c.status === 'running');
  if (w === 1 && once('equip')) q.push({ id: 'equip' });
  if (w === 3 && running.length && once('min')) {
    const sts = [].concat(...running.map(c => c.students.map(i => s.students[i])));
    if (sts.length) { const st = sts.find(x => x.name === '小敏') || sts.sort((a, b) => a.sat - b.sat)[0]; st.sat = 32; st.lowWeeks = 2; st.complained = true; q.push({ id: 'refundReq', data: { sid: st.id } }); return; }
  }
  if (w === 6 && once('fire')) { q.push({ id: 'fire' }); return; }
  if (q.length || w < 2 || !chance(s, 0.4)) return;
  const cand = [];
  Object.keys(s.teachers).forEach(tid => { const ts = s.teachers[tid]; if (ts.hired && !ts.left && (TEACHERS[tid].pop >= 70 || TEACHERS[tid].stab <= 50) && w >= 3 && !f[key('poach' + tid)] && running.some(c => c.teacherId === tid)) cand.push({ id: 'poach', data: { tid }, k: 'poach' + tid }); });
  if (!f.noiseFixed && running.some(c => ['gui', 'jazz'].includes(c.courseId) && WEEKDAY.includes(c.slot))) cand.push({ id: 'noise', k: 'noise' });
  if (running.some(c => WEEKDAY.includes(c.slot))) cand.push({ id: 'rain', k: 'rain' });
  if (repLevel(s.rep) >= 1) cand.push({ id: 'bigcorp', k: 'bigcorp' });
  const en = s.students.filter(x => x.state === 'enrolled'); if (en.length && w >= 4) cand.push({ id: 'star', data: { sid: pick(s, en).id }, k: 'star' });
  if (s.teachers.mo.hired && !s.teachers.mo.left && running.some(c => c.teacherId === 'mo')) cand.push({ id: 'sick', k: 'sick' });
  Object.keys(s.teachers).forEach(tid => { const ts = s.teachers[tid]; if (ts.hired && !ts.left && TEACHERS[tid].pop >= 60 && w >= 3 && !f[key('gig' + tid)] && running.some(c => c.teacherId === tid)) cand.push({ id: 'privateGig', data: { tid }, k: 'gig' + tid }); });
  if (w >= 2 && !s.flags.powerSeen) cand.push({ id: 'power', k: 'power' });
  if (repLevel(s.rep) >= 1 && w >= 3) cand.push({ id: 'bookstore', k: 'bookstore' });
  if (w >= 4 && running.length >= 3) cand.push({ id: 'copycat', k: 'copycat' });
  { const open = s.classes.filter(c => (c.status === 'recruit' || c.status === 'running') && c.cap - c.students.length >= 5 && c.week <= 3); if (open.length && w >= 2) { const c = pick(s, open); cand.push({ id: 'groupbuy', data: { cid: c.id, n: Math.min(6, c.cap - c.students.length) }, k: 'groupbuy' }); } }
  const ok = cand.filter(c => !f[key(c.k)]); if (!ok.length) return;
  const c = pick(s, ok); f[key(c.k)] = true; if (c.id === 'power') s.flags.powerSeen = true; q.push({ id: c.id, data: c.data });
}

/* ================= 推进 ================= */
function finishSemester(s) {
  s.classes.filter(c => c.status === 'running').forEach(c => finishClass(s, c)); // 停课导致没上完的班,学期末强制结课
  const done = s.classes.filter(c => c.status === 'done' && c.sem === undefined);
  s.classes.filter(c => c.status === 'recruit' || c.status === 'pending').forEach(c => cancelClass(s, c, false));
  const enrolledNow = s.students.filter(st => st.ever).length;
  const fill = avg(done.map(c => c.finalCount / c.cap)) * 100;
  const sats = done.map(c => c.avgSat); const sat = avg(sats);
  const totalRenew = done.reduce((a, c) => a + (c.renewed || 0), 0), totalStu = done.reduce((a, c) => a + c.finalCount, 0);
  const renew = totalStu ? totalRenew / totalStu * 100 : 0;
  const hired = TEACHER_IDS.filter(id => s.teachers[id].hired);
  const stab = hired.length ? avg(hired.map(id => s.teachers[id].left ? 20 : TEACHERS[id].stab * 0.7 + s.teachers[id].relation * 0.3)) : 0;
  const ex = s.exScore || 0;
  const sc = { 招生人数: clamp(enrolledNow / 40 * 100, 0, 100), 满班率: fill, 续报率: renew / 0.7, 满意度: sat, 教师稳定度: stab, 成果展影响力: ex };
  const W = { 招生人数: 0.3, 满班率: 0.15, 续报率: 0.15, 满意度: 0.15, 教师稳定度: 0.1, 成果展影响力: 0.15 };
  const total = Object.keys(sc).reduce((a, k) => a + clamp(sc[k], 0, 100) * W[k], 0);
  const grade = total >= 88 ? 'S' : total >= 75 ? 'A' : total >= 60 ? 'B' : total >= 45 ? 'C' : 'D';
  // 结局倾向
  const en = s.students.filter(st => st.ever);
  const comm = en.filter(st => st.seg === 1 || st.seg === 2).length / Math.max(1, en.length) * 50 + sat * 0.5 + (s.flags.charityDone || 0) * 3;
  const city = ex * 0.6 + en.filter(st => st.seg === 0 || st.seg === 3 || st.seg === 4).length / Math.max(1, en.length) * 40;
  const master = avg(hired.map(id => TEACHERS[id].pop)) * 0.5 + (avg(done.map(c => c.price)) - 400) / 6 + stab * 0.2;
  let end = comm >= city && comm >= master ? '社区好学校' : city >= master ? '城市新名片' : '名师制造机';
  let over = false;
  if (s.cash < 0 && enrolledNow < 20) { end = '关门歇业'; over = true; }
  const target = enrolledNow >= 40 && total >= 75;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const dim = Object.keys(sc).map(k => row(k, Math.round(clamp(sc[k], 0, 100)))).join('');
  const inc = Object.keys(s.tot).map(k => row(LABEL[k] || k, (s.tot[k] >= 0 ? '+' : '') + Math.round(s.tot[k]))).join('');
  s.summary = { grade, total: Math.round(total), end, over, enrolledNow, target, sc, html:
    `<p>第${Math.ceil(s.sem / 2)}年${dateInfo(s).season}学期结束。在校学员累计 <b>${enrolledNow}</b> 人,资金 <b>¥${Math.round(s.cash)}</b>,口碑「${REP_NAME[repLevel(s.rep)]}」。</p>
    <p>年度评级:<b class="grade">${grade}</b>(${Math.round(total)}分)。倾向结局:<b>${end}</b>。${target ? '🏅 达成「区级示范夜校」(原型目标:学员≥40人且评级≥A)!' : '距离「区级示范夜校」(学员≥40人且评级≥A)还差一点。'}</p>
    <div class="twocol"><table>${dim}</table><table>${inc}</table></div>${over ? '<p>连续负债且学员不足20人,夜校关门歇业……</p>' : ''}` };
  s.ended = over; s.done_sem = true; s.phase = 'summary'; s.week = 13;
  s.history.push({ sem: s.sem, grade, total: Math.round(total), cash: Math.round(s.cash), enrolled: enrolledNow, end });
  s.queue.push({ id: 'summary' });
}
function nextSemester(s) {
  s.classes.forEach(c => { if (c.sem === undefined) c.sem = s.sem; });
  s.sem++; s.week = 0; s.phase = 'prep'; s.tot = {}; s.wk = {}; s.exScore = 0;
  const fl = s.flags; fl.poster = 0; fl.trialWeek = -1; fl.newsWeek = -1; fl.earlyBird = false; fl.done = { noiseFixed: fl.done.noiseFixed };
  s.students.forEach(st => { st.ever = false; st.earlyBird = st.renewNext ? st.earlyBird : false; if (!st.renewNext && st.state !== 'enrolled') { st.state = 'idle'; st.intent = null; } });
  let id = s.students.length; const add = 12 + Math.round(2 * repLevel(s.rep));
  for (let i = 0; i < add; i++) { const seg = pick(s, [0, 0, 0, 1, 2, 2, 3, 4]); const st = makeStudent(s, id++, seg); s.students.push(st); }
  Object.values(s.teachers).forEach(ts => { ts.mood = 70; });
  s.done_sem = false; note(s, `第${s.sem}学期筹备开始`);
}
function advanceWeek(s) {
  if (s.queue.length) return { ok: false, msg: '先处理待办事项' };
  if (s.phase === 'summary') return { ok: false, msg: '' };
  if (s.adv === 0) { s.wk = {}; s.adv = 1; s.lastWk = {}; }
  if (s.adv === 1) { recruitTick(s); startCheck(s); s.adv = 2; if (s.queue.length) return { ok: true, pause: true }; }
  if (s.adv === 2) { if (s.week >= 1) rollEvents(s); s.adv = 3; if (s.queue.length) return { ok: true, pause: true }; }
  if (s.adv === 3) {
    s.report = [];
    if (s.week >= 1) {
      if (s.owed > 0) { money(s, 'pay', -s.owed); s.owed = 0; }
      simulateWeek(s); money(s, 'fixed', -(WEEK_FIXED + (s.flags.power || 0)));
      if (s.tas.length) { money(s, 'ta', -80 * s.tas.length); s.tas.forEach(x => { const st = s.students[x.sid]; if (st) st.sat = Math.min(100, st.sat + 1); }); }
    }
    s.lastWk = s.wk; s.adv = 0; s.rep = Math.max(0, s.rep);
    if (s.cash < -15000) { s.ended = true; s.summary = { grade: 'D', total: 0, end: '关门歇业', over: true, html: '<p>资金耗尽,夜校关门歇业。</p>' }; s.queue.push({ id: 'summary' }); s.phase = 'summary'; return { ok: true }; }
    const w = s.week; s.week++;
    if (w === 12) { s.queue.push({ id: 'exhibit' }); s.week = 12; s.phase = 'exhibit'; return { ok: true }; }
    if (w >= 1 && s.cash < 0 && s.owed === 0 && (s.wk.pay || 0) < 0) s.queue.push({ id: 'cashShort' });
    s.phase = 'term';
  }
  return { ok: true };
}
function currentEvent(s) {
  const q = s.queue[0]; if (!q) return null; const ev = E[q.id]; const d = q.data || {};
  return { id: q.id, title: ev.title, text: ev.text(s, d), opts: ev.opts(s, d).map(o => o.t) };
}
function resolve(s, i) {
  const q = s.queue[0]; if (!q) return ''; const ev = E[q.id]; const d = q.data || {};
  const o = ev.opts(s, d)[i]; if (!o) return '';
  s.queue.shift(); const msg = o.fn(s, d) || '';
  if (msg) note(s, `${ev.title}:${msg}`);
  if (s.restart) return msg;
  if (!s.queue.length && s.adv > 0 && s.phase !== 'summary') advanceWeek(s);
  return msg;
}

/* ================= 其它操作 ================= */
function applyFund(s) {
  if (s.flags.fundUsed) return { ok: false, msg: '微基金已经申请过' };
  if (s.cash >= 5000) return { ok: false, msg: '资金还够,等低于 ¥5,000 再申请' };
  s.flags.fundUsed = true; s.flags.charity = 2; money(s, 'fund', 10000); return { ok: true, msg: '到账 ¥10,000,需承接2场公益活动' };
}
function holdCharity(s) {
  if (s.cash < 300) return { ok: false, msg: '资金不足' };
  money(s, 'event', -300); s.rep += 2; s.flags.charityDone++; if (s.flags.charity > 0) s.flags.charity--;
  return { ok: true, msg: '公益活动办完了,口碑 +2' };
}
function openEarlyBird(s) {
  if (s.week < 11) return { ok: false, msg: '最后两周才能开早鸟续报' };
  if (s.flags.earlyBird) return { ok: false, msg: '已经开启' };
  s.flags.earlyBird = true; return { ok: true, msg: '早鸟续报 9 折已开启,续报意向 +10%' };
}
function buildDance(s) { return buildRoom(s, 'dance'); }
function buildRoom(s, type) {
  const D = { dance: { id: 'C', name: 'C 舞蹈房', cap: 16, cost: 6000 }, bar: { id: 'D', name: 'D 咖啡吧台', cap: 10, cost: 5000 } }[type];
  if (s.rooms.some(r => r.type === type)) return { ok: false, msg: '已经有了' };
  if (s.cash < D.cost) return { ok: false, msg: `需要 ¥${D.cost}` };
  money(s, 'build', -D.cost); s.rooms.push({ id: D.id, name: D.name, cap: D.cap, type }); return { ok: true, msg: `${D.name}改造完成` };
}
/* 调课:招生中免费;已开班一次,每位学员满意度 -6 */
function moveClass(s, cid, slot, room) {
  const c = s.classes.find(x => x.id === cid);
  if (!c || !['recruit', 'running', 'pending'].includes(c.status)) return { ok: false, msg: '这个班不能调课' };
  const running = c.status === 'running';
  if (running && c.moved) return { ok: false, msg: '开班后只能调一次课' };
  if (c.slot === slot && c.room === room) return { ok: false, msg: '时段和教室没有变化' };
  const p = { courseId: c.courseId, teacherId: c.teacherId, room, slot, start: running ? Math.max(1, s.week) : c.start, end: clsEnd(c), price: c.price, cap: c.cap, ignoreId: c.id };
  const chk = checkClass(s, p);
  if (chk.lv === 'red') return { ok: false, msg: chk.issues.find(i => i.lv === 'red').text };
  if (running) { if (s.cash < 100) return { ok: false, msg: '通知学员需要 ¥100' }; money(s, 'event', -100); c.moved = true; c.students.forEach(i => { const st = s.students[i]; st.sat = Math.max(0, st.sat - 6); if (CONV[st.seg][slot] < 55 && chance(s, 0.3)) st.lowWeeks = Math.max(st.lowWeeks, 1); }); }
  c.slot = slot; c.room = room; note(s, `「${COURSES[c.courseId].name}」调到${slotName(slot)}`);
  return { ok: true, msg: running ? `已调课,学员满意度 -6(花费¥100)` : '已调课,招生期免费' };
}
/* 自动排课推荐:枚举 课程×教室×时段,按预期利润排序 */
function recommend(s, limit) {
  const out = []; const start = Math.max(1, s.week);
  COURSE_IDS.forEach(cid => {
    const c = COURSES[cid];
    TEACHER_IDS.filter(tid => TEACHERS[tid].skills.includes(cid) && s.teachers[tid].hired && !s.teachers[tid].left).forEach(tid => {
      s.rooms.forEach(r => SLOTS.forEach(sl => {
        const p = { courseId: cid, teacherId: tid, room: r.id, slot: sl.id, start, price: c.tuition, cap: Math.min(c.cap, r.cap) };
        if (start + c.weeks - 1 > 12) return;
        const chk = checkClass(s, p); if (chk.lv === 'red' || !chk.est) return;
        const e = chk.est; const mid = (e.lo + e.hi) / 2; if (e.hi < c.min) return;
        const ts = s.teachers[tid]; const cost = ts.mode === 'share' ? 0 : teacherRate(s, tid) * c.weeks;
        const rev = mid * (c.tuition + c.material * 0.2) * (ts.mode === 'share' ? 1 - ts.share : 1);
        const same = live(s).filter(o => o.courseId === cid).length; // 同课程已排得越多,越不推荐(分散风险)
        const score = (rev - cost - chk.issues.filter(i => i.lv === 'yellow').length * 150) * Math.pow(0.55, same);
        out.push({ p, est: e, lv: chk.lv, score: Math.round(score), issues: chk.issues });
      }));
    });
  });
  out.sort((a, b) => b.score - a.score);
  const per = {}; const res = [];
  for (const o of out) { per[o.p.courseId] = (per[o.p.courseId] || 0) + 1; if (per[o.p.courseId] > 1) continue; res.push(o); if (res.length >= (limit || 5)) break; }
  return res.filter(o => o.score > 0);
}
/* 助教培养线:满意度≥80 的在读学员,¥300 培养;让老师可带 6 节课、教学力 +3,每周补贴 ¥80 */
function taCandidates(s, tid) {
  return s.classes.filter(c => c.teacherId === tid && c.status === 'running').flatMap(c => c.students.map(i => s.students[i])).filter(st => st.sat >= 80 && !(s.tas || []).some(x => x.sid === st.id));
}
function recruitTA(s, sid, tid) {
  if (hasTA(s, tid)) return { ok: false, msg: '这位老师已有助教' };
  if (s.tas.length >= 2) return { ok: false, msg: '最多同时 2 名助教' };
  if (s.cash < 300) return { ok: false, msg: '培养需要 ¥300' };
  const st = s.students[sid]; if (!st || st.sat < 80) return { ok: false, msg: '助教需满意度≥80' };
  money(s, 'event', -300); s.tas.push({ sid, tid, sem: s.sem }); st.sat = Math.min(100, st.sat + 8); s.teachers[tid].relation += 5;
  note(s, `${st.name}成为${TEACHERS[tid].name}的助教`); return { ok: true, msg: `${st.name}当上助教:${TEACHERS[tid].name}可带6节课,教学力+3` };
}
function dismissTA(s, tid) { s.tas = s.tas.filter(x => x.tid !== tid); return { ok: true, msg: '助教已卸任' }; }
function cancelPlayerClass(s, cid) {
  const c = s.classes.find(x => x.id === cid); if (!c || !['recruit', 'running', 'pending'].includes(c.status)) return { ok: false, msg: '无法取消' };
  cancelClass(s, c, c.status !== 'recruit' || c.students.length > 0); return { ok: true, msg: '已取消并退费' };
}
function todos(s) {
  const t = [];
  if (s.queue.length) t.push('⚠ 有事件等你决定');
  const hired = TEACHER_IDS.filter(id => s.teachers[id].hired && !s.teachers[id].left);
  if (!hired.length) t.push('先去「教师」页聘请老师');
  if (!live(s).length && s.phase !== 'summary') t.push('去「课表」排一门课');
  s.classes.filter(c => c.status === 'recruit').forEach(c => { const co = COURSES[c.courseId]; t.push(`「${co.name}」招生中 ${c.students.length}/${co.min}(最低)`); });
  if (s.week <= 2 && live(s).length) t.push('体验课在前两周可办');
  if (s.week >= 11 && s.week <= 12) t.push('可开早鸟续报');
  if (s.week === 12) t.push('本周办成果展');
  if (s.cash < 5000 && !s.flags.fundUsed) t.push('资金紧张:可申请社区微基金');
  s.students.filter(x => x.state === 'enrolled' && x.sat < 50).slice(0, 3).forEach(x => t.push(`${x.name}满意度偏低(${Math.round(x.sat)})`));
  return t;
}
function stats(s) {
  const st = s.students; return { enrolled: st.filter(x => x.state === 'enrolled').length, aware: st.filter(x => x.state === 'aware' || x.state === 'intent').length, total: st.length };
}
function serialize(s) { return JSON.stringify(s); }
function migrate(s) {
  if (s.v === 1) { // v1 -> v2:新老师/新课程/助教/电费;给旧学员补发新课程兴趣(用存档自己的 rng,保证可复现)
    TEACHER_IDS.forEach(id => { if (!s.teachers[id]) s.teachers[id] = { hired: false, mode: 'fixed', share: 0.35, relation: 60, mood: 70, rateMult: 1, left: false }; });
    s.tas = s.tas || []; s.flags.power = s.flags.power || 0;
    s.students.forEach(st => { if (!st.interests.some(i => !['cal', 'bdj', 'gui', 'jazz', 'photo'].includes(i)) && chance(s, 0.4)) { const o = pick(s, SEGS[st.seg].pref2); if (!st.interests.includes(o)) st.interests.push(o); } });
    s.v = 2;
  }
  return s;
}
function deserialize(txt) { const s = JSON.parse(txt); if (!s || (s.v !== 1 && s.v !== 2)) throw new Error('bad save'); return migrate(s); }

const G = { SLOTS, WEEKDAY, SEGS, CONV, COURSES, COURSE_IDS, TEACHERS, TEACHER_IDS, THEMES, CIRCLES, VENUES, LABEL, REP_NAME, SAVE_KEY, WEEK_FIXED,
  newGame, hire, teacherRate, checkClass, estimateFill, openClass, cancelPlayerClass, buyPoster, sendNewsletter, runTrial, advanceWeek, currentEvent, resolve,
  applyFund, holdCharity, openEarlyBird, buildDance, buildRoom, moveClass, recommend, taCandidates, recruitTA, dismissTA, todos, stats, serialize, deserialize, repLevel, dateInfo, live, clsEnd, slotName };
if (typeof module !== 'undefined' && module.exports) module.exports = G; else root.G = G;
})(typeof window !== 'undefined' ? window : globalThis);
