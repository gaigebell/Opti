"use strict";

(() => {
  const kinds = { lesson: "讲义", question: "题目", case: "案例", lab: "实验" };
  const normalize = value => value.normalize("NFKC").toLowerCase().trim();

  function score(record, query, terms) {
    if (!terms.every(term => record.index.includes(term))) return 0;
    const titleMatch = record.heading === query ? 48 : record.heading.includes(query) ? 24 : 0;
    return titleMatch + terms.reduce((sum, term) =>
      sum + (record.heading.includes(term) ? 12 : record.keywords.includes(term) ? 5 : 1), 0);
  }

  window.mountOptiSearch = function (records, renderPreview, onCurrentResult) {
    const dialog = document.querySelector("#site-search");
    if (typeof dialog.showModal !== "function") return;
    const opener = document.querySelector("#open-search");
    const input = dialog.querySelector("input");
    const buttons = dialog.querySelector(".search-kinds");
    const summary = dialog.querySelector(".search-summary");
    const results = dialog.querySelector(".site-search-results");
    const entries = records.map(record => ({
      ...record,
      heading: normalize(record.title),
      keywords: normalize(record.keywords),
      index: normalize([record.title, record.keywords, record.preview, record.meta, record.text || ""].join(" ")),
    }));
    let kind = "";

    for (const [key, label] of [["", "全部"], ...Object.entries(kinds)]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.searchKind = key;
      button.textContent = label;
      buttons.append(button);
    }

    function showResults() {
      const query = normalize(input.value);
      const terms = query.split(/\s+/).filter(Boolean);
      for (const button of buttons.children) {
        button.setAttribute("aria-pressed", String(button.dataset.searchKind === kind));
      }
      results.replaceChildren();
      results.scrollTop = 0;
      if (!terms.length) {
        summary.textContent = "试试这些关键词";
        for (const suggestion of ["KKT", "步长", "ADMM", "SVRG"]) {
          const button = document.createElement("button");
          button.className = "search-suggestion";
          button.type = "button";
          button.dataset.searchQuery = suggestion;
          button.textContent = suggestion;
          results.append(button);
        }
        return;
      }
      const matches = entries.map(record => [record, score(record, query, terms)])
        .filter(([, rank]) => rank > 0).sort((a, b) => b[1] - a[1]).map(([record]) => record);
      const visible = kind ? matches.filter(record => record.kind === kind) : matches;
      summary.textContent = visible.length ? `找到 ${visible.length} 条` : "没有匹配结果，试试更短的关键词或切换类型。";
      for (const [key, label] of Object.entries(kinds)) {
        const group = visible.filter(record => record.kind === key);
        if (!group.length) continue;
        const heading = document.createElement("h3");
        heading.textContent = `${label} · ${group.length}`;
        results.append(heading);
        for (const record of kind ? group : group.slice(0, 4)) {
          const link = document.createElement("a");
          link.className = "search-result";
          link.href = record.href;
          const title = document.createElement("strong");
          title.textContent = record.title;
          const meta = document.createElement("small");
          meta.textContent = record.meta;
          const excerpt = document.createElement("span");
          excerpt.innerHTML = renderPreview(record.preview);
          link.append(title, meta, excerpt);
          results.append(link);
        }
        if (!kind && group.length > 4) {
          const more = document.createElement("button");
          more.className = "link-button search-more";
          more.type = "button";
          more.dataset.searchKind = key;
          more.textContent = `查看全部${label} →`;
          results.append(more);
        }
      }
    }

    function openSearch() {
      if (!dialog.open) {
        dialog.showModal();
        showResults();
      }
      input.focus();
      input.select();
    }

    opener.addEventListener("click", openSearch);
    input.addEventListener("input", showResults);
    dialog.addEventListener("click", event => {
      const link = event.target.closest("a.search-result");
      if (event.target.closest("[data-search-close]") || link) dialog.close();
      if (link?.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        onCurrentResult();
      }
      const filter = event.target.closest("[data-search-kind]");
      if (filter) {
        kind = filter.dataset.searchKind;
        showResults();
        if (!buttons.contains(filter)) buttons.querySelector(`[data-search-kind="${kind}"]`).focus();
      }
      const suggestion = event.target.closest("[data-search-query]");
      if (suggestion) {
        input.value = suggestion.dataset.searchQuery;
        kind = "";
        showResults();
        input.focus();
      }
    });
    document.addEventListener("keydown", event => {
      const editable = event.target.closest?.("input, textarea, select, [contenteditable]");
      if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") ||
        (!editable && event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey)) {
        event.preventDefault();
        openSearch();
      }
    });
    dialog.addEventListener("keydown", event => {
      if (event.isComposing) return;
      const links = [...results.querySelectorAll("a.search-result")];
      if (!links.length) return;
      if (event.key === "Enter" && event.target === input) {
        event.preventDefault();
        links[0].click();
      } else if (["ArrowDown", "ArrowUp"].includes(event.key) &&
        (event.target === input || links.includes(event.target))) {
        event.preventDefault();
        const index = links.indexOf(event.target);
        const next = event.key === "ArrowDown" ? index + 1 : index < 0 ? links.length - 1 : index - 1;
        (links[next] || input).focus();
      }
    });
  };
})();
