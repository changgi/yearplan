import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseNumber, parseTiming, timingLate, dueOf,
  hasText, hasLegalBasis, matchDuty, classifyRow, rowVerdict, gradeOf, bandOf,
  toCsv, AXES, DUTIES, REQUIRED, RECOMMENDED, VERSION, RULE_DATE,
} from "../assets/yearplan.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);
const row = (t, i = 0) => parseTable(t).rows[i];
const codes = (r) => r.findings.map((f) => f.code);
const finding = (r, code) => r.findings.find((f) => f.code === code);
const HEAD = "업무ID,업무,구분,근거,시기,담당,산출물,예산,점검,위험,비고";
const line = (over = {}) => {
  const base = {
    id: "Y-1", duty: "전년도 기록물 이관", cat: "이관·인수", basis: "법 제19조②",
    timing: "2026-02", owner: "김기록", output: "이관목록", budget: "2",
    review: "이관 전 목록 대조", risk: "이관 중 누락 위험", note: "",
  };
  const v = { ...base, ...over };
  return [v.id, v.duty, v.cat, v.basis, v.timing, v.owner, v.output, v.budget, v.review, v.risk, v.note].join(",");
};
const one = (over) => run(`${HEAD}\n${line(over)}`);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"이관, 폐기",Y-01,이관·인수', ",")).toEqual(["이관, 폐기", "Y-01", "이관·인수"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("Y-01\t기록물 이관\t이관·인수", "\t")).toEqual(["Y-01", "기록물 이관", "이관·인수"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("업무번호,추진업무,업무구분,추진시기,책임자\nY-1,이관,이관·인수,3월,김기록");
    expect(t.ok).toBe(true);
    expect(t.rows[0].dutyRaw).toBe("이관");
    expect(t.rows[0].categoryRaw).toBe("이관·인수");
    expect(t.rows[0].timingRaw).toBe("3월");
    expect(t.rows[0].ownerRaw).toBe("김기록");
  });
  it("머리글에 업무도 ID도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 표는 empty", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable(`${HEAD}\n`).error).toBe("empty");
  });
  it("행 번호는 1부터, 줄 번호는 머리글 다음부터 센다", () => {
    const t = parseTable(`${HEAD}\n${line()}\n${line({ id: "Y-2" })}`);
    expect(t.rows.map((r) => [r.i, r.line])).toEqual([[1, 2], [2, 3]]);
  });
});

describe("값 해석", () => {
  it("숫자를 읽고 단위는 버린다", () => {
    expect(parseNumber("2")).toBe(2);
    expect(parseNumber("2억원")).toBe(2);
    expect(parseNumber("1,200")).toBe(1200);
    expect(parseNumber("미정")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
  it("날짜를 월과 일로 읽는다", () => {
    const t = parseTiming("2026-05-31");
    expect([t.kind, t.month, t.day]).toEqual(["date", 5, 31]);
    expect(parseTiming("2026년 5월 31일").day).toBe(31);
    expect(parseTiming("5.31").day).toBe(31);
  });
  it("연·월만 적어도 월을 읽는다", () => {
    expect(parseTiming("2026-05").month).toBe(5);
    expect(parseTiming("2026.12").month).toBe(12);
    expect(parseTiming("12월").month).toBe(12);
  });
  it("분기·반기·연중·수시를 읽는다", () => {
    expect(parseTiming("2분기").month).toBe(5);
    expect(parseTiming("4분기").month).toBe(11);
    expect(parseTiming("상반기").month).toBe(5);
    expect(parseTiming("하반기").month).toBe(10);
    expect(parseTiming("연중").kind).toBe("year");
    expect(parseTiming("수시").kind).toBe("year");
  });
  it("영문 표기를 읽는다", () => {
    expect(parseTiming("May").month).toBe(5);
    expect(parseTiming("2026-05-31").month).toBe(5);
    expect(parseTiming("Q2").month).toBe(5);
    expect(parseTiming("H2").month).toBe(10);
    expect(parseTiming("All year").kind).toBe("year");
  });
  it("읽지 못한 시기는 unknown으로 남긴다", () => {
    expect(parseTiming("모름").kind).toBe("unknown");
    expect(parseTiming("").kind).toBe("none");
  });
  it("기한은 배열·객체 모두 받는다", () => {
    expect(dueOf({ due: [5, 31] })).toEqual({ m: 5, d: 31 });
    expect(dueOf({ due: { m: 6, d: 1 } })).toEqual({ m: 6, d: 1 });
    expect(dueOf({})).toBeNull();
  });
  it("기한 초과를 가른다 — 6월 10일은 5월 31일 뒤", () => {
    const duty = { due: [5, 31] };
    expect(timingLate(parseTiming("2026-06-10"), duty)).toBe(true);
    expect(timingLate(parseTiming("2026-05-31"), duty)).toBe(false);
    expect(timingLate(parseTiming("5월 30일"), duty)).toBe(false);
    expect(timingLate(parseTiming("6월"), duty)).toBe(true);
    expect(timingLate(parseTiming("연중"), duty)).toBe(false);
  });
  it("hasText는 해당없음을 빈 값으로 본다", () => {
    expect(hasText("해당없음")).toBe(false);
    expect(hasText("김기록")).toBe(true);
  });
  it("근거가 법령·지침을 가리키는지 본다", () => {
    expect(hasLegalBasis("법 제19조②")).toBe(true);
    expect(hasLegalBasis("시행령 제21조")).toBe(true);
    expect(hasLegalBasis("개인정보 보호법")).toBe(true);
    expect(hasLegalBasis("Act art. 19(2)")).toBe(true);
    expect(hasLegalBasis("Decree art. 21")).toBe(true);
    expect(hasLegalBasis("업무 관행")).toBe(false);
    expect(hasLegalBasis("")).toBe(false);
  });
});

describe("표준 업무 찾기", () => {
  it("업무 이름으로 표준 업무를 찾는다", () => {
    expect(matchDuty(row(`${HEAD}\n${line()}`)).id).toBe("transfer");
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "기록물 생산현황 통보", cat: "생산·분류", output: "생산현황 통보서" })}`)).id).toBe("production");
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "폐기 집행", cat: "평가·폐기", output: "폐기등록부" })}`)).id).toBe("destruction");
  });
  it("더 긴 열쇠말이 이긴다 — 전자기록물 이관은 전자 이관", () => {
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "전자기록물 이관·검수", output: "이관검수 결과" })}`)).id).toBe("electronic");
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "영구보존 기록물 이관" })}`)).id).toBe("permanent");
  });
  it("표준 목록에 없으면 null", () => {
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "기관장 지시 특별 점검", cat: "기타", output: "결과" })}`))).toBeNull();
  });
  it("영문 이름도 찾는다", () => {
    expect(matchDuty(row(`${HEAD}\n${line({ duty: "Stack environment check", cat: "Preservation", output: "Check log" })}`)).id).toBe("environment");
  });
});

describe("한 행의 판단", () => {
  it("이관 업무의 기한·근거·담당·산출물을 모두 갖추면 흠이 없다", () => {
    const c = classifyRow(row(`${HEAD}\n${line()}`));
    expect([c.timingMissing, c.late, c.basis, c.legal, c.owner, c.output, c.review, c.risk]).toEqual([false, false, true, true, true, true, true, true]);
  });
  it("생산현황 통보가 6월이면 기한 초과", () => {
    const c = classifyRow(row(`${HEAD}\n${line({ duty: "기록물 생산현황 통보", cat: "생산·분류", timing: "2026-06-10", output: "생산현황 통보서" })}`));
    expect(c.late).toBe(true);
  });
  it("예산이 드는 업무에 예산이 비면 표시한다", () => {
    const c = classifyRow(row(`${HEAD}\n${line({ budget: "" })}`));
    expect(c.needsBudget).toBe(true);
    expect(c.budget).toBe(false);
  });
  it("위험이 큰 업무를 가른다", () => {
    expect(classifyRow(row(`${HEAD}\n${line()}`)).highRisk).toBe(true);
    expect(classifyRow(row(`${HEAD}\n${line({ duty: "전 직원 기록관리 교육", cat: "교육·역량", output: "교육 결과" })}`)).highRisk).toBe(false);
  });
});

describe("표본 판정", () => {
  const bad = run(SAMPLE_BAD_KO);
  const clean = run(SAMPLE_CLEAN_KO);

  it("연말에 몰린 표본은 52.8 D", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(52.8);
    expect(bad.grade).toBe("D");
    expect(bad.band).toBe("poor");
  });
  it("표본 행 수와 신호별 점수", () => {
    expect(bad.stats.rows).toBe(12);
    expect(bad.axes).toEqual({
      coverage: 10, timing: 2.3, basis: 8, owner: 11,
      output: 9, resource: 4.7, review: 2, risk: 5.8,
    });
  });
  it("지적은 열두 가지, 심각도 2·8·2", () => {
    expect(bad.findings.length).toBe(12);
    expect([bad.stats.highCount, bad.stats.medCount, bad.stats.lowCount]).toEqual([2, 8, 2]);
  });
  it("법정 업무 18 가운데 9건만 계획에 있다", () => {
    expect(bad.stats.requiredTotal).toBe(18);
    expect(bad.stats.requiredCovered).toBe(9);
    expect(bad.stats.missingRequired.length).toBe(9);
    expect(finding(bad, "missing_required").data.n).toBe(9);
  });
  it("빠진 법정 업무에 기록관리기준표·평가심의회·정수점검이 들어 있다", () => {
    const names = finding(bad, "missing_required").data.duties;
    expect(names).toContain("기록관리기준표 정비·고시");
    expect(names).toContain("기록물평가심의회 운영");
    expect(names).toContain("보존기록물 정수점검");
  });
  it("생산현황 통보의 기한 초과를 행 1로 짚는다", () => {
    expect(finding(bad, "timing_late").rows).toEqual([1]);
    expect(finding(bad, "timing_late").data.due).toBe("5/31");
  });
  it("연말 몰림을 센다 — 12건 중 9건", () => {
    expect(finding(bad, "timing_year_end").data.n).toBe(9);
    expect(finding(bad, "timing_year_end").data.ratio).toBe(75);
  });
  it("근거·산출물·담당이 빠진 행을 나눠 짚는다", () => {
    expect(finding(bad, "basis_missing").rows).toEqual([3, 8, 9, 11]);
    expect(finding(bad, "output_missing").rows).toEqual([4, 6, 10]);
    expect(finding(bad, "owner_missing").rows).toEqual([7]);
  });
  it("예산 칸이 모두 비면 한 번에 알린다", () => {
    expect(finding(bad, "budget_blank").data.n).toBe(12);
    expect(finding(bad, "budget_missing").rows).toEqual([2, 3, 4, 5, 8]);
  });
  it("가장 약한 행은 3번(영구보존 이관) 78점", () => {
    expect(bad.stats.worst.i).toBe(3);
    expect(bad.stats.worst.score).toBe(78);
    expect(bad.stats.avgRow).toBe(85.1);
  });
  it("한 해를 덮는 표본은 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.requiredCovered).toBe(18);
    expect(AXES.every((a) => clean.axes[a.key] === a.max)).toBe(true);
  });
  it("영문 표본도 같은 점수를 낸다", () => {
    const en = run(SAMPLE_BAD_EN);
    const enClean = run(SAMPLE_CLEAN_EN);
    expect(en.score).toBe(bad.score);
    expect(en.findings.length).toBe(bad.findings.length);
    expect(en.stats.requiredCovered).toBe(bad.stats.requiredCovered);
    expect(enClean.score).toBe(100);
    expect(enClean.findings.length).toBe(0);
  });
  it("판정은 기한 → 시기 → 근거 → 담당 → 산출물 순", () => {
    expect(rowVerdict(bad.rows[0])).toBe("late");
    expect(rowVerdict(bad.rows[2])).toBe("basis");
    expect(rowVerdict(bad.rows[6])).toBe("owner");
    expect(rowVerdict(bad.rows[3])).toBe("output");
    expect(rowVerdict(clean.rows[0])).toBe("clear");
  });
});

describe("점수 눈금과 목록", () => {
  it("등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("띠 경계", () => {
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(89.9)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
  it("상수는 화면·보고서와 같다", () => {
    expect(RULE_DATE).toBe("2026-12-10");
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(AXES.length).toBe(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("표준 목록은 24업무·법정 18업무", () => {
    expect(DUTIES.length).toBe(24);
    expect(REQUIRED.length).toBe(18);
    expect(RECOMMENDED.length).toBe(6);
    expect(new Set(DUTIES.map((d) => d.id)).size).toBe(24);
    expect(DUTIES.every((d) => d.ko && d.en && d.basis && d.keys.length)).toBe(true);
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = run(SAMPLE_BAD_KO);
    const ko = toCsv(r, "ko").trim().split("\n");
    const en = toCsv(r, "en").trim().split("\n");
    expect(ko.length).toBe(13);
    expect(en.length).toBe(13);
    expect(ko[0].startsWith("행,업무ID,업무")).toBe(true);
    expect(en[0].startsWith("Row,Task ID,Task")).toBe(true);
    expect(ko[1]).toContain("Y-01");
  });
  it("모든 행이 열다섯 칸을 채운다", () => {
    const csv = toCsv(one({}), "ko").trim().split("\n")[1];
    expect(csv.split(",").length).toBe(15);
  });
});

describe("경계", () => {
  it("법정 업무가 하나도 없으면 포괄 0점", () => {
    const r = one({ duty: "기관장 지시 특별 점검", cat: "기타", output: "결과" });
    expect(r.axes.coverage).toBe(0);
    expect(codes(r)).toContain("duty_unknown");
    expect(codes(r)).toContain("missing_required");
  });
  it("한 줄만 있어도 점수는 100을 넘지 않는다", () => {
    const r = one({});
    expect(r.score).toBeLessThanOrEqual(100);
    expect(r.score).toBeGreaterThan(0);
  });
  it("담당이 한 사람뿐이면 몰림으로 남긴다", () => {
    const rows = Array.from({ length: 6 }, (_, i) => line({ id: `Y-${i + 1}` })).join("\n");
    const r = run(`${HEAD}\n${rows}`);
    expect(codes(r)).toContain("owner_all_one");
  });
  it("같은 업무를 두 줄에 적으면 알린다", () => {
    const r = run(`${HEAD}\n${line()}\n${line({ id: "Y-2", timing: "2026-03" })}`);
    expect(codes(r)).toContain("dup_duty");
  });
});
