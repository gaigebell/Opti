"use strict";

(() => {
  const { chapters, sources, exams, lessonNotes, cases } = Opti;
  const main = document.querySelector("#main");
  const STORAGE = "opti-dcs440-v1";
  const chapterById = new Map(chapters.map(chapter => [chapter.id, chapter]));
  const caseById = new Map(cases.map(study => [study.id, study]));
  const questions = new Map();
  for (const chapter of chapters) {
    for (const item of chapter.questions) questions.set(item.id, { ...item, chapter });
  }
  for (const exam of exams) {
    for (const section of exam.sections) {
      for (const item of section.items) {
        if (typeof item !== "string") questions.set(item.id, item);
      }
    }
  }
  const allQuestions = [...questions.values()];
  const examById = new Map(exams.map(exam => [exam.id, exam]));
  const courseChapters = chapters.filter(chapter => chapter.id !== "neuro");
  const totalLessons = chapters.reduce((total, chapter) => total + chapter.lessons.length, 0);
  const statusLabels = { fresh: "未练习", review: "待复习", done: "已掌握" };
  const timers = ["ready", "running", "paused", "graded"];
  const examMinutes = examById.get("mock").minutes;
  const emptyMock = { phase: "ready", remaining: examMinutes * 60_000, deadline: 0, scores: {} };
  let state = readState();
  let pageKey;
  let filterLimit = 12;
  let destroyLabs = () => {};

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE) || "{}");
      return {
        lessons: saved.lessons || {},
        questions: saved.questions || {},
        last: chapterById.has(saved.last) ? saved.last : "",
        mock: timers.includes(saved.mock?.phase) ? { ...emptyMock, ...saved.mock } : { ...emptyMock },
      };
    } catch {
      return { lessons: {}, questions: {}, last: "", mock: { ...emptyMock } };
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
    } catch {
      // The session remains usable when browser storage is disabled.
    }
    updateProgress();
  }

  function escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }

  function math(value, displayMode) {
    try {
      if (!window.katex) throw new Error("KaTeX 加载失败");
      return katex.renderToString(value.trim(), { displayMode, output: "htmlAndMathml", strict: "ignore" });
    } catch (error) {
      return `<span class="math-error" title="${escape(error.message)}">${escape(value)}</span>`;
    }
  }

  function inline(value) {
    return value.split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*)/g).map(piece => {
      if (piece.startsWith("$") && piece.endsWith("$") && piece.length > 1) return math(piece.slice(1, -1), false);
      if (piece.startsWith("**") && piece.endsWith("**")) return `<strong>${escape(piece.slice(2, -2))}</strong>`;
      return escape(piece).replace(/\n/g, "<br>");
    }).join("");
  }

  function rich(value) {
    return value.trim().split(/(\$\$[\s\S]+?\$\$)/g).map(piece => {
      if (piece.startsWith("$$") && piece.endsWith("$$")) {
        return `<div class="math-block">${math(piece.slice(2, -2), true)}</div>`;
      }
      return piece.trim().split(/\n\s*\n/).filter(Boolean).map(paragraph => `<p>${inline(paragraph)}</p>`).join("");
    }).join("");
  }

  function sourceName(ref) {
    const [id, locator] = ref.split(":");
    const source = sources[id];
    if (!source) return ref;
    return locator ? `${source.name} · ${source.slides ? "片 " : ""}${locator}` : source.name;
  }

  function citations(refs) {
    return refs.map(ref => {
      const source = sources[ref.split(":")[0]];
      if (!source) return "";
      const label = escape(sourceName(ref));
      return source.url
        ? `<a class="ref" href="${escape(source.url)}" target="_blank" rel="noopener">${label} ↗</a>`
        : `<span class="ref" title="${escape(source.file || source.name)}">${label}</span>`;
    }).join("");
  }

  const chapterUrl = (chapter, section = "") => `#/chapter/${chapter.id}${section ? "/" + section : ""}`;
  const lessonKey = (chapter, id) => `${chapter.id}/${id}`;
  const figure = (id, extra = "") => id ? `<div class="lab-host ${extra}" data-lab="${escape(id)}"></div>` : "";
  const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
  const trail = (title, previous = "课程", href = "#/") =>
    `<nav class="trail" aria-label="当前位置"><a href="${href}">${previous}</a><span aria-hidden="true">›</span><span>${escape(title)}</span></nav>`;

  function updateProgress() {
    const done = allQuestions.filter(item => state.questions[item.id] === "done").length;
    const read = chapters.reduce((count, chapter) =>
      count + chapter.lessons.filter(item => state.lessons[lessonKey(chapter, item.id)]).length, 0);
    const review = allQuestions.filter(item => state.questions[item.id] === "review").length;
    document.querySelector("#top-progress").textContent = done ? `已掌握 ${done} 题` : "学习进度";
    for (const node of main.querySelectorAll("[data-progress]")) {
      node.textContent = { done, read, review }[node.dataset.progress];
    }
    const bar = main.querySelector("[data-read-bar]");
    if (bar) bar.value = read;
  }

  function renderHome() {
    const nextChapter = chapterById.get(state.last) || chapters[0];
    return `
      <div class="page home">
        <section class="hero">
          <div class="hero-copy">
            <div class="hero-course"><span></span> DCS440 / OPTIMIZATION</div>
            <h1>最优化理论<span>复习实验室</span></h1>
            <p>从弹簧、传感器和机械臂的例子理解公式，再用往年题、模拟卷和交互实验检验直觉。</p>
            <div class="hero-actions">
              <a class="button accent" href="${chapterUrl(nextChapter)}">${state.last ? "继续复习" : "开始复习"} ${arrow}</a>
              <a class="button ghost-light" href="#/cases">沿着案例学</a>
            </div>
          </div>
          <a class="hero-plot" href="#/labs/descent" aria-label="打开梯度下降与牛顿法实验">
            <canvas id="hero-canvas" role="img" aria-label="二次函数等高线与梯度下降路径"></canvas>
            <span class="hero-plot-label">二次函数的下降轨迹 ${arrow}</span>
          </a>
        </section>
        <div class="home-grid">
          <section aria-labelledby="course-heading">
            <div class="section-heading"><h2 id="course-heading">课程目录</h2><span>${courseChapters.length} 章 · ${totalLessons} 个知识单元</span></div>
            <div class="chapter-list">${chapters.map(chapter => `
              <a class="chapter-row" href="${chapterUrl(chapter)}">
                <span class="chapter-number">${chapter.number}</span>
                <span class="chapter-row-text"><strong>${chapter.title}</strong><span>${chapter.description}</span></span>
                <span class="chapter-count">${chapter.questions.length} 题</span>${arrow}
              </a>`).join("")}</div>
          </section>
          <aside class="home-aside">
            <section class="dashboard-card">
              <h2>学习进度</h2>
              <div class="progress-row"><span>已读知识单元</span><strong><span data-progress="read">0</span> / ${totalLessons}</strong></div>
              <progress data-read-bar value="0" max="${totalLessons}" aria-label="知识单元阅读进度"></progress>
              <div class="progress-pair">
                <a href="#/practice?state=done"><strong data-progress="done">0</strong><span>已掌握</span></a>
                <a href="#/practice?state=review"><strong data-progress="review">0</strong><span>待复习</span></a>
              </div>
            </section>
            <section class="dashboard-card quick">
              <h2>考前练习</h2>
              <a href="#/practice"><span><strong>刷题库</strong><small>${allQuestions.length} 题 · 来源和题型筛选</small></span>${arrow}</a>
              <a href="#/exams"><span><strong>往年试卷</strong><small>2019 秋 · 22 级期末回忆</small></span>${arrow}</a>
              <a href="#/exam/mock"><span><strong>五章综合模拟卷</strong><small>120 分钟 · 100 分 · 自评</small></span>${arrow}</a>
              <a href="#/labs"><span><strong>交互实验</strong><small>改变参数，观察算法怎样走</small></span>${arrow}</a>
            </section>
          </aside>
        </div>
      </div>`;
  }

  function renderChapter(chapter) {
    const index = chapters.indexOf(chapter);
    const previous = chapters[index - 1];
    const next = chapters[index + 1];
    const study = cases.find(item => item.chapter === chapter.id);
    return `
      <div class="page">
        ${trail(chapter.short)}
        <div class="reading-layout">
          <aside class="reading-index">
            <details ${window.matchMedia("(max-width: 740px)").matches ? "" : "open"}>
              <summary>本章目录</summary>
              <nav aria-label="本章目录">
                ${chapter.lessons.map((item, i) => `<a data-section="${item.id}" href="${chapterUrl(chapter, item.id)}"><span>${i + 1}</span>${item.title}</a>`).join("")}
                <a data-section="applications" href="${chapterUrl(chapter, "applications")}"><span aria-hidden="true">↳</span>跨学科应用</a>
                <a data-section="exercises" href="${chapterUrl(chapter, "exercises")}"><span aria-hidden="true">↳</span>章末练习</a>
              </nav>
            </details>
            <a class="index-back" href="#/">← 课程目录</a>
          </aside>
          <article class="reading">
            <header class="chapter-lead">
              <span class="kicker">${chapter.id === "neuro" ? "拓展专题" : `第 ${chapter.number} 章`}</span>
              <h1>${chapter.title}</h1>
              <p>${chapter.description}</p>
              <div class="actions"><a class="button primary" href="${chapterUrl(chapter, "exercises")}">章末练习 · ${chapter.questions.length} 题</a>
                <a class="button secondary" href="#/labs/${chapter.lab}">打开交互实验 ${arrow}</a></div>
            </header>
            ${chapter.lessons.map((item, i) => {
              const key = lessonKey(chapter, item.id);
              const completed = Boolean(state.lessons[key]);
              const note = lessonNotes[chapter.id]?.[item.id];
              return `<section class="lesson-section" id="sec-${item.id}">
                <div class="lesson-heading"><span class="lesson-number">${chapter.id === "neuro" ? i + 1 : `${index + 1}.${i + 1}`}</span><h2>${item.title}</h2></div>
                ${note ? `<div class="lesson-context prose">${rich(note.context)}</div>` : ""}
                <div class="prose">${rich(item.body)}</div>
                ${note ? `<div class="worked-example"><h3>${escape(note.title)}</h3><div class="prose">${rich(note.example)}</div></div>` : ""}
                ${item.derivation ? `<details class="callout"><summary>展开详细推导</summary><div class="prose">${rich(item.derivation)}</div></details>` : ""}
                ${figure(item.figure)}
                <div class="lesson-foot"><span class="refs">${citations(item.refs)}</span>
                  <button class="mark-read" type="button" data-read="${key}" aria-pressed="${completed}">${completed ? "✓ 已读" : "标记已读"}</button></div>
              </section>`;
            }).join("")}
            <section id="sec-applications" class="reading-section">
              <div class="section-heading"><h2>跨学科应用</h2></div>
              ${study ? `<a class="case-link" href="#/cases/${study.id}">
                <span><strong>${escape(study.title)}</strong><small>${escape(study.summary)}</small></span>${arrow}</a>` : ""}
              <div class="application-list">${chapter.applications.map(item => `<article class="application">
                <span class="kicker">${item.field}</span><h3>${item.title}</h3>
                <div class="prose">${rich(item.body)}</div>
                <p class="challenge">${inline(item.challenge)}</p>
                <details class="callout"><summary>查看迁移问题的解答</summary><div class="prose">${rich(item.answer)}</div></details>
                ${item.figure ? `<a class="text-link" href="#/labs/${item.figure}">打开对应实验 ${arrow}</a>` : ""}
              </article>`).join("")}</div>
            </section>
            <section id="sec-exercises" class="reading-section">
              <div class="section-heading"><h2>章末练习</h2><span>${chapter.questions.length} 题</span></div>
              <p class="muted">先独立完成，再展开提示、核对解答，或标记待复习。</p>
              <p><a class="text-link" href="#/practice?chapter=${chapter.id}">按题型和来源筛选本章练习 ${arrow}</a></p>
              ${chapter.questions.map((item, i) => exercise(item, { number: i + 1 })).join("")}
            </section>
            <nav class="chapter-neighbors" aria-label="相邻章节">
              ${previous ? `<a href="${chapterUrl(previous)}">← ${previous.short}</a>` : '<a href="#/">← 课程目录</a>'}
              ${next ? `<a href="${chapterUrl(next)}">${next.short} →</a>` : '<a href="#/exams">进入试卷 →</a>'}
            </nav>
          </article>
        </div>
      </div>`;
  }

  function exercise(item, { number = "", locked = false, scored = false, showChapter = false, examSource = "" } = {}) {
    const current = state.questions[item.id] || "fresh";
    const selectedRefs = examSource ? item.refs.filter(ref => ref.split(":")[0] === examSource) : item.refs;
    return `
      <article class="exercise" id="ex-${item.id}" data-exercise="${item.id}" data-status="${current}">
        <div class="exercise-top">
          <div class="exercise-label">${number ? `<span class="exercise-number">${String(number).padStart(2, "0")}</span>` : ""}
            <span class="type">${item.type}</span>${showChapter && item.chapter ? `<a class="exercise-chapter" href="${chapterUrl(item.chapter, "exercises")}">${item.chapter.short}</a>` : ""}
            ${item.points ? `<span class="points">${item.points} 分</span>` : ""}</div>
          ${scored ? `<label class="score-label">自评分 <input type="number" inputmode="numeric" min="0" max="${item.points}" value="${state.mock.scores[item.id] ?? ""}" data-score="${item.id}" aria-label="${escape(item.title)}的自评分"></label>` : ""}
        </div>
        <h3>${escape(item.title)}</h3>
        <div class="prose exercise-prompt">${rich(item.prompt)}</div>
        ${locked ? "" : `<details class="callout hint"><summary>提示</summary><div class="prose" data-fragment="${item.id}:hint"></div></details>
          <details class="callout solution"><summary>${scored ? "解答与评分细则" : "查看解答"}</summary><div class="prose" data-fragment="${item.id}:solution"></div></details>`}
        <div class="exercise-foot"><span class="refs">${citations(selectedRefs)}</span>
          ${locked ? "" : `<div class="question-actions" aria-label="本题练习状态">
            ${["review", "done"].map(status => `<button type="button" data-qstatus="${item.id}" data-value="${status}" aria-pressed="${current === status}">${statusLabels[status]}</button>`).join("")}
            <a href="#/question/${item.id}" aria-label="本题链接" title="本题链接">↗</a>
          </div>`}</div>
      </article>`;
  }

  function pickOptions(entries, picked) {
    return entries.map(([key, label]) => `<option value="${escape(key)}"${key === picked ? " selected" : ""}>${escape(label)}</option>`).join("");
  }

  function renderPractice(params) {
    const fields = [
      ["chapter", "章节", [["", "全部章节"], ...chapters.map(chapter => [chapter.id, chapter.short])]],
      ["kind", "来源", [["", "全部来源"], ...["课件", "作业", "往年题", "经典", "模拟卷"].map(value => [value, value])]],
      ["type", "题型", [["", "全部题型"], ...["概念", "作图", "证明", "计算", "建模", "算法", "分析"].map(value => [value, value])]],
      ["state", "状态", [["", "全部状态"], ...Object.entries(statusLabels)]],
    ];
    return `
      <div class="page wide-content">
        ${trail("题库")}
        <header class="page-lead"><h1>复习题库</h1>
          <p>从作业、课件例题、往年题和经典练习中选择。每题附提示、解答和出处。</p>
          <div class="practice-stats">
            <span><strong>${allQuestions.length}</strong> 题</span><span><strong data-progress="done">0</strong> 已掌握</span><span><strong data-progress="review">0</strong> 待复习</span>
          </div>
        </header>
        <div class="filter-panel" id="filters">
          <label class="search-field">搜索题目<input type="search" name="q" placeholder="例如 KKT、软阈值、凸集" value="${escape(params.get("q") || "")}"></label>
          ${fields.map(([name, label, entries]) => `<label>${label}<select name="${name}">${pickOptions(entries, params.get(name) || "")}</select></label>`).join("")}
        </div>
        <div class="results-line"><p id="results-info" role="status"></p><button type="button" class="link-button" data-action="clear-filters">清除筛选</button></div>
        <div id="practice-results"></div>
      </div>`;
  }

  function updatePractice(rewriteUrl = false) {
    const panel = main.querySelector("#filters");
    if (!panel) return;
    const filter = Object.fromEntries([...panel.querySelectorAll("[name]")].map(input => [input.name, input.value]));
    if (rewriteUrl) {
      const query = new URLSearchParams(Object.entries(filter).filter(([, value]) => value.trim()));
      history.replaceState(null, "", `#/practice${query.size ? "?" + query : ""}`);
    }
    const terms = filter.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rows = allQuestions.filter(item =>
      (!filter.chapter || item.chapter?.id === filter.chapter) &&
      (!filter.type || filter.type === item.type) &&
      (!filter.state || filter.state === (state.questions[item.id] || "fresh")) &&
      (!filter.kind || item.refs.some(ref => sources[ref.split(":")[0]]?.kind === filter.kind)) &&
      (!terms.length || terms.every(term => [item.title, item.prompt, item.type, ...item.refs.map(ref => sourceName(ref))]
        .join(" ").toLowerCase().includes(term))));
    const limit = Math.min(filterLimit, rows.length);
    main.querySelector("#results-info").textContent = rows.length ? `共 ${rows.length} 题 · 显示 ${limit} 题` : "没有符合条件的题目";
    const results = main.querySelector("#practice-results");
    OptiLabs.disposeFigure(results);
    results.innerHTML = rows.length
      ? rows.slice(0, limit).map(item => exercise(item, { showChapter: true })).join("") +
        (limit < rows.length ? '<button class="button secondary more" type="button" data-action="more">显示更多题目</button>' : "")
      : '<div class="empty">可缩短关键词，或清除一项筛选条件。</div>';
  }

  function renderExams() {
    return `<div class="page wide-content">
      ${trail("试卷")}
      <header class="page-lead"><h1>往年题与模拟卷</h1><p>按原卷顺序练习历年题，或用五章模拟卷完成一次限时训练。</p></header>
      <div class="exam-list">${exams.map(exam => {
        const count = exam.sections.reduce((n, section) => n + section.items.length, 0);
        const metadata = exam.minutes ? `${exam.minutes} 分钟 · 100 分` : `${exam.sections.length} 组题 · ${count} 道题卡`;
        return `<a href="#/exam/${exam.id}" class="exam-tile"><span class="kicker">${metadata}</span><h2>${exam.title}</h2><p>${exam.description}</p><span class="text-link">打开试卷 ${arrow}</span></a>`;
      }).join("")}</div>
      <section class="matrix-section"><div class="section-heading"><h2>题型覆盖</h2></div>
        <div class="matrix-scroll"><table class="matrix"><thead><tr><th scope="col">题型</th><th scope="col">往年题例</th><th scope="col">针对练习</th></tr></thead>
          <tbody>
            <tr><th scope="row">定义与简答</th><td>仿射集、单纯形、凸规划、线搜索</td><td><a href="#/practice?type=概念">概念题 ↗</a></td></tr>
            <tr><th scope="row">可行域作图</th><td>无穷范数球、圆盘与半平面</td><td><a href="#/practice?type=作图">作图题 ↗</a></td></tr>
            <tr><th scope="row">证明与反例</th><td>集合运算、逐点最大、切面判别、分式凸性</td><td><a href="#/practice?type=证明">证明题 ↗</a></td></tr>
            <tr><th scope="row">原对偶与 KKT</th><td>等式二次对偶、最小范数解</td><td><a href="#/practice?chapter=duality">对偶题 ↗</a></td></tr>
            <tr><th scope="row">算法与手算</th><td>梯度、牛顿、ADMM、ALM 与邻近梯度</td><td><a href="#/practice?type=算法">算法题 ↗</a></td></tr>
            <tr><th scope="row">建模与算法分析</th><td>由课程作业与模拟题练习：重写模型、收敛率、噪声</td><td><a href="#/practice?type=建模">建模</a> · <a href="#/practice?type=分析">分析 ↗</a></td></tr>
          </tbody></table></div>
      </section>
    </div>`;
  }

  function remainingTime() {
    const mock = state.mock;
    return Math.max(0, mock.phase === "running" ? mock.deadline - Date.now() : mock.remaining);
  }

  function totalScore() {
    return Object.values(state.mock.scores).reduce((total, value) => total + (Number(value) || 0), 0);
  }

  function formatTime(ms) {
    const seconds = Math.ceil(ms / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function finishExpiredExam() {
    if (state.mock.phase === "running" && remainingTime() <= 0) {
      state.mock.phase = "graded";
      state.mock.remaining = 0;
      save();
      return true;
    }
    return false;
  }

  function renderExam(exam) {
    const timed = Boolean(exam.minutes);
    const phase = timed ? state.mock.phase : "graded";
    let number = 0;
    return `
      <div class="page wide-content">
        ${trail(exam.title, "试卷", "#/exams")}
        <header class="page-lead"><h1>${exam.title}</h1><p>${exam.description}</p>
          <span class="refs">${citations([exam.source])}</span></header>
        ${timed ? `<div class="exam-toolbar">
          <span class="clock"><small>${phase === "graded" ? "剩余时间" : "考试计时"}</small><strong id="clock-display">${formatTime(remainingTime())}</strong></span>
          <div class="actions">
            ${phase === "ready" ? '<button class="button primary" type="button" data-action="start-exam">开始计时</button>' : ""}
            ${phase === "running" ? '<button class="button secondary" type="button" data-action="pause-exam">暂停</button>' : ""}
            ${phase === "paused" ? '<button class="button primary" type="button" data-action="start-exam">继续计时</button>' : ""}
            ${phase === "graded" ? `<span class="exam-total">自评分 <strong id="exam-score">${totalScore()}</strong> / 100</span><button class="button secondary" type="button" data-action="reset-exam">重新练习</button>`
              : '<button class="button secondary" type="button" data-action="grade-exam">交卷并查看解析</button>'}
          </div>
        </div>` : ""}
        ${exam.sections.map(section => `<section class="exam-section">
          <div class="section-heading"><h2>${section.title}</h2></div>
          ${section.items.map(entry => exercise(typeof entry === "string" ? questions.get(entry) : entry, {
            number: ++number, locked: phase !== "graded", scored: timed && phase === "graded", examSource: exam.source,
          })).join("")}</section>`).join("")}
      </div>`;
  }

  function renderQuestion(item) {
    return `<div class="page wide-content">${trail(item.title, "题库", "#/practice")}
      ${exercise(item, { showChapter: true })}</div>`;
  }

  function renderCases(selectedField) {
    const disciplines = ["数学", "物理", "机器人", "计算机", "系统科学"];
    const field = disciplines.includes(selectedField) ? selectedField : "";
    const visible = field ? cases.filter(study => study.fields.includes(field)) : cases;
    return `<div class="page wide-content">
      ${trail("跨学科")}
      <header class="case-banner case-overview">
        <h1>沿着案例学最优化</h1>
        <p>以一座温室的换气、通信、传感和巡检为线索。选一个问题，先预测，再改变参数，最后对照讲义推导。</p>
      </header>
      <nav class="discipline-filter" aria-label="按学科筛选案例">
        ${["", ...disciplines].map(discipline => `<a href="#/cases${discipline ? "?field=" + encodeURIComponent(discipline) : ""}"${field === discipline ? ' aria-current="page"' : ""}>${discipline || "全部案例"}</a>`).join("")}
      </nav>
      <div class="case-list">
        ${visible.map(study => `<a class="case-tile" href="#/cases/${study.id}">
          ${OptiLabs.thumbnail(study.lab)}
          <div class="case-tile-copy"><span class="kicker">${study.fields.join(" · ")}</span><h2>${escape(study.title)}</h2>
            <p>${escape(study.summary)}</p><span class="text-link">进入案例 ${arrow}</span></div>
        </a>`).join("")}
      </div>
    </div>`;
  }

  function renderCase(study) {
    const index = cases.indexOf(study);
    const previous = cases[index - 1];
    const next = cases[index + 1];
    const prediction = study.predict;
    return `<article class="page lab-page case-page">
      ${trail(study.title, "跨学科", "#/cases")}
      <header class="case-banner"><span class="kicker">${study.fields.join(" · ")}</span><h1>${escape(study.title)}</h1>
        <div class="prose">${rich(study.story)}</div></header>
      <section class="case-prediction">
        <h2>试验前先预测</h2>
        <div class="prose">${rich(prediction.prompt)}</div>
        <div class="prediction-choices" role="group" aria-label="选择预测结果">
          ${prediction.choices.map(([label], i) => `<button type="button" data-prediction="${study.id}" data-choice="${i}" aria-pressed="false">${inline(label)}</button>`).join("")}
        </div>
        <div class="prose prediction-feedback" role="status"></div>
      </section>
      <section class="case-section">
        <h2>动手验证</h2><div class="prose">${rich(study.experiment)}</div>
        ${figure(study.lab)}
      </section>
      <section class="case-section">
        <h2>从模型到结果</h2>
        <ol class="case-steps">${study.steps.map(([title, body]) => `<li><h3>${escape(title)}</h3><div class="prose">${rich(body)}</div></li>`).join("")}</ol>
      </section>
      <section class="case-section">
        <h2>同一个结构在不同学科里</h2>
        <dl class="comparison-grid">${study.comparisons.map(([field, title, body]) =>
          `<div><dt><span class="kicker">${escape(field)}</span><strong>${escape(title)}</strong></dt><dd class="prose">${rich(body)}</dd></div>`).join("")}</dl>
      </section>
      <section class="case-section case-reading">
        <h2>连回讲义</h2>
        <div class="lesson-links">${study.lessons.map(([chapterId, lessonId]) => {
          const chapter = chapterById.get(chapterId);
          const lesson = chapter.lessons.find(item => item.id === lessonId);
          return `<a href="${chapterUrl(chapter, lessonId)}">${escape(lesson.title)} ${arrow}</a>`;
        }).join("")}</div>
        <div class="refs">${citations(study.refs)}</div>
      </section>
      <nav class="chapter-neighbors" aria-label="相邻案例">
        ${previous ? `<a href="#/cases/${previous.id}">← ${escape(previous.title)}</a>` : '<a href="#/cases">← 全部案例</a>'}
        ${next ? `<a href="#/cases/${next.id}">${escape(next.title)} →</a>` : '<a href="#/cases">全部案例 →</a>'}
      </nav>
    </article>`;
  }

  function renderLabs(id) {
    const lab = OptiLabs.catalog[id];
    if (lab) {
      return `<div class="page lab-page">
        ${trail(lab.title, "交互实验", "#/labs")}
        <header class="page-lead"><h1>${lab.title}</h1><p>${escape(lab.description)}</p>
          ${lab.chapter ? `<a class="text-link" href="${chapterUrl(chapterById.get(lab.chapter))}">回到讲义 ${arrow}</a>` : ""}</header>
        ${figure(id, "standalone-lab")}
        <div class="lab-nav"><a href="#/labs">← 全部实验</a></div></div>`;
    }
    return `<div class="page wide-content">${trail("交互实验")}
      <header class="page-lead"><h1>交互实验</h1><p>调整参数，逐步运行，再用图上的读数核对推导。</p></header>
      <div class="lab-list">${Object.entries(OptiLabs.catalog).filter(([, item]) => !item.exercise).map(([key, item]) =>
        `<a class="lab-tile" href="#/labs/${key}">${OptiLabs.thumbnail(key)}<span><strong>${item.title}</strong><small>${escape(item.description)}</small></span>${arrow}</a>`).join("")}</div>
    </div>`;
  }

  function renderSources() {
    return `<div class="page wide-content">${trail("资料出处")}
      <header class="page-lead"><h1>资料出处</h1><p>课件引用使用已核对版本的幻灯片页脚编号。神经动力学专题用 PDF 页码。题库保留作业和历年题题号。</p></header>
      <section class="source-section"><h2>本地课程材料</h2>
        <p>前 3 章以 2026 版课件为主，同时参考 2024 版。第 4、5 章采用 Opti 的独立课件。上课日期版的重复页合并讲解。</p>
        <ul class="source-list">${Object.values(sources).filter(source => source.file).map(source => `<li><strong>${source.name}</strong><span>${escape(source.file)}</span></li>`).join("")}</ul>
      </section>
      <section class="source-section"><h2>历年题与拓展参考</h2>
        <p>2019 秋试题由 SYSU_Notebook 公开整理。22 级回忆卷与该仓库的 2024 秋回忆 PDF 相同。历年题的解答、评分要点与补充试题由本站编写。</p>
        <ul class="source-list">${Object.entries(sources).filter(([, source]) => source.url).map(([id]) => `<li>${citations([id])}</li>`).join("")}</ul>
      </section>
    </div>`;
  }

  function currentRoute() {
    const value = location.hash.startsWith("#/") ? location.hash.slice(2) : "";
    const [path, query = ""] = value.split("?");
    return { parts: path.split("/").filter(Boolean), params: new URLSearchParams(query) };
  }

  function scrollSection(id) {
    for (const link of main.querySelectorAll("[data-section]")) {
      if (id && link.dataset.section === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    if (id) document.getElementById("sec-" + id)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }

  function render({ keepScroll = false, force = false } = {}) {
    const { parts: [route = "home", id, section], params } = currentRoute();
    const key = `${route}/${id || ""}`;
    if (!force && route === "chapter" && key === pageKey) {
      scrollSection(section);
      return;
    }
    if (key !== pageKey) filterLimit = 12;
    pageKey = key;
    destroyLabs();
    const chapter = chapterById.get(id);
    const exam = examById.get(id);
    const item = questions.get(id);
    let markup;
    let title;
    if (route === "chapter" && chapter) {
      state.last = chapter.id;
      save();
      markup = renderChapter(chapter);
      title = chapter.title;
    } else if (route === "practice") {
      markup = renderPractice(params);
      title = "复习题库";
    } else if (route === "exams") {
      markup = renderExams();
      title = "往年题与模拟卷";
    } else if (route === "exam" && exam) {
      finishExpiredExam();
      markup = renderExam(exam);
      title = exam.title;
    } else if (route === "question" && item) {
      markup = renderQuestion(item);
      title = item.title;
    } else if (route === "cases" && (!id || caseById.has(id))) {
      const study = caseById.get(id);
      markup = study ? renderCase(study) : renderCases(params.get("field"));
      title = study?.title || "跨学科案例";
    } else if (route === "labs") {
      markup = renderLabs(id);
      title = "交互实验";
    } else if (route === "sources") {
      markup = renderSources();
      title = "资料出处";
    } else if (route === "home") {
      markup = renderHome();
    } else {
      markup = '<div class="page"><p class="empty">这个页面不存在。<a href="#/">返回课程目录</a></p></div>';
      title = "页面不存在";
    }
    document.title = title ? `${title} · 最优化理论` : "最优化理论 · DCS440 复习实验室";
    const nav = { chapter: "home", exam: "exams", question: "practice" }[route] || route;
    for (const link of document.querySelectorAll("[data-nav]")) {
      if (link.dataset.nav === nav) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    main.innerHTML = markup;
    if (route === "practice") updatePractice();
    updateProgress();
    destroyLabs = OptiLabs.mount(main);
    if (!keepScroll) {
      main.focus({ preventScroll: true });
      scrollSection(route === "chapter" ? section : "");
    }
  }

  function setQuestionStatus(button) {
    const { qstatus: id, value } = button.dataset;
    const status = state.questions[id] === value ? "fresh" : value;
    state.questions[id] = status;
    save();
    if (main.querySelector("#filters [name='state']")?.value) {
      updatePractice();
      return;
    }
    const card = button.closest(".exercise");
    card.dataset.status = status;
    for (const option of card.querySelectorAll("[data-qstatus]")) {
      option.setAttribute("aria-pressed", String(option.dataset.value === status));
    }
  }

  function checkPrediction(button) {
    const study = caseById.get(button.dataset.prediction);
    const choice = Number(button.dataset.choice);
    const panel = button.closest(".case-prediction");
    for (const option of panel.querySelectorAll("[data-choice]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    const feedback = panel.querySelector(".prediction-feedback");
    feedback.innerHTML = rich(study.predict.choices[choice][1]);
    feedback.dataset.outcome = choice === study.predict.correct ? "correct" : "retry";
  }

  function changeExam(action) {
    const mock = state.mock;
    if (action === "start-exam") {
      mock.phase = "running";
      mock.deadline = Date.now() + mock.remaining;
    } else if (action === "pause-exam") {
      mock.remaining = remainingTime();
      mock.phase = "paused";
    } else if (action === "grade-exam") {
      mock.remaining = remainingTime();
      mock.phase = "graded";
    } else {
      if (!window.confirm("清除这张模拟卷的计时和自评分，重新开始？")) return;
      state.mock = { ...emptyMock, scores: {} };
    }
    save();
    render({ keepScroll: true, force: true });
  }

  window.addEventListener("hashchange", () => render());
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });
  main.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.prediction) checkPrediction(button);
    if (button.dataset.qstatus) setQuestionStatus(button);
    if (button.dataset.read) {
      const completed = !state.lessons[button.dataset.read];
      state.lessons[button.dataset.read] = completed;
      button.setAttribute("aria-pressed", String(completed));
      button.textContent = completed ? "✓ 已读" : "标记已读";
      save();
    }
    const action = button.dataset.action;
    if (action === "more") {
      filterLimit += 12;
      updatePractice();
    }
    if (action === "clear-filters") {
      for (const input of main.querySelectorAll("#filters [name]")) input.value = "";
      filterLimit = 12;
      updatePractice(true);
      main.querySelector("#filters input")?.focus();
    }
    if (action?.endsWith("-exam")) changeExam(action);
  });
  main.addEventListener("input", event => {
    if (event.target.closest("#filters")) {
      filterLimit = 12;
      updatePractice(true);
    }
  });
  main.addEventListener("change", event => {
    const id = event.target.dataset.score;
    if (!id) return;
    const max = questions.get(id).points;
    const value = Math.max(0, Math.min(max, Math.round(Number(event.target.value)) || 0));
    if (event.target.value === "") delete state.mock.scores[id];
    else {
      event.target.value = value;
      state.mock.scores[id] = value;
    }
    main.querySelector("#exam-score").textContent = totalScore();
    save();
  });
  main.addEventListener("toggle", event => {
    const details = event.target;
    if (!details.open) return;
    const region = details.querySelector("[data-fragment]");
    if (!region) return;
    const [id, kind] = region.dataset.fragment.split(":");
    const item = questions.get(id);
    region.innerHTML = rich(item[kind]) + (kind === "solution" ? figure(item.figure, "solution-lab") : "");
    delete region.dataset.fragment;
    OptiLabs.mountFigure(region);
  }, true);
  window.setInterval(() => {
    if (finishExpiredExam() && pageKey === "exam/mock") render({ keepScroll: true, force: true });
    const clock = main.querySelector("#clock-display");
    if (clock && state.mock.phase === "running") clock.textContent = formatTime(remainingTime());
  }, 400);
  render();
})();
