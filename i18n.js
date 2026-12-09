/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"Yearplan — 올해 기록관리, 빠진 업무는 없는가": "Yearplan — does this year's records plan miss a duty?",
"연간 업무계획 넣기로 바로 가기": "Skip to the annual plan",
"연간 기록관리 점검": "Annual records plan check",
"계획": "Plan",
"판정": "Verdict",
"업무별": "By task",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"올해 기록관리,": "Does this year's records plan",
"빠진 업무는 없는가": "miss a duty?",
"연간 기록관리 업무계획을 스물네 개 표준 업무와 견줍니다. 생산현황 통보, 이관, 평가와 폐기, 공개 재분류, 서고 환경, 정수점검, 이중보존, 교육, 시정조치 가운데 계획에 없는 일을 먼저 짚고, 있는 일은 시기·근거·담당·산출물·예산·점검·위험이 붙었는지 봅니다. 한 해를 시작하기 전에, 또는 반쯤 지난 지금 남은 일을 확인하는 데 씁니다. 계획서는 저장되지도 전송되지도 않습니다.": "Yearplan compares an annual records plan against 24 duties a year of records management usually holds. It first names what is absent — production status, transfer, appraisal and destruction, access reclassification, stack environment, holdings checks, duplication, training or corrective action — then checks whether each task present carries timing, a legal basis, an owner, an output, a budget, a review and a risk. Use it before the year starts, or halfway through to see what is left. The plan is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 계획 넣기": "Check my own plan",
"판정 기준": "How it judges",
"표준 업무": "standard duties",
"법정 업무": "statutory duties",
"판정 신호": "signals",
"전송": "sent",
"표본 · 한빛시청 2026년 업무계획": "Sample · Hanbit City Hall, 2026 plan",
"12행 · 11열": "12 rows · 11 columns",
"지적 12건": "12 findings",
"업무": "Task",
"시기": "Timing",
"생산현황 통보": "Production status report",
"6월": "June",
"기한 초과": "Past deadline",
"영구보존 이관": "Permanent transfer",
"12월": "December",
"근거 없음": "No basis",
"웹·메신저 등록": "Web and chat records",
"산출물 없음": "No output",
"누락 법정": "Statutory missing",
"연말 몰림": "Year-end pile-up",
"01 — 계획": "01 — Plan",
"업무마다 한 줄이면 됩니다": "One line per task is enough",
"머리글 한 줄과 업무 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 시기는": "One header line and one line per task. Commas and tabs are both read, and a table copied from a spreadsheet can be pasted in. Write timing as",
"5월": "May",
"2분기": "Q2",
"상반기": "H1",
"연중": "All year",
"처럼 적으세요. 업무 이름이 표준 목록의 이름과 조금 달라도 열쇠말로 찾고, 못 찾은 업무는 “표준 목록에 없음”으로 남겨 둡니다. 계획서는 브라우저 안에서만 읽습니다.": "or the like. A task named a little differently from the catalogue is still found by keyword; one that cannot be matched is left as “not in catalogue”. The plan is read only inside the browser.",
"연간 기록관리 업무계획": "Annual records management plan",
"계획 파일 고르기": "Choose a plan file",
"표본 — 연말에 몰린 계획": "Sample — a plan piled at year end",
"표본 — 한 해를 덮는 계획": "Sample — a plan that covers the year",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 업무ID, 업무, 구분, 근거, 시기, 담당, 산출물, 예산, 점검, 위험, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Task ID, Task, Area, Legal basis, Timing, Owner, Output, Budget, Review, Risk, Note. Column names may differ, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"한 해에 해야 할 일이 계획에 있는가": "Is the year's work in the plan?",
"포괄은 법정 업무 열여덟 개 가운데 계획에 있는 비율입니다. 나머지 신호는 계획에 적힌 업무를 분모로 셉니다. 시기는 기한이 분명한 업무(생산현황 통보)만 기한 초과로 지적하고, 나머지는 권장 시기와 견주어 연말 몰림을 봅니다. 근거는 조문·시행령·지침이 적혔는지, 담당은 이름이 있는지, 산출물은 남길 것이 정해졌는지, 예산은 돈이 드는 업무에 붙었는지, 점검과 위험은 어떻게 확인하고 무엇이 어긋날 수 있는지 봅니다.": "Coverage is the share of the 18 statutory duties present in the plan. The other signals count the tasks written in it. Timing flags only a task with a clear deadline (the production status report) when it is scheduled after that deadline; for the rest it compares with suggested timing and watches for a year-end pile-up. Basis is whether an article, decree or guidance is named; owner, whether a name is given; output, whether something is left behind; budget, whether tasks that cost money carry one; review and risk, how the work is checked and what could go wrong.",
"계획 점수": "Plan score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"전체": "All",
"03 — 업무별": "03 — By task",
"어느 업무부터 손볼까": "Which task to fix first",
"막대 하나가 업무 한 건이고, 길이는 그 행에 시기·근거·담당·산출물·점검이 얼마나 붙었는지입니다. 계획에 아예 없는 업무는 막대에 없으므로 위의 “빠진 법정 업무”에서 보세요. 점수가 낮은 행부터 채우면 계획이 가장 빨리 쓸 만해집니다.": "Each bar is one task, and its length is how much timing, basis, owner, output and review that row carries. Tasks absent from the plan have no bar — see “statutory duties missing” above. Filling the lowest rows first makes the plan usable soonest.",
"행별 완성도": "Row completeness",
"90점 이상": "90 or above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"업무 수": "Tasks",
"가장 약한 행": "Weakest row",
"업무·시기·근거·담당": "Task, timing, basis, owner",
"목록에 없음": "Not in catalogue",
"근거·담당": "Basis or owner",
"산출물·점검": "Output or review",
"근거": "Basis",
"담당": "Owner",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change",
"점수를 가장 많이 잃은 신호부터 정합니다. 빠진 법정 업무는 새 줄로 넣고, 있는 줄에는 시기·근거·담당·산출물을 채우세요. 고친 뒤 같은 계획을 다시 넣어 점수와 누락 수가 어떻게 움직이는지 남기면, 다음 해 계획을 세울 때 같은 자리를 반복하지 않습니다.": "Start with the signal that lost the most. Add missing statutory duties as new lines, and fill timing, basis, owner and output into the lines that exist. After fixing, run the same plan again and record how the score and the count of missing duties moved, so next year's plan does not repeat the same gap.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 한 해의 계획에서 다시 볼 자리를 정리할 뿐입니다.": "Write how many out of how many, and against what rules. This report does not appraise the staff; it lists what to look at again in the year's plan.",
"문장 복사": "Copy sentences",
"Markdown 저장": "Save Markdown",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, what is not",
"법정 업무가 계획에 있는가": "Are the statutory duties in the plan?",
"표준 목록은 「공공기록물 관리에 관한 법률」이 기관에 두는 한 해의 일을 조문별로 옮긴 것입니다 — 분류와 보존기간 관리(제19조①), 이관(제19조②③④), 생산현황 통보(제19조⑦), 관리상태 점검과 시정조치(제19조⑧⑨), 중요 기록물 이중보존(제21조), 평가와 폐기(제27조)·기록물평가심의회(제27조의2), 시설·장비(제28조), 비밀기록물(제33조), 공개여부 재분류와 30년 공개 원칙(제35조). 열여덟 개 가운데 계획에 없는 업무는 높음으로, 권장 업무 여섯 개 가운데 없는 것은 낮음으로 남깁니다. 표준 목록에 없는 기관 고유 업무는 “목록에 없음”으로만 표시하고 점수에서 빼지 않습니다.": "The catalogue translates the yearly work the Public Records Management Act places on an institution into its articles — classification and retention management (art. 19①), transfer (art. 19②③④), the production status report (art. 19⑦), management checks and corrective action (art. 19⑧⑨), duplication of vital records (art. 21), appraisal and destruction (art. 27) with the appraisal committee (art. 27-2), facilities and equipment (art. 28), classified records (art. 33), and access reclassification with the thirty-year release principle (art. 35). A missing statutory duty is marked high; a missing recommended duty is marked low. Institution-specific work outside the catalogue is only marked “not in catalogue” and is not deducted.",
"시기와 기한을 어떻게 보는가": "How timing and deadlines are read",
"조문이 “매년”·“대통령령으로 정하는 기간”으로 두는 자리가 많아, 이 도구는 기관의 실제 기한을 단정하지 않습니다. 기한이 분명한 업무는 생산현황 통보(5월 31일) 하나이며, 그 업무의 시기가 6월 이후면 기한 초과로 지적합니다. 나머지는 권장 시기와 견주어 한 해의 절반 이상이 11~12월에 몰리면 “연말 몰림”으로 남깁니다. 기관의 규정이 다른 기한을 정하면 그 기한이 우선입니다.": "Because many articles say “each year” or “a period set by decree”, this tool does not assert an institution's own deadline. The one duty with a clear deadline is the production status report (31 May); scheduled from June onward, it is flagged as past the deadline. The rest are compared with suggested timing, and when more than half of the year's timed tasks fall in November–December it is recorded as a year-end pile-up. Where institutional rules set another deadline, that deadline prevails.",
"사람·산출물·점검·위험": "People, output, review, risk",
"계획은 업무의 목록이 아니라 집행의 약속입니다. 담당이 없으면 그 일은 아무도 하지 않습니다. 산출물이 없으면 했는지 확인할 수 없습니다. 예산·자원이 드는 업무(이관·평가·폐기·정수점검·이중보존·교육)에 예산이 비어 있으면 낮음으로 남깁니다. 점검은 어떻게 확인할지, 위험은 무엇이 어긋날 수 있는지입니다. 이 도구는 계획서에 적힌 글자만 세고, 그 계획이 실제로 집행되었는지는 판단하지 않습니다.": "A plan is not a list of tasks but a promise to carry them out. With no owner, nobody does the work. With no output, nobody can confirm it was done. Tasks that cost money or people (transfer, appraisal, destruction, holdings checks, duplication, training) are marked low when the budget is blank. Review is how it is checked; risk is what could go wrong. The tool counts what the plan says and does not judge whether it was carried out.",
"낮은 점수는 “이 계획으로 한 해를 보내도 되는지 다시 보라”는 뜻입니다. 기관마다 조직과 기록관 설치 형태가 달라 표준 목록 가운데 해당하지 않는 업무가 있을 수 있습니다. 그때는 그 업무를 빼고 기관의 기준으로 다시 보아야 합니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “look again at whether this plan can carry the year”. Institutions differ in organisation and archive setup, so some duties in the catalogue may not apply; drop those and judge against the institution's own rules. This page is not an audit or a staff appraisal.",
"연간 기록관리 업무계획을 스물네 개 표준 업무와 견주어, 빠진 법정 업무와 시기·근거·담당·산출물·점검이 빈 자리를 짚는 정적 페이지입니다. 계획서를 저장하거나 어디로 보내지 않습니다.": "A static page that compares an annual records management plan against 24 standard duties and points to missing statutory work and rows without timing, basis, owner, output or review. The plan is neither stored nor sent anywhere.",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
"Yearplan 홈": "Yearplan home",
"주요 섹션": "Main sections",
"표본 연간 기록관리 업무계획 판정 요약": "Sample annual records plan, verdict summary",
"월별 계획 업무 수 — 12월에 7건이 몰려 있습니다": "Tasks planned by month — seven in December",
"심각도 필터": "Severity filter",
"문제 유형 필터": "Issue filter",
"바닥글 링크": "Footer links"
  };
  var RULES = [];
  var TITLE_EN = "Yearplan — does this year's records plan miss a duty?";
  var META_EN = {"og:locale": "en_US", "og:title": "Does this year's records plan miss a duty?", "og:description": "24 duties compared; missing statutory work, past deadlines and empty owners. The plan is never sent.", "twitter:title": "Yearplan — does this year's records plan miss a duty?", "twitter:description": "Production status, transfer, appraisal, access review, stacks, training. Is the year's work in the plan?", "og:image:alt": "Yearplan screen — eight signals on an annual records plan"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
