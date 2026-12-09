/*!
 * coursecheck.js — 교육과정 설계 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 교육의 설계는 목표 → 활동 → 평가가 같은 것을 가리킬 때 배운 사람이 남는다. 목표가
 *    “이해한다”로 끝나면 무엇을 할 수 있게 되었는지 셀 수 없고, 활동이 강의뿐이면 목표를
 *    연습할 자리가 없으며, 평가가 만족도 설문뿐이면 성취를 확인하지 않은 것이다.
 *  · 「공공기록물 관리에 관한 법률」 제30조는 기록물관리 전문요원의 양성과 기록관리 교육·
 *    훈련을 국가기록원의 업무로 두고, 같은 법 시행령은 기록물관리기관의 장이 소속 직원에게
 *    기록관리 교육을 실시하도록 한다. 이 도구는 그 교육을 기획·운영하는 자리에서 쓰는
 *    설계 점검표이지, 교육의 성과를 평가하는 도구가 아니다.
 *  · 학습목표의 측정 가능성은 교육공학의 수행 중심 목표 진술(관찰 가능한 동사) 관행을
 *    따르고, 실무 교육의 실습 비율은 기관마다 다르므로 표본의 기본값(입문 10%·실무 30%·
 *    심화 30%)을 두고 행마다 기관 기준을 적어 덮어쓸 수 있게 했다.
 *
 * 이 도구는 대장에 적힌 글자만 센다. 그 교육이 실제로 좋았는지, 수료자가 현업에서 달라졌는지는
 * 판단하지 않는다. 낮은 점수는 “설계를 다시 보라”는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

/* 실습 비율 기준(%) — 수준별 기본값. 행마다 기관 기준을 적으면 그 값을 쓴다. */
export const PRACTICE_NEED = { intro: 10, practical: 30, advanced: 30 };
/* 환류 기록이 이 기간을 넘으면 “오래된 기록”으로 본다 */
export const MAX_FEEDBACK_DAYS = 365;

export const AXES = [
  { key: "identify", ko: "식별·대상", en: "Identity & audience", max: 10 },
  { key: "objectives", ko: "학습목표", en: "Objectives", max: 18 },
  { key: "time", ko: "시간·실습", en: "Time & practice", max: 14 },
  { key: "activity", ko: "활동·방법", en: "Activities", max: 12 },
  { key: "assessment", ko: "평가·수료", en: "Assessment & pass", max: 16 },
  { key: "material", ko: "교재·자료", en: "Materials", max: 10 },
  { key: "staff", ko: "강사·운영", en: "Instructor & running", max: 10 },
  { key: "feedback", ko: "환류·기록", en: "Feedback & record", max: 10 },
];

/* 관찰 가능한 동사 — 목표 문장에 이 가운데 하나가 있으면 “무엇을 할 수 있는지”가 적힌 것으로 본다. */
export const ACTIONS = [
  "설명", "구분", "작성", "적용", "판정", "계산", "식별", "평가", "설계", "점검", "분석",
  "대조", "분류", "검토", "도출", "수립", "진단", "비교", "보고", "선택", "고치", "목록화",
  "찾", "만들", "실습", "정렬", "산출", "검증", "구성", "수행",
  "explain", "identify", "classify", "write", "draft", "apply", "assess", "judge", "calculate",
  "design", "check", "audit", "analy", "compare", "produce", "build", "evaluate", "examine",
  "list", "select", "revise", "report", "sort", "search", "describe", "verify", "draft",
];

/* 모호한 동사 — 이것만 있으면 성취를 셀 수 없는 목표로 본다. */
const VAGUE = [
  "이해", "안다", "알게", "인식", "느낀", "생각", "배운", "관심", "중요성", "친숙", "개괄",
  "understand", "know", "appreciate", "aware", "learn", "feel", "recognise", "recognize",
];

/* 활동 종류 */
const ACTIVE_KINDS = ["실습", "토의", "토론", "발표", "사례", "조별", "워크숍", "시연", "견학", "멘토링",
  "practice", "discussion", "workshop", "case", "presentation", "exercise", "group", "visit"];
const LECTURE_ONLY = /^(강의|설명|특강|lecture|talk)$/i;

/* 평가 종류 — 만족도·설문만 있으면 성취 평가가 아니다 */
const ASSESS_KINDS = ["퀴즈", "과제", "시험", "발표", "서술", "구술", "포트폴리오", "실습평가", "관찰",
  "평가표", "체크리스트", "quiz", "assignment", "exam", "test", "presentation", "portfolio",
  "rubric", "checklist", "observation"];
const SURVEY_ONLY = /만족도|설문|survey|satisfaction|feedback\s*form/i;

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

const COLS = {
  id: ["과정ID", "과정번호", "교과목ID", "관리번호", "번호", "id", "course id", "code"],
  title: ["과정명", "교육과정명", "교과목명", "교육명", "프로그램명", "course", "title", "programme", "program"],
  audience: ["대상", "교육대상", "수강대상", "대상자", "audience", "target", "participants"],
  level: ["수준", "과정수준", "난이도", "단계", "level", "difficulty", "tier"],
  objectives: ["학습목표", "교육목표", "목표", "성취기준", "objectives", "learning objectives", "goals"],
  hours: ["총시간", "교육시간", "총 교육시간", "시간", "차시", "hours", "total hours", "duration"],
  practice: ["실습시간", "실습", "실습 차시", "practice", "practice hours", "hands-on hours"],
  activities: ["활동", "교수법", "수업방법", "활동·방법", "activities", "methods", "delivery"],
  assessment: ["평가", "평가방법", "성취평가", "assessment", "evaluation"],
  passrule: ["수료기준", "이수기준", "수료", "pass rule", "completion", "criteria"],
  material: ["교재", "교재·자료", "자료", "학습자료", "material", "materials", "handout"],
  instructor: ["강사", "교수자", "강사명", "instructor", "lecturer", "trainer"],
  qual: ["강사경력", "강사자격", "전문성", "경력", "qualification", "instructor background", "expertise"],
  operator: ["담당자", "운영담당", "기획자", "담당", "operator", "owner", "coordinator"],
  survey: ["만족도조사", "만족도", "설문", "survey", "satisfaction survey", "reaction survey"],
  followup: ["현업적용조사", "사후조사", "현업적용", "추수지도", "follow-up", "followup", "follow-up survey", "followup survey", "transfer survey"],
  feedback: ["환류일", "환류", "개선반영일", "feedback date", "review date", "revised on"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.title === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      title: pick("title"),
      audienceRaw: pick("audience"),
      levelRaw: pick("level"),
      objectivesRaw: pick("objectives"),
      hoursRaw: pick("hours"),
      practiceRaw: pick("practice"),
      activitiesRaw: pick("activities"),
      assessmentRaw: pick("assessment"),
      passruleRaw: pick("passrule"),
      materialRaw: pick("material"),
      instructorRaw: pick("instructor"),
      qualRaw: pick("qual"),
      operatorRaw: pick("operator"),
      surveyRaw: pick("survey"),
      followupRaw: pick("followup"),
      feedbackRaw: pick("feedback"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return Number.isFinite(v) ? v : null;
}

export function levelKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/심화|고급|advanced|expert/.test(s)) return "advanced";
  if (/실무|중급|practical|intermediate|working/.test(s)) return "practical";
  if (/입문|기초|초급|intro|basic|foundation|beginner/.test(s)) return "intro";
  return null;
}

export const LEVELS = [
  { key: "intro", ko: "입문", en: "Introductory" },
  { key: "practical", ko: "실무", en: "Practical" },
  { key: "advanced", ko: "심화", en: "Advanced" },
];

/* 목표·활동·평가를 낱개로 나눈다 — ①②, 1), ;, ·, 줄바꿈을 모두 구분자로 본다. */
export function splitItems(raw) {
  return String(raw || "")
    .replace(/\r\n?/g, "\n")
    .split(/[\n;；①-⑳]|(?:\s[·•]\s)|(?:\s\/\s)|(?:\s\d\)\s)/)
    .map((x) => x.replace(/^[\s①-⑳\d]{0,3}[.)]?\s*/, "").trim())
    .filter((x) => x && !NONE.test(low(x)));
}

export function measurable(text) {
  const s = low(text);
  if (!s) return false;
  if (ACTIONS.some((v) => s.includes(v))) return true;
  return false;
}

export function vagueOnly(text) {
  const s = low(text);
  if (!s) return false;
  if (measurable(text)) return false;
  return VAGUE.some((v) => s.includes(v));
}

export function activityKinds(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return [];
  const items = splitItems(raw);
  const kinds = [];
  for (const it of items) {
    const t = low(it);
    if (LECTURE_ONLY.test(t)) { kinds.push("lecture"); continue; }
    if (ACTIVE_KINDS.some((k) => t.includes(k))) { kinds.push("active"); continue; }
    kinds.push("other");
  }
  return kinds;
}

export function isSurveyOnly(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return false;
  if (ASSESS_KINDS.some((k) => s.includes(k))) return false;
  return SURVEY_ONLY.test(s);
}

export function assessmentKinds(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return [];
  return splitItems(raw).map((it) => {
    const t = low(it);
    if (ASSESS_KINDS.some((k) => t.includes(k))) return "achievement";
    if (SURVEY_ONLY.test(t)) return "survey";
    return "other";
  });
}

export function hasNumber(raw) {
  return /\d/.test(norm(raw));
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function parseAsOf(v) {
  if (v instanceof Date) return v;
  const d = parseDate(v);
  return d || parseDate(RULE_DATE);
}

const DAY = 86400000;
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classify(row, asOf) {
  const now = asOf || parseAsOf();
  const level = levelKind(row.levelRaw);
  const objectives = splitItems(row.objectivesRaw);
  const actions = objectives.filter((o) => measurable(o));
  const vague = objectives.filter((o) => vagueOnly(o));
  const hours = parseNumber(row.hoursRaw);
  const practice = parseNumber(row.practiceRaw);
  const need = level ? PRACTICE_NEED[level] : null;
  const ratio = hours !== null && hours > 0 && practice !== null ? practice / hours : null;
  const kinds = activityKinds(row.activitiesRaw);
  const activeCount = kinds.filter((k) => k === "active").length;
  const assessments = assessmentKinds(row.assessmentRaw);
  const achieved = assessments.filter((k) => k === "achievement").length;
  const feedback = parseDate(row.feedbackRaw);
  const surveyOk = hasText(row.surveyRaw) && !/^(없|미실시|no|none)$/i.test(low(row.surveyRaw));

  return {
    level, objectives, actions, vague, hours, practice, need, ratio,
    kinds, activeCount, assessments, achieved, feedback, surveyOk,
    objectivesMissing: objectives.length === 0,
    objectiveSingle: objectives.length === 1,
    objectiveVague: objectives.length > 0 && vague.length > 0,
    objectiveNoneMeasurable: objectives.length > 0 && actions.length === 0,
    hoursMissing: hours === null || hours <= 0,
    practiceMissing: practice === null,
    practiceLow: ratio !== null && need !== null && ratio * 100 < need * 0.7,
    practiceThin: ratio !== null && need !== null && ratio * 100 >= need * 0.7 && ratio * 100 < need,
    practiceOver: hours !== null && practice !== null && practice > hours,
    activityMissing: kinds.length === 0,
    activityThin: kinds.length > 0 && activeCount === 0,
    activityUnder: kinds.length > 0 && objectives.length > 0 && kinds.length < objectives.length,
    assessmentMissing: assessments.length === 0,
    assessmentSurveyOnly: isSurveyOnly(row.assessmentRaw),
    assessmentThin: assessments.length > 0 && objectives.length > 0 && achieved < Math.min(2, objectives.length),
    passruleMissing: !hasText(row.passruleRaw),
    passruleVague: hasText(row.passruleRaw) && !hasNumber(row.passruleRaw),
    materialMissing: !hasText(row.materialRaw),
    instructorMissing: !hasText(row.instructorRaw),
    qualMissing: !hasText(row.qualRaw),
    operatorMissing: !hasText(row.operatorRaw),
    surveyMissing: !surveyOk,
    followupMissing: !hasText(row.followupRaw),
    feedbackMissing: feedback === null,
    feedbackStale: feedback !== null && daysBetween(feedback, now) > MAX_FEEDBACK_DAYS,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const asOf = parseAsOf(opts.asOf);
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r, asOf);

    /* 1 — 식별·대상 */
    applicable.identify++;
    if (!r.id) { flag("identify", r.i); add("id_missing", "low", r.i); }
    if (!hasText(r.title)) { flag("identify", r.i); add("title_missing", "low", r.i); }
    if (!hasText(r.audienceRaw)) { flag("identify", r.i); add("audience_missing", "med", r.i); }
    if (!c.level) { flag("identify", r.i); add("level_missing", "med", r.i); }

    /* 2 — 학습목표 */
    applicable.objectives++;
    if (c.objectivesMissing) { flag("objectives", r.i); add("objectives_missing", "high", r.i); }
    else {
      if (c.objectiveSingle) { flag("objectives", r.i); add("objective_single", "med", r.i); }
      if (c.objectiveNoneMeasurable) { flag("objectives", r.i); add("objective_vague", "high", r.i, { sample: c.objectives[0] }); }
      else if (c.objectiveVague) { flag("objectives", r.i); add("objective_mixed", "med", r.i, { n: c.vague.length }); }
    }

    /* 3 — 시간·실습 (실습 기준은 수준이 있어야 묻는다) */
    applicable.time++;
    if (c.hoursMissing) { flag("time", r.i); add("hours_missing", "high", r.i); }
    if (c.practiceOver) { flag("time", r.i); add("time_mismatch", "high", r.i); }
    if (c.level) {
      if (c.practiceMissing) { flag("time", r.i); add("practice_missing", "med", r.i); }
      else if (c.practiceLow) { flag("time", r.i); add("practice_low", "high", r.i, { worst: c.ratio * 100, sample: String(c.need) }); }
      else if (c.practiceThin) { flag("time", r.i); add("practice_thin", "med", r.i, { worst: c.ratio * 100, sample: String(c.need) }); }
    }

    /* 4 — 활동·방법 */
    applicable.activity++;
    if (c.activityMissing) { flag("activity", r.i); add("activity_missing", "high", r.i); }
    else {
      if (c.activityThin) { flag("activity", r.i); add("activity_lecture_only", "med", r.i); }
      if (c.activityUnder) { flag("activity", r.i); add("activity_under", "med", r.i, { n: c.kinds.length }); }
    }

    /* 5 — 평가·수료 */
    applicable.assessment++;
    if (c.assessmentMissing) { flag("assessment", r.i); add("assessment_missing", "high", r.i); }
    else {
      if (c.assessmentSurveyOnly) { flag("assessment", r.i); add("assessment_survey", "high", r.i); }
      if (c.assessmentThin) { flag("assessment", r.i); add("assessment_thin", "med", r.i, { n: c.achieved }); }
    }
    if (c.passruleMissing) { flag("assessment", r.i); add("passrule_missing", "high", r.i); }
    else if (c.passruleVague) { flag("assessment", r.i); add("passrule_vague", "med", r.i, { sample: r.passruleRaw }); }

    /* 6 — 교재·자료 */
    applicable.material++;
    if (c.materialMissing) { flag("material", r.i); add("material_missing", "med", r.i); }

    /* 7 — 강사·운영 */
    applicable.staff++;
    if (c.instructorMissing) { flag("staff", r.i); add("instructor_missing", "high", r.i); }
    if (c.qualMissing) { flag("staff", r.i); add("qual_missing", "med", r.i); }
    if (c.operatorMissing) { flag("staff", r.i); add("operator_missing", "low", r.i); }

    /* 8 — 환류·기록 */
    applicable.feedback++;
    if (c.surveyMissing) { flag("feedback", r.i); add("survey_missing", "med", r.i); }
    if (c.followupMissing) { flag("feedback", r.i); add("followup_missing", "med", r.i); }
    if (c.feedbackMissing) { flag("feedback", r.i); add("feedback_missing", "med", r.i); }
    else if (c.feedbackStale) {
      flag("feedback", r.i);
      add("feedback_stale", "med", r.i, { days: daysBetween(c.feedback, asOf) });
    }
  }

  /* 같은 과정명이 같은 대상에 두 줄 — 상·하반기 두 번인지, 한 줄을 두 번 적었는지 */
  const byCourse = new Map();
  for (const r of rows) {
    if (!hasText(r.title)) continue;
    const key = `${low(r.title)}|${low(r.audienceRaw)}`;
    if (!byCourse.has(key)) byCourse.set(key, []);
    byCourse.get(key).push(r.i);
  }
  for (const [, list] of byCourse) {
    if (list.length > 1) for (const i of list) { flag("identify", i); add("dup_course", "low", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r, asOf);
    let lost = 0;
    if (!r.id) lost += 2;
    if (!hasText(r.title)) lost += 2;
    if (!hasText(r.audienceRaw)) lost += 3;
    if (!c.level) lost += 3;
    if (c.objectivesMissing) lost += 16;
    else {
      if (c.objectiveSingle) lost += 4;
      if (c.objectiveNoneMeasurable) lost += 12;
      else if (c.objectiveVague) lost += 5;
    }
    if (c.hoursMissing) lost += 8;
    if (c.practiceOver) lost += 6;
    if (c.level) {
      if (c.practiceMissing) lost += 5;
      else if (c.practiceLow) lost += 8;
      else if (c.practiceThin) lost += 4;
    }
    if (c.activityMissing) lost += 9;
    else {
      if (c.activityThin) lost += 4;
      if (c.activityUnder) lost += 3;
    }
    if (c.assessmentMissing) lost += 10;
    else {
      if (c.assessmentSurveyOnly) lost += 9;
      if (c.assessmentThin) lost += 4;
    }
    if (c.passruleMissing) lost += 8;
    else if (c.passruleVague) lost += 4;
    if (c.materialMissing) lost += 7;
    if (c.instructorMissing) lost += 6;
    if (c.qualMissing) lost += 3;
    if (c.operatorMissing) lost += 1;
    if (c.surveyMissing) lost += 3;
    if (c.followupMissing) lost += 4;
    if (c.feedbackMissing) lost += 3;
    else if (c.feedbackStale) lost += 2;

    rowScore.push({
      i: r.i,
      title: r.title ? `${r.title}${r.audienceRaw ? ` · ${r.audienceRaw}` : ""}` : (r.id || `#${r.i}`),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      goal: c.objectivesMissing || c.objectiveNoneMeasurable || c.objectiveVague || c.objectiveSingle,
      time: c.hoursMissing || c.practiceLow || c.practiceThin || c.practiceOver || c.practiceMissing,
      class: c.activityMissing || c.activityThin || c.activityUnder || c.assessmentMissing || c.assessmentSurveyOnly || c.assessmentThin || c.passruleMissing || c.passruleVague,
      follow: c.materialMissing || c.instructorMissing || c.qualMissing || c.surveyMissing || c.followupMissing || c.feedbackMissing || c.feedbackStale,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map((r) => classify(r, asOf));
  const stats = {
    rows: rows.length,
    objectiveVague: classes.filter((c) => c.objectiveNoneMeasurable || c.objectiveVague).length,
    practiceLow: classes.filter((c) => c.practiceLow).length,
    surveyOnly: classes.filter((c) => c.assessmentSurveyOnly).length,
    noPassrule: classes.filter((c) => c.passruleMissing).length,
    noFollowup: classes.filter((c) => c.followupMissing).length,
    noInstructor: classes.filter((c) => c.instructorMissing).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, asOf: asOf.toISOString().slice(0, 10), ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const c = classify(row, opts.asOf ? parseAsOf(opts.asOf) : parseAsOf());
  if (c.objectivesMissing || c.objectiveNoneMeasurable) return "goal";
  if (c.hoursMissing || c.practiceOver) return "time";
  if (c.assessmentSurveyOnly || c.assessmentMissing || c.passruleMissing) return "assessment";
  if (c.activityMissing || c.activityThin) return "activity";
  if (c.materialMissing || c.instructorMissing) return "material";
  if (!c.level || c.practiceLow) return "design";
  if (c.surveyMissing || c.followupMissing || c.feedbackMissing) return "feedback";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Course ID", "Course", "Audience", "Level", "Objectives", "Total hours", "Practice hours", "Activities", "Assessment", "Pass rule", "Materials", "Instructor", "Instructor background", "Coordinator", "Satisfaction survey", "Follow-up survey", "Feedback date", "Note", "Verdict", "Row score"]
    : ["행", "과정ID", "과정명", "대상", "수준", "학습목표", "총시간", "실습시간", "활동", "평가", "수료기준", "교재", "강사", "강사경력", "담당자", "만족도조사", "현업적용조사", "환류일", "비고", "판정", "행 점수"];
  const vmap = en
    ? { goal: "objective unmeasurable", time: "time or practice", assessment: "no achievement assessment", activity: "activities thin", material: "material or instructor", design: "design gap", feedback: "feedback missing", clear: "clear" }
    : { goal: "목표 진술", time: "시간·실습", assessment: "성취 평가 없음", activity: "활동 부족", material: "교재·강사", design: "설계 흠", feedback: "환류 없음", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.title, row.audienceRaw, row.levelRaw, row.objectivesRaw, row.hoursRaw, row.practiceRaw,
      row.activitiesRaw, row.assessmentRaw, row.passruleRaw, row.materialRaw, row.instructorRaw, row.qualRaw,
      row.operatorRaw, row.surveyRaw, row.followupRaw, row.feedbackRaw, row.noteRaw,
      vmap[rowVerdict(row, { asOf: r.asOf })] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
