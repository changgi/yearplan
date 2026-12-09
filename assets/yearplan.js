/*!
 * yearplan.js — 연간 기록관리 업무계획의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·DUTIES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」은 기록물관리를 생산·분류·정리·이관·수집·평가·폐기·보존·
 *    공개·활용과 그에 부수되는 모든 업무로 정의하고(제3조제3호), 기관이 해마다 해야 할 일을
 *    조문에 나눠 둔다 — 분류·보존기간 관리(제19조①), 이관(제19조②③④), 생산현황 통보
 *    (제19조⑦), 관리상태 점검과 시정조치(제19조⑧⑨), 중요 기록물 이중보존(제21조),
 *    평가와 폐기(제27조)·기록물평가심의회(제27조의2), 시설·장비(제28조), 비밀기록물(제33조),
 *    공개여부 재분류와 30년 공개 원칙(제35조), 기록물공개심의회(제38조).
 *  · 조문이 시기를 "매년"·"대통령령으로 정하는 기간"으로 두는 자리가 많아, 이 도구는 기관의
 *    실제 기한을 단정하지 않고 「권장 시기」와 「법정 기한이 있는 업무」를 나눠 표시한다.
 *    기한이 조문·시행령에 분명한 업무(생산현황 통보)만 기한 초과를 지적한다.
 *  · 계획은 업무의 목록이 아니라 사람·시기·산출물·점검이 붙어야 집행된다. 그래서 여덟 신호는
 *    무엇을 빠뜨렸는가(포괄)뿐 아니라 언제·누가·무엇을 남기고·어떻게 확인하는가를 함께 본다.
 *
 * 이 도구는 계획서에 적힌 글자만 센다. 그 계획이 실제로 집행되었는지, 기록물이 안전한지는
 * 판단하지 않는다. 낮은 점수는 "이 계획으로 한 해를 보내도 되는지 다시 보라"는 뜻이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "coverage", ko: "포괄", en: "Coverage", max: 20 },
  { key: "timing", ko: "시기", en: "Timing", max: 14 },
  { key: "basis", ko: "근거", en: "Legal basis", max: 12 },
  { key: "owner", ko: "담당", en: "Owner", max: 12 },
  { key: "output", ko: "산출물", en: "Output", max: 12 },
  { key: "resource", ko: "예산·자원", en: "Budget & resources", max: 8 },
  { key: "review", ko: "점검·환류", en: "Review & feedback", max: 12 },
  { key: "risk", ko: "위험·대응", en: "Risk & response", max: 10 },
];

/* 한 해에 하는 기록관리 업무의 표준 목록.
 * required — 법령이 기관에 직접 두는 업무(빠지면 높음).
 * due — 조문·시행령에 기한이 분명한 업무만 적는다. 없으면 권장 시기만 본다.
 * window — 이 도구가 쓰는 권장 시기(월). 기관 일정에 따라 옮겨도 되고, 기한 초과로 보지 않는다.
 * needsBudget — 예산·자원이 있어야 하는 업무.
 * highRisk — 어긋나면 기록이 사라지거나 새는 업무(위험·대응을 묻는다). */
export const DUTIES = [
  { id: "baseline", ko: "기록관리기준표 정비·고시", en: "Records management baseline revision", cat: "생산·분류", basis: "법 제19조①", window: [11, 12], out: "기록관리기준표", required: true, keys: ["기록관리기준표", "기준표", "단위과제", "records management baseline", "retention schedule", "business unit task"] },
  { id: "production", ko: "기록물 생산현황 통보", en: "Annual production status report", cat: "생산·분류", basis: "법 제19조⑦", window: [4, 5], due: [5, 31], out: "생산현황 통보서", required: true, keys: ["생산현황", "생산 현황", "생산현황 통보", "production status"] },
  { id: "minutes", ko: "회의록·시청각기록물 생산 점검", en: "Minutes and audiovisual records check", cat: "생산·분류", basis: "법 제17조", window: [6, 7], out: "회의록 대장", required: true, keys: ["회의록", "시청각", "회의 기록", "minutes", "audiovisual"] },
  { id: "informal", ko: "공식문서 외 중요기록물 등록", en: "Registration of non-formal records", cat: "생산·분류", basis: "시행령 제21조", window: [3, 4], out: "등록대장", required: false, keys: ["중요기록물", "공식문서 외", "웹 기록", "메신저", "업무 대화", "non-formal records", "informal records", "web records", "messenger"] },
  { id: "transfer", ko: "전년도 기록물 이관", en: "Transfer of last year's records", cat: "이관·인수", basis: "법 제19조②", window: [2, 3], out: "이관목록", required: true, needsBudget: true, highRisk: true, keys: ["전년도 이관", "처리과 이관", "기록관 이관", "전년도 기록물", "last year's records", "transfer from units", "annual transfer"] },
  { id: "permanent", ko: "영구보존 기록물 이관", en: "Transfer of permanent records", cat: "이관·인수", basis: "법 제19조③", window: [3, 4], out: "이관목록", required: true, needsBudget: true, highRisk: true, keys: ["영구보존", "영구 기록물", "영구기록물 이관", "permanent records", "archival transfer"] },
  { id: "electronic", ko: "전자기록물 이관·검수", en: "Electronic records transfer and inspection", cat: "이관·인수", basis: "법 제19조④", window: [3, 4], out: "이관검수 결과", required: true, needsBudget: true, highRisk: true, keys: ["전자기록물", "전자 기록물", "전자 이관", "electronic records", "digital transfer"] },
  { id: "prep", ko: "이관 전 정리·목록 대조", en: "Arrangement and list reconciliation before transfer", cat: "이관·인수", basis: "법 제19조②", window: [1, 2], out: "대조 결과", required: false, keys: ["이관 전 정리", "목록 대조", "정리·목록", "arrangement", "list reconciliation"] },
  { id: "appraisal", ko: "보존기간 경과 기록물 평가계획", en: "Appraisal plan for expired retention", cat: "평가·폐기", basis: "법 제27조", window: [3, 4], out: "평가계획", required: true, needsBudget: true, keys: ["평가계획", "평가 계획", "보존기간 경과", "보존기간 만료", "appraisal plan", "expired retention"] },
  { id: "committee", ko: "기록물평가심의회 운영", en: "Records appraisal committee", cat: "평가·폐기", basis: "법 제27조의2", window: [5, 6], out: "심의록", required: true, keys: ["평가심의회", "평가 심의회", "심의회", "appraisal committee"] },
  { id: "destruction", ko: "폐기 집행·폐기등록부", en: "Destruction execution and register", cat: "평가·폐기", basis: "법 제27조", window: [6, 7], out: "폐기등록부", required: true, needsBudget: true, highRisk: true, keys: ["폐기 집행", "폐기집행", "폐기등록부", "폐기", "destruction", "disposal register"] },
  { id: "open_before", ko: "이관 전 공개여부 재분류", en: "Access classification before transfer", cat: "공개·비밀", basis: "법 제35조①", window: [2, 3], out: "재분류 목록", required: true, keys: ["이관 전 공개", "공개여부 재분류", "공개 재분류", "access classification before transfer", "reclassify access"] },
  { id: "open_five", ko: "비공개 기록물 5년 주기 재분류", en: "Five-year review of closed records", cat: "공개·비밀", basis: "법 제35조②", window: [9, 10], out: "재분류 목록", required: true, keys: ["5년", "오년", "주기 재분류", "비공개 재분류", "five-year review", "5-year review", "closed records review"] },
  { id: "open_thirty", ko: "30년 경과 비공개 기록물 공개 심사", en: "Thirty-year release review", cat: "공개·비밀", basis: "법 제35조③", window: [9, 10], out: "공개 심사 결과", required: true, keys: ["30년", "삼십년", "공개 심사", "공개심사", "thirty-year", "30-year", "release review"] },
  { id: "secret", ko: "비밀기록물 보호기간·보존기간 점검", en: "Classified records period check", cat: "공개·비밀", basis: "법 제33조", window: [8, 9], out: "점검 결과", required: true, highRisk: true, keys: ["비밀기록", "비밀 기록", "보호기간", "classified records", "protection period"] },
  { id: "environment", ko: "서고 온·습도·조도 점검", en: "Stack environment check", cat: "보존·시설", basis: "법 제28조", window: [1, 12], out: "점검일지", required: true, highRisk: true, keys: ["온·습도", "온습도", "조도", "서고 환경", "서고 점검", "temperature", "humidity", "stack environment"] },
  { id: "inventory", ko: "보존기록물 정수점검", en: "Annual holdings check", cat: "보존·시설", basis: "법 제19조①", window: [6, 7], out: "정수점검 결과", required: true, needsBudget: true, highRisk: true, keys: ["정수점검", "정수 점검", "소장 점검", "holdings check", "annual inventory"] },
  { id: "duplicate", ko: "중요 기록물 이중보존 점검", en: "Vital records duplication check", cat: "보존·시설", basis: "법 제21조", window: [5, 6], out: "이중보존 목록", required: true, needsBudget: true, highRisk: true, keys: ["이중보존", "이중 보존", "보존매체", "duplication", "vital records", "preservation media"] },
  { id: "disaster", ko: "재난 대비·모의훈련", en: "Disaster preparedness drill", cat: "보존·시설", basis: "법 제28조", window: [4, 5], out: "훈련 결과", required: false, needsBudget: true, highRisk: true, keys: ["재난", "모의훈련", "복구 계획", "disaster", "drill", "recovery plan"] },
  { id: "access", ko: "기록물 접근권한 정비", en: "Access rights review", cat: "보안·개인정보", basis: "법 제19조①", window: [1, 2], out: "권한대장", required: true, highRisk: true, keys: ["접근권한", "접근 권한", "권한 정비", "access rights", "permissions"] },
  { id: "privacy", ko: "개인정보 포함 기록물 점검", en: "Personal data in records check", cat: "보안·개인정보", basis: "개인정보 보호법", window: [7, 8], out: "점검 결과", required: false, keys: ["개인정보", "마스킹", "가림 처리", "personal data", "privacy", "masking"] },
  { id: "training", ko: "전 직원 기록관리 교육", en: "Records training for all staff", cat: "교육·역량", basis: "법 제30조·시행령", window: [5, 6], out: "교육 결과", required: true, needsBudget: true, keys: ["전 직원", "기록관리 교육", "직원 교육", "교육", "training for all staff", "records training", "staff training"] },
  { id: "selfcheck", ko: "기록물관리 자체 점검", en: "Internal records management check", cat: "점검·환류", basis: "법 제19조⑧", window: [8, 9], out: "점검 결과", required: false, keys: ["자체 점검", "자체점검", "관리 실태", "internal check", "internal records", "self-assessment", "self check"] },
  { id: "remedy", ko: "시정조치 이행 확인", en: "Corrective action follow-up", cat: "점검·환류", basis: "법 제19조⑨", window: [10, 11], out: "이행 결과", required: false, keys: ["시정조치", "시정 조치", "이행 확인", "개선", "corrective action", "follow-up on findings", "remediation"] },
];

export const REQUIRED = DUTIES.filter((d) => d.required);
export const RECOMMENDED = DUTIES.filter((d) => !d.required);

const COLS = {
  id: ["업무ID", "업무번호", "관리번호", "번호", "id", "task id", "code"],
  duty: ["업무", "업무명", "과업", "사업", "추진업무", "duty", "task", "activity"],
  category: ["구분", "분야", "영역", "업무구분", "category", "area", "domain"],
  basis: ["근거", "법적근거", "근거법령", "관련법령", "basis", "legal basis", "authority"],
  timing: ["시기", "추진시기", "일정", "기간", "추진일정", "timing", "schedule", "when"],
  owner: ["담당", "담당자", "주관", "주관부서", "책임자", "owner", "lead", "responsible"],
  output: ["산출물", "결과물", "성과물", "산출", "output", "deliverable", "result"],
  budget: ["예산", "소요예산", "자원", "비용", "budget", "resource", "cost"],
  review: ["점검", "점검방법", "확인", "모니터링", "review", "check", "monitoring"],
  risk: ["위험", "위험요인", "대응", "리스크", "risk", "mitigation", "contingency"],
  note: ["비고", "메모", "참고", "note", "remark", "comment"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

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
  if (map.duty === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      dutyRaw: pick("duty"),
      categoryRaw: pick("category"),
      basisRaw: pick("basis"),
      timingRaw: pick("timing"),
      ownerRaw: pick("owner"),
      outputRaw: pick("output"),
      budgetRaw: pick("budget"),
      reviewRaw: pick("review"),
      riskRaw: pick("risk"),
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

export const TIMING_KINDS = [
  { key: "year", ko: "연중", en: "All year" },
  { key: "quarter", ko: "분기", en: "Quarter" },
  { key: "half", ko: "반기", en: "Half-year" },
  { key: "month", ko: "월", en: "Month" },
];

/* 시기 표기 — 날짜·월·분기·반기·연중·수시를 모두 받아 대표 월과 기한을 돌려준다. */
export function parseTiming(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "", month: null, due: null };
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, month: mo, day: d, year: y, due: { m: mo, d } };
  }
  m = s.match(/(\d{4})[-./](\d{1,2})\b/);
  if (m) {
    const mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: "month", text: s, month: mo, due: null, year: Number(m[1]) };
  }
  m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월(?:\s*(\d{1,2})\s*일)?/);
  if (m) {
    const mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: m[3] ? "date" : "month", text: s, month: mo, day: m[3] ? Number(m[3]) : null, year: Number(m[1]), due: m[3] ? { m: mo, d: Number(m[3]) } : null };
  }
  m = s.match(/(?:^|[^\d])(\d{1,2})\s*월(?:\s*(\d{1,2})\s*일)?/);
  if (m) {
    const mo = Number(m[1]);
    if (mo >= 1 && mo <= 12) return { kind: m[2] ? "date" : "month", text: s, month: mo, day: m[2] ? Number(m[2]) : null, due: m[2] ? { m: mo, d: Number(m[2]) } : null };
  }
  m = s.match(/(\d{1,2})\s*[./]\s*(\d{1,2})(?:\s*[./]\s*\d{2,4})?/);
  if (m) {
    const mo = Number(m[1]), d = Number(m[2]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, month: mo, day: d, due: { m: mo, d } };
  }
  const EN_MONTH = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  m = s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})?/i);
  if (m) {
    const mo = EN_MONTH[m[1].toLowerCase()];
    const d = m[2] ? Number(m[2]) : null;
    if (d) return { kind: "date", text: s, month: mo, day: d, due: { m: mo, d } };
    return { kind: "month", text: s, month: mo, due: null };
  }
  m = s.match(/\bQ([1-4])\b/i);
  if (m) return { kind: "quarter", text: s, month: [2, 5, 8, 11][Number(m[1]) - 1], quarter: Number(m[1]), due: null };
  m = s.match(/([1-4])\s*분기/);
  if (m) return { kind: "quarter", text: s, month: [2, 5, 8, 11][Number(m[1]) - 1], quarter: Number(m[1]), due: null };
  if (/상반기|first half|\bH1\b/i.test(s)) return { kind: "half", text: s, month: 5, due: null };
  if (/하반기|second half|\bH2\b/i.test(s)) return { kind: "half", text: s, month: 10, due: null };
  if (/연중|상시|계속|全年|all\s*year/i.test(s)) return { kind: "year", text: s, month: 7, due: null };
  if (/수시|필요\s*시|as\s*needed/i.test(s)) return { kind: "year", text: s, month: null, due: null };
  const neg = s.match(/(?:^|[^\d])(1[0-2]|[1-9])(?:월|月)/);
  if (neg) return { kind: "month", text: s, month: Number(neg[1]), due: null };
  return { kind: "unknown", text: s, month: null, due: null };
}

export function dueOf(duty) {
  if (!duty || !duty.due) return null;
  return Array.isArray(duty.due) ? { m: duty.due[0], d: duty.due[1] } : duty.due;
}

export function timingLate(t, duty) {
  const due = dueOf(duty);
  if (!t.month || !due || t.kind === "year") return false;
  if (t.month > due.m) return true;
  if (t.month === due.m && t.day && t.day > due.d) return true;
  return false;
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const LEGAL_TOKEN = /법|령|규칙|조례|고시|지침|표준|규정|훈령|예규|법률|제\d+조|act|regulation|standard|code|decree|art\.|article/i;
export const hasLegalBasis = (raw) => hasText(raw) && LEGAL_TOKEN.test(raw);

/* 업무 문장에서 표준 목록의 업무를 찾는다 — 가장 긴 열쇠말이 이긴다. */
export function matchDuty(row) {
  const hay = low([row.dutyRaw, row.categoryRaw, row.outputRaw].join(" "));
  let best = null;
  let bestLen = 0;
  for (const d of DUTIES) {
    for (const k of d.keys) {
      const kk = low(k);
      if (hay.includes(kk) && kk.length > bestLen) { best = d; bestLen = kk.length; }
    }
  }
  return best;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const duty = matchDuty(row);
  const timing = parseTiming(row.timingRaw);
  const late = timingLate(timing, duty);
  const owner = hasText(row.ownerRaw);
  const output = hasText(row.outputRaw);
  const basis = hasText(row.basisRaw);
  const legal = hasLegalBasis(row.basisRaw);
  const review = hasText(row.reviewRaw);
  const risk = hasText(row.riskRaw);
  const budget = parseNumber(row.budgetRaw) !== null || (hasText(row.budgetRaw) && !NONE.test(low(row.budgetRaw)));
  return {
    duty, timing, late, owner, output, basis, legal, review, risk, budget,
    timingMissing: timing.kind === "none",
    timingUnknown: timing.kind === "unknown",
    needsBudget: !!(duty && duty.needsBudget),
    highRisk: !!(duty && duty.highRisk),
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

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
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
  const flag = (axis, row) => flags[axis].add(row);

  const matched = new Map(); // duty id -> [row]
  for (const r of rows) {
    const c = classifyRow(r);
    if (c.duty) {
      if (!matched.has(c.duty.id)) matched.set(c.duty.id, []);
      matched.get(c.duty.id).push(r.i);
    } else {
      add("duty_unknown", "low", r.i, { sample: r.dutyRaw || `#${r.i}` });
    }
  }

  /* 1 — 포괄: 법정 업무 가운데 계획에 없는 것 */
  const missingRequired = REQUIRED.filter((d) => !matched.has(d.id));
  const missingRecommended = RECOMMENDED.filter((d) => !matched.has(d.id));
  const coveredRequired = REQUIRED.length - missingRequired.length;
  if (missingRequired.length) {
    add("missing_required", "high", null, { duties: missingRequired.map((d) => d.ko), dutiesEn: missingRequired.map((d) => d.en), n: missingRequired.length });
  }
  if (missingRecommended.length) {
    add("missing_recommended", "low", null, { duties: missingRecommended.map((d) => d.ko), dutiesEn: missingRecommended.map((d) => d.en), n: missingRecommended.length });
  }

  for (const r of rows) {
    const c = classifyRow(r);

    /* 2 — 시기 */
    if (c.timingMissing) { flag("timing", r.i); add("timing_missing", c.duty && c.duty.required ? "high" : "med", r.i, { sample: r.dutyRaw }); }
    else if (c.timingUnknown) { flag("timing", r.i); add("timing_unknown", "med", r.i, { sample: r.timingRaw }); }
    if (c.late) { flag("timing", r.i); add("timing_late", "high", r.i, { sample: r.timingRaw, due: c.duty && dueOf(c.duty) ? `${dueOf(c.duty).m}/${dueOf(c.duty).d}` : "" }); }

    /* 3 — 근거 */
    if (!c.basis) { flag("basis", r.i); add("basis_missing", "med", r.i, { sample: r.dutyRaw }); }
    else if (!c.legal) { flag("basis", r.i); add("basis_generic", "low", r.i, { sample: r.basisRaw }); }

    /* 4 — 담당 */
    if (!c.owner) { flag("owner", r.i); add("owner_missing", "med", r.i, { sample: r.dutyRaw }); }

    /* 5 — 산출물 */
    if (!c.output) { flag("output", r.i); add("output_missing", "med", r.i, { sample: r.dutyRaw }); }

    /* 6 — 예산·자원 */
    if (c.needsBudget && !c.budget) { flag("resource", r.i); add("budget_missing", "low", r.i, { sample: r.dutyRaw }); }

    /* 7 — 점검·환류 */
    if (!c.review) { flag("review", r.i); add("review_missing", c.duty && c.duty.required ? "med" : "low", r.i, { sample: r.dutyRaw }); }

    /* 8 — 위험·대응 */
    if (c.highRisk && !c.risk) { flag("risk", r.i); add("risk_missing", "med", r.i, { sample: r.dutyRaw }); }

    /* 같은 업무를 두 줄에 */
    if (c.duty && matched.get(c.duty.id).length > 1 && matched.get(c.duty.id)[0] !== r.i) {
      add("dup_duty", "low", r.i, { sample: c.duty.ko });
    }
  }

  /* 기관 수준의 집계 — 한 사람에게 몰림, 연말 몰림, 예산 칸 전체 공백, 점검·위험 문장 없음 */
  const owners = new Map();
  for (const r of rows) {
    if (!hasText(r.ownerRaw)) continue;
    const k = low(r.ownerRaw);
    owners.set(k, (owners.get(k) || 0) + 1);
  }
  const ownerMax = Math.max(0, ...[...owners.values()]);
  if (rows.length >= 6 && owners.size && ownerMax / rows.length >= 0.85) {
    for (const r of rows) if (hasText(r.ownerRaw) && low(r.ownerRaw) === [...owners.entries()].sort((a, b) => b[1] - a[1])[0][0]) flag("owner", r.i);
    add("owner_all_one", "med", null, { sample: [...owners.keys()][0], n: ownerMax });
  } else if (ownerMax >= 8) {
    for (const r of rows) if (hasText(r.ownerRaw) && low(r.ownerRaw) === [...owners.entries()].sort((a, b) => b[1] - a[1])[0][0]) flag("owner", r.i);
    add("owner_concentration", "low", null, { sample: [...owners.entries()].sort((a, b) => b[1] - a[1])[0][0], n: ownerMax });
  }

  const months = rows.map((r) => classifyRow(r).timing.month).filter((m) => m != null);
  const lateYear = months.filter((m) => m >= 11).length;
  if (months.length >= 6 && lateYear / months.length >= 0.4) {
    for (const r of rows) if ((classifyRow(r).timing.month || 0) >= 11) flag("timing", r.i);
    add("timing_year_end", "med", null, { n: lateYear, ratio: Math.round((lateYear / months.length) * 100) });
  }

  const withBudget = rows.filter((r) => classifyRow(r).budget).length;
  if (rows.length >= 4 && withBudget === 0 && DUTIES.some((d) => d.needsBudget && matched.has(d.id))) {
    for (const r of rows) if (classifyRow(r).needsBudget) flag("resource", r.i);
    add("budget_blank", "med", null, { n: rows.length });
  }

  const reviews = rows.filter((r) => hasText(r.reviewRaw));
  if (rows.length >= 6 && reviews.length === 0) {
    for (const r of rows) flag("review", r.i);
    add("review_none", "med", null, { n: rows.length });
  }

  const risks = rows.filter((r) => hasText(r.riskRaw));
  if (rows.length >= 6 && risks.length === 0) {
    for (const r of rows) if (classifyRow(r).highRisk) flag("risk", r.i);
    add("risk_none", "med", null, { n: rows.length });
  }

  /* 축 점수 — 포괄은 법정 업무 수, 나머지는 그 신호가 걸리는 행 수를 분모로 쓴다. */
  const axes = {};
  axes.coverage = round1(AXES[0].max * (REQUIRED.length ? coveredRequired / REQUIRED.length : 1));
  for (const a of AXES.slice(1)) {
    const den = rows.length;
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 — 그 행이 잃은 자리 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.duty) lost += 6;
    if (c.timingMissing) lost += 8;
    else if (c.timingUnknown) lost += 5;
    if (c.late) lost += 10;
    if (!c.basis) lost += 6;
    else if (!c.legal) lost += 3;
    if (!c.owner) lost += 7;
    if (!c.output) lost += 7;
    if (c.needsBudget && !c.budget) lost += 3;
    if (!c.review) lost += 5;
    if (c.highRisk && !c.risk) lost += 5;
    /* 계획 전체에 걸린 지적은 그 자리에 걸린 행에도 나눠 반영한다. */
    if (flags.timing.has(r.i) && !c.timingMissing && !c.timingUnknown && !c.late) lost += 3;
    if (flags.resource.has(r.i) && !(c.needsBudget && !c.budget)) lost += 2;
    if (flags.risk.has(r.i) && !(c.highRisk && !c.risk)) lost += 2;
    if (flags.owner.has(r.i) && c.owner) lost += 2;
    rowScore.push({
      i: r.i,
      title: r.dutyRaw ? `${r.dutyRaw}${r.timingRaw ? ` · ${r.timingRaw}` : ""}` : (r.id || `#${r.i}`),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      missing: !c.duty,
      late: c.late,
      basis: !c.basis || !c.legal,
      owner: !c.owner,
      output: !c.output,
      review: !c.review,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    requiredTotal: REQUIRED.length,
    requiredCovered: coveredRequired,
    missingRequired: missingRequired.map((d) => ({ id: d.id, ko: d.ko, en: d.en, basis: d.basis, window: d.window })),
    missingRecommended: missingRecommended.map((d) => ({ id: d.id, ko: d.ko, en: d.en, basis: d.basis, window: d.window })),
    late: rows.filter((r) => classifyRow(r).late).length,
    noOwner: rows.filter((r) => !classifyRow(r).owner).length,
    noOutput: rows.filter((r) => !classifyRow(r).output).length,
    noReview: rows.filter((r) => !classifyRow(r).review).length,
    withBudget,
    owners: owners.size,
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
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.duty) return "unknown";
  if (c.late) return "late";
  if (c.timingMissing) return "timing";
  if (!c.basis || !c.legal) return "basis";
  if (!c.owner) return "owner";
  if (!c.output) return "output";
  if (!c.review) return "review";
  if (c.highRisk && !c.risk) return "risk";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Task ID", "Task", "Area", "Legal basis", "Timing", "Owner", "Output", "Budget", "Review", "Risk", "Note", "Duty in catalogue", "Verdict", "Row score"]
    : ["행", "업무ID", "업무", "구분", "근거", "시기", "담당", "산출물", "예산", "점검", "위험", "비고", "표준 업무", "판정", "행 점수"];
  const vmap = en
    ? { unknown: "not in catalogue", late: "past deadline", timing: "no timing", basis: "legal basis", owner: "no owner", output: "no output", review: "no review", risk: "no risk note", clear: "clear" }
    : { unknown: "목록에 없음", late: "기한 초과", timing: "시기 없음", basis: "근거", owner: "담당 없음", output: "산출물 없음", review: "점검 없음", risk: "위험 없음", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const d = matchDuty(row);
    const cells = [
      String(row.i), row.id, row.dutyRaw, row.categoryRaw, row.basisRaw, row.timingRaw, row.ownerRaw,
      row.outputRaw, row.budgetRaw, row.reviewRaw, row.riskRaw, row.noteRaw,
      d ? (en ? d.en : d.ko) : "", vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
