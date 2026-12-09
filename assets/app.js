/*!
 * app.js — Yearplan 화면. 셈은 yearplan.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, matchDuty, rowVerdict } from "./yearplan.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const listOf = (arr, n = 6) => {
  const a = arr || [];
  return a.slice(0, n).join(", ") + (a.length > n ? (EN ? ` and ${a.length - n} more` : ` 외 ${a.length - n}`) : "");
};

const T = {
  ko: {
    ready: (s) => `업무 ${NF.format(s.stats.rows)}건 · 법정 ${s.stats.requiredCovered}/${s.stats.requiredTotal} · 누락 ${NF.format(s.stats.missingRequired.length)} · 기한 초과 ${NF.format(s.stats.late)} · 기준 ${s.ruleDate}`,
    empty: "연간 기록관리 업무계획을 기다리는 중입니다.",
    noDoc: "판정할 계획이 없습니다.",
    badHeader: "머리글에서 업무(또는 업무ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "계획에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 표준 업무 24`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 계획대로 한 해를 보내고, 반년 뒤에 같은 표로 다시 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      missing_required: { title: (d) => `법정 업무 ${NF.format(d.n)}건이 계획에 없습니다`, text: (d) => `${listOf(d.duties, 8)} 이 빠졌습니다. 이 업무는 법령이 기관에 두는 일이라, 계획에 없으면 그해에 아무도 하지 않을 수 있습니다. 업무 한 줄씩 넣고 시기·담당·산출물을 붙이세요.` },
      missing_recommended: { title: (d) => `권장 업무 ${NF.format(d.n)}건이 없습니다`, text: (d) => `${listOf(d.duties, 8)} 이 없습니다. 법정 업무는 아니지만, 이 선에서 사고가 나면 법정 업무가 무너집니다. 기관 사정에 맞는 것만 넣으세요.` },
      timing_missing: { title: () => "시기가 없습니다", text: (d) => `${NF.format(d.n)}건에 시기가 없습니다(예: “${d.sample || "—"}”). 시기가 없으면 그 일은 “올해 어딘가”가 되고, 12월에 몰립니다.` },
      timing_unknown: { title: () => "시기를 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건의 시기를 알아보지 못했습니다(예: “${d.sample || "—"}”). 2026-05-31·5월·2분기·상반기·연중처럼 적어 주세요.` },
      timing_late: { title: () => "법정 기한을 넘겨 잡았습니다", text: (d) => `${NF.format(d.n)}건이 기한(${d.due || "—"}) 뒤에 잡혀 있습니다. 생산현황 통보는 5월 31일까지입니다.` },
      basis_missing: { title: () => "근거가 없습니다", text: (d) => `${NF.format(d.n)}건에 근거가 없습니다(예: “${d.sample || "—"}”). 근거가 없으면 왜 하는 일인지, 빠져도 되는 일인지 판단할 수 없습니다.` },
      basis_generic: { title: () => "근거가 법령·지침을 가리키지 않습니다", text: (d) => `${NF.format(d.n)}건의 근거가 “${d.sample || "—"}”처럼 적혀 있습니다. 법 제○조, 시행령, 기관 지침처럼 찾아갈 수 있는 이름을 적으세요.` },
      owner_missing: { title: () => "담당이 없습니다", text: (d) => `${NF.format(d.n)}건에 담당이 없습니다(예: “${d.sample || "—"}”). 담당이 없으면 그 일은 아무도 하지 않습니다.` },
      output_missing: { title: () => "산출물이 없습니다", text: (d) => `${NF.format(d.n)}건에 산출물이 없습니다(예: “${d.sample || "—"}”). 남길 것이 정해지지 않으면 했는지 확인할 수 없고, 기록도 남지 않습니다.` },
      budget_missing: { title: () => "예산·자원이 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 예산이나 사람·장비가 드는 업무인데 그 칸이 비어 있습니다(예: “${d.sample || "—"}”).` },
      review_missing: { title: () => "점검 방법이 없습니다", text: (d) => `${NF.format(d.n)}건에 점검이 없습니다(예: “${d.sample || "—"}”). 어떻게 확인할지 정하지 않으면 계획은 보고로 끝납니다.` },
      risk_missing: { title: () => "위험·대응이 없습니다", text: (d) => `${NF.format(d.n)}건은 어긋나면 기록이 사라지거나 새는 업무인데 위험이 적히지 않았습니다(예: “${d.sample || "—"}”).` },
      dup_duty: { title: () => "같은 업무가 두 줄", text: (d) => `${NF.format(d.n)}건은 같은 표준 업무를 두 번 적었습니다(“${d.sample || "—"}”). 상·하반기로 나눈 것인지, 한 줄을 두 번 적은 것인지 확인하세요.` },
      duty_unknown: { title: () => "표준 목록에 없는 업무", text: (d) => `${NF.format(d.n)}건은 스물네 개 표준 업무에서 찾지 못했습니다(예: “${d.sample || "—"}”). 기관 고유 업무라면 그대로 두세요. 표준 업무를 다른 이름으로 적었다면 이름을 맞춰 주세요.` },
      owner_all_one: { title: () => "한 사람에게 모두 몰려 있습니다", text: (d) => `담당 “${d.sample || "—"}” 한 사람이 ${NF.format(d.n)}건을 맡았습니다. 한 사람이 쉬면 한 해의 기록관리가 멈춥니다.` },
      owner_concentration: { title: () => "한 사람에게 많이 몰려 있습니다", text: (d) => `담당 “${d.sample || "—"}” 한 사람이 ${NF.format(d.n)}건을 맡았습니다. 대체 담당을 정해 두세요.` },
      timing_year_end: { title: () => "연말에 몰려 있습니다", text: (d) => `시기가 있는 업무 가운데 ${NF.format(d.n)}건(${NF.format(d.ratio)}%)이 11~12월입니다. 정수점검·이관·평가는 12월에 시작하면 그해에 끝나지 않습니다.` },
      budget_blank: { title: () => "예산 칸이 모두 비어 있습니다", text: (d) => `${NF.format(d.n)}건 가운데 예산이 적힌 줄이 하나도 없습니다. 이관·평가·폐기·정수점검·교육은 예산이나 사람이 있어야 합니다.` },
      review_none: { title: () => "점검 칸이 모두 비어 있습니다", text: (d) => `${NF.format(d.n)}건 가운데 점검 방법이 적힌 줄이 없습니다. 언제 무엇으로 확인할지 한 줄씩 붙이세요.` },
      risk_none: { title: () => "위험 칸이 모두 비어 있습니다", text: (d) => `${NF.format(d.n)}건 가운데 위험이 적힌 줄이 없습니다. 사라지면 되돌릴 수 없는 업무부터 적으세요 — 이관·폐기·서고·비밀기록.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 계획대로 한 해를 보내고 반년 뒤에 다시 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      coverage: (s) => `빠진 법정 업무 ${NF.format(s.stats.missingRequired.length)}건을 새 줄로 넣습니다. 시기·담당·산출물을 함께 적어야 다음 판정에서 채워진 것으로 셉니다.`,
      timing: "시기를 월 단위로 적고, 11~12월에 몰린 업무를 3~9월로 옮깁니다. 생산현황 통보는 5월 31일 전에 둡니다.",
      basis: "업무마다 찾아갈 수 있는 근거를 적습니다 — 법 제○조, 시행령, 기관 지침. 담당은 이름으로 적고 대체 담당을 비고에 둡니다.",
      owner: "담당을 이름으로 적고, 한 사람에게 여섯 건이 넘지 않게 나눕니다. 휴가·인사이동 때를 위해 대체 담당을 비고에 적습니다.",
      output: "업무마다 남길 것을 정합니다 — 이관목록, 평가계획, 심의록, 폐기등록부, 점검일지. 남길 것이 없으면 그 일은 기록으로 남지 않습니다.",
      resource: "예산·사람·장비가 드는 업무에 그 자원을 적습니다. 예산이 없으면 업무를 줄이거나 일정을 옮겨야 한다는 사실을 계획에 남깁니다.",
      review: "업무마다 언제 무엇으로 확인할지 적습니다 — 분기 점검, 2인 대조, 이행률 확인. 점검 결과를 다음 해 계획에 반영합니다.",
      risk: "사라지거나 새면 되돌릴 수 없는 업무에 위험과 대응을 적습니다 — 이관 중 누락, 폐기물 유출, 서고 침수, 비밀기록 방치. 대응까지 적어야 위험이 아닙니다.",
    },
    report: (r) => [
      `연간 기록관리 업무 ${NF.format(r.stats.rows)}건을 포괄·시기·근거·담당·산출물·예산·점검·위험의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}, 표준 업무 24·법정 18).`,
      `법정 업무 ${NF.format(r.stats.requiredTotal)}건 가운데 ${NF.format(r.stats.requiredCovered)}건이 계획에 있습니다${r.stats.missingRequired.length ? `, 빠진 업무는 ${listOf(r.stats.missingRequired.map((d) => d.ko), 8)}입니다` : " — 빠진 법정 업무가 없습니다"}.`,
      `기한을 넘겨 잡은 업무는 ${NF.format(r.stats.late)}건, 담당이 없는 업무는 ${NF.format(r.stats.noOwner)}건, 산출물이 없는 업무는 ${NF.format(r.stats.noOutput)}건입니다. 예산이 적힌 줄은 ${NF.format(r.stats.withBudget)}건이고, 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 계획서에 적힌 글자만 셉니다. 그 계획이 실제로 집행되었는지, 기록물이 안전한지는 판단하지 않습니다. 법정 업무 목록과 권장 시기는 「공공기록물 관리에 관한 법률」 조문과 일반적인 실무 일정을 옮긴 것이며, 기관의 규정이 다른 기한을 두면 그 기한이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “목록에 없음”은 표준 업무와 이어지지 않은 행, “시기”는 시기가 없거나 기한을 넘긴 행, “근거·담당”은 근거나 담당이 빠진 행, “산출물·점검”은 산출물·점검이 없거나 위험이 빠진 행입니다.` : "—"),
    band: {
      ready: "한 해를 덮는 계획 — 남은 것은 반년 뒤 점검",
      partial: "빠진 업무와 빈 칸이 있는 계획 — 법정 업무부터",
      poor: "연말에 몰려 있거나 법정 업무가 빠진 계획 — 다시 짜야",
    },
    verdict: { unknown: "목록에 없음", late: "기한 초과", timing: "시기 없음", basis: "근거 없음", owner: "담당 없음", output: "산출물 없음", review: "점검 없음", risk: "위험 없음", clear: "정상" },
    covCell: (a, b) => `${NF.format(b)} / ${NF.format(a)}`,
    lateCell: (n) => (n ? `${NF.format(n)}건` : "0"),
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} tasks · statutory ${s.stats.requiredCovered}/${s.stats.requiredTotal} · missing ${NF.format(s.stats.missingRequired.length)} · late ${NF.format(s.stats.late)} · rules ${s.ruleDate}`,
    empty: "Waiting for an annual records plan.",
    noDoc: "No plan to check.",
    badHeader: "No task (or task ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The plan has no readable row.",
    scoreNote: (v) => `rules ${v} · 24 duties`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is running the year as planned and checking the same table again in six months.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      missing_required: { title: (d) => `${NF.format(d.n)} statutory duties are not in the plan`, text: (d) => `${listOf(d.dutiesEn, 8)} are missing. The law places these on the institution; absent from the plan, nobody may do them this year. Add a line for each with timing, owner and output.` },
      missing_recommended: { title: (d) => `${NF.format(d.n)} recommended duties are absent`, text: (d) => `${listOf(d.dutiesEn, 8)} are not in the plan. They are not statutory, but an incident here breaks the statutory ones. Add only those that fit the institution.` },
      timing_missing: { title: () => "No timing", text: (d) => `${NF.format(d.n)} tasks have no timing (e.g. “${d.sample || "—"}”). Without it, the task becomes “somewhere this year” and lands in December.` },
      timing_unknown: { title: () => "Timing not understood", text: (d) => `${NF.format(d.n)} timings could not be read (e.g. “${d.sample || "—"}”). Write 2026-05-31, May, Q2, H1 or All year.` },
      timing_late: { title: () => "Scheduled past the statutory deadline", text: (d) => `${NF.format(d.n)} tasks are scheduled after the deadline (${d.due || "—"}). The production status report is due 31 May.` },
      basis_missing: { title: () => "No legal basis", text: (d) => `${NF.format(d.n)} tasks give no basis (e.g. “${d.sample || "—"}”). Without one, nobody can tell why the task exists or whether it can be dropped.` },
      basis_generic: { title: () => "Basis does not point to law or guidance", text: (d) => `${NF.format(d.n)} tasks state the basis as “${d.sample || "—"}”. Name something that can be looked up — Act art. 19, a decree, institutional guidance.` },
      owner_missing: { title: () => "No owner", text: (d) => `${NF.format(d.n)} tasks name no owner (e.g. “${d.sample || "—"}”). A task with no owner is done by nobody.` },
      output_missing: { title: () => "No output", text: (d) => `${NF.format(d.n)} tasks name no output (e.g. “${d.sample || "—"}”). Without a defined deliverable, nobody can confirm it was done, and no record remains.` },
      budget_missing: { title: () => "Budget or resource left blank", text: (d) => `${NF.format(d.n)} tasks need money, people or equipment, and that column is blank (e.g. “${d.sample || "—"}”).` },
      review_missing: { title: () => "No review method", text: (d) => `${NF.format(d.n)} tasks have no review (e.g. “${d.sample || "—"}”). Without a way to check, the plan ends as a report.` },
      risk_missing: { title: () => "No risk or response", text: (d) => `${NF.format(d.n)} tasks would lose or leak records if they go wrong, and no risk is written (e.g. “${d.sample || "—"}”).` },
      dup_duty: { title: () => "Same duty twice", text: (d) => `${NF.format(d.n)} rows repeat the same standard duty (“${d.sample || "—"}”). Check whether it is split across halves or entered twice.` },
      duty_unknown: { title: () => "Duty not in the catalogue", text: (d) => `${NF.format(d.n)} rows were not matched to the 24 standard duties (e.g. “${d.sample || "—"}”). If it is institution-specific, leave it; if it is a standard duty under another name, align the name.` },
      owner_all_one: { title: () => "Everything on one person", text: (d) => `“${d.sample || "—"}” holds ${NF.format(d.n)} tasks. If that one person is away, the year's records work stops.` },
      owner_concentration: { title: () => "Heavy load on one person", text: (d) => `“${d.sample || "—"}” holds ${NF.format(d.n)} tasks. Name a deputy.` },
      timing_year_end: { title: () => "Piled up at year end", text: (d) => `${NF.format(d.n)} timed tasks (${NF.format(d.ratio)}%) fall in November–December. Holdings checks, transfer and appraisal started in December do not finish that year.` },
      budget_blank: { title: () => "Every budget cell is blank", text: (d) => `None of the ${NF.format(d.n)} tasks names a budget. Transfer, appraisal, destruction, holdings checks and training need money or people.` },
      review_none: { title: () => "Every review cell is blank", text: (d) => `None of the ${NF.format(d.n)} tasks names a review method. Add one line each on when and how it is checked.` },
      risk_none: { title: () => "Every risk cell is blank", text: (d) => `None of the ${NF.format(d.n)} tasks names a risk. Start with the irreversible ones — transfer, destruction, stacks, classified records.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is running the year as planned and checking again in six months.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      coverage: (s) => `Add the ${NF.format(s.stats.missingRequired.length)} missing statutory duties as new lines, with timing, owner and output so the next check counts them as covered.`,
      timing: "Write timing by month, and move tasks piled in November–December into March–September. Keep the production status report before 31 May.",
      basis: "Give each task a basis that can be looked up — Act art. 19, a decree, institutional guidance. Name the owner and put a deputy in the note.",
      owner: "Name each owner, keeping any one person under six tasks. Put a deputy in the note for leave and staff moves.",
      output: "Decide what each task leaves behind — transfer list, appraisal plan, committee minutes, destruction register, check log. No output, no record.",
      resource: "Write the budget, people or equipment each task needs. If there is none, record in the plan that the task must shrink or move.",
      review: "Write when and how each task is checked — quarterly review, two-person reconciliation, completion rate. Feed the result into next year's plan.",
      risk: "For tasks where loss or leakage cannot be undone, write the risk and the response — omission in transfer, records leaking at destruction, flood in the stacks, classified records left behind.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} annual records tasks were judged on coverage, timing, legal basis, owner, output, budget, review and risk (rules ${r.ruleDate}; 24 duties, 18 statutory).`,
      `${NF.format(r.stats.requiredCovered)} of ${NF.format(r.stats.requiredTotal)} statutory duties are in the plan${r.stats.missingRequired.length ? `; missing: ${listOf(r.stats.missingRequired.map((d) => d.en), 8)}` : " — none is missing"}.`,
      `${NF.format(r.stats.late)} tasks are scheduled past a deadline, ${NF.format(r.stats.noOwner)} name no owner and ${NF.format(r.stats.noOutput)} name no output. ${NF.format(r.stats.withBudget)} lines name a budget; ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low).`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the plan says. It does not judge whether the plan was carried out or whether the records are safe. The statutory list and suggested timing follow the Public Records Management Act and common practice; where the institution sets another deadline, that deadline prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Not in catalogue” means a row not matched to a standard duty; “Timing” a missing timing or a past deadline; “Basis or owner” a missing basis or owner; “Output or review” a missing output, review or risk.` : "—"),
    band: {
      ready: "A plan that covers the year — what remains is the six-month check",
      partial: "A plan with missing duties and blanks — start with the statutory ones",
      poor: "A plan piled at year end or missing statutory duties — rebuild it",
    },
    verdict: { unknown: "not in catalogue", late: "past deadline", timing: "no timing", basis: "no basis", owner: "no owner", output: "no output", review: "no review", risk: "no risk note", clear: "clear" },
    covCell: (a, b) => `${NF.format(b)} / ${NF.format(a)}`,
    lateCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-late"]) $(id).textContent = "0";
  for (const id of ["#k-cov", "#k-worst"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-cov").textContent = t.covCell(r.stats.requiredTotal, r.stats.requiredCovered);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-late").textContent = t.lateCell(r.stats.late);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    missing: !c.duty,
    timing: c.timingMissing || c.timingUnknown || c.late,
    basis: !c.basis || !c.legal || !c.owner,
    output: !c.output || !c.review || (c.highRisk && !c.risk),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const duty = matchDuty(row);
    const who = clip(row.dutyRaw || (duty ? (EN ? duty.en : duty.ko) : "—"), 22);
    const cells = [
      [who, ""],
      [row.timingRaw || t.noDate, c.late ? "bad" : c.timingMissing || c.timingUnknown ? "bad" : ""],
      [clip(row.basisRaw, 16) || "—", flagsOf(row).basis ? "bad" : ""],
      [clip(row.ownerRaw, 12) || "—", !c.owner ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Annual records plan — Yearplan" : "연간 기록관리 업무계획 — Yearplan"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("yearplan-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("yearplan-plan.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
