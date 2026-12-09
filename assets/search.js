
/* 站内搜索：读取 search-index.json，纯前端匹配，不依赖后端。 */
(function () {
  var S = window.MDSITE || {};
  var ui = S.ui || {};
  var input = document.getElementById("searchInput");
  if (!input) return;
  var box = document.getElementById("searchResults");
  var empty = document.getElementById("searchEmpty");
  var countEl = document.getElementById("searchCount");
  var data = null;
  var failed = false;

  function lang() {
    return document.documentElement.getAttribute("data-lang") || S.lang || "zh";
  }
  function pick(v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return v[lang()] || v.en || v.zh || "";
  }
  function fmt(tpl, n) {
    return String(tpl || "").replace("{n}", n);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function mark(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      out = out.replace(new RegExp("(" + escRe(esc(t)) + ")", "gi"), "<mark>$1</mark>");
    });
    return out;
  }
  function titleOf(item) {
    return lang() === "en" ? (item.title_en || item.title) : (item.title || item.title_en);
  }
  function summaryOf(item) {
    return lang() === "en" ? (item.summary_en || item.summary) : (item.summary || item.summary_en);
  }
  function inLang(item) {
    var langs = item.langs || [item.lang];
    return langs.indexOf(lang()) >= 0 || (lang() !== "zh" && langs.indexOf("en") >= 0 &&
      (item.title_en || item.summary_en));
  }
  function snippet(item, terms) {
    var text = String(item.text || "");
    var pos = -1;
    for (var i = 0; i < terms.length; i++) {
      pos = text.toLowerCase().indexOf(terms[i]);
      if (pos >= 0) break;
    }
    if (pos < 0) return "";
    var start = Math.max(0, pos - 40);
    var end = Math.min(text.length, pos + 100);
    return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  }

  function render(list, terms) {
    box.innerHTML = "";
    if (!list.length) {
      box.hidden = true;
      if (empty) empty.hidden = false;
      if (countEl) countEl.textContent = "";
      return;
    }
    box.hidden = false;
    if (empty) empty.hidden = true;
    if (countEl) countEl.textContent = fmt(pick(ui.search_count), list.length);
    var frag = document.createDocumentFragment();
    list.forEach(function (item) {
      var row = document.createElement("article");
      row.className = "row";
      var dateCell = document.createElement("div");
      dateCell.className = "row-date";
      dateCell.innerHTML = esc(item.date) + '<br><span class="search-cat">' +
        esc(item.category) + "</span>";
      var main = document.createElement("div");
      var h = document.createElement("h3");
      h.className = "row-title";
      var a = document.createElement("a");
      a.href = item.url;
      a.innerHTML = mark(titleOf(item), terms);
      h.appendChild(a);
      main.appendChild(h);
      var sum = summaryOf(item) || snippet(item, terms);
      if (sum) {
        var p = document.createElement("p");
        p.className = "row-sum";
        p.innerHTML = mark(sum, terms);
        main.appendChild(p);
      }
      if (item.tags && item.tags.length) {
        var tags = document.createElement("div");
        tags.className = "row-tags";
        var names = (item.tags_lang && item.tags_lang[lang()]) || item.tags;
        tags.innerHTML = names.slice(0, 6).map(function (t) {
          return '<span class="chip"># ' + esc(t) + "</span>";
        }).join("");
        main.appendChild(tags);
      }
      row.appendChild(dateCell);
      row.appendChild(main);
      frag.appendChild(row);
    });
    box.appendChild(frag);
  }

  function search(query) {
    var q = String(query || "").trim().toLowerCase();
    var terms = q ? q.split(/\s+/).filter(Boolean) : [];
    if (!terms.length) {
      box.innerHTML = "";
      box.hidden = true;
      if (empty) empty.hidden = true;
      if (countEl) countEl.textContent = "";
      return;
    }
    var pool = (data || []).filter(inLang);
    var hits = [];
    pool.forEach(function (item) {
      var title = String(titleOf(item) || "").toLowerCase();
      var summary = String(summaryOf(item) || "").toLowerCase();
      var tags = (item.tags || []).join(" ").toLowerCase();
      var tagNames = ((item.tags_lang && item.tags_lang[lang()]) || []).join(" ").toLowerCase();
      var text = String(item.text || "").toLowerCase();
      var hay = title + " " + summary + " " + tags + " " + tagNames + " " + text;
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        if (hay.indexOf(terms[i]) < 0) return;
        if (title.indexOf(terms[i]) >= 0) score += 120;
        else if (tags.indexOf(terms[i]) >= 0) score += 40;
        else if (summary.indexOf(terms[i]) >= 0) score += 20;
        else score += 4;
      }
      hits.push({ item: item, score: score });
    });
    hits.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(b.item.date).localeCompare(String(a.item.date));
    });
    render(hits.slice(0, 40).map(function (h) { return h.item; }), terms);
  }

  function load() {
    if (data || failed) return;
    if (window.location.protocol === "file:") {
      /* file:// 下 fetch 可能被浏览器拦；提示用本地服务器 */
    }
    fetch("search-index.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) { data = list || []; search(input.value); })
      .catch(function () {
        failed = true;
        if (empty) {
          empty.hidden = false;
          empty.textContent = pick(ui.search_failed) ||
            "搜索索引没有加载成功。请通过本地服务器（如 python -m http.server）或线上地址打开本站。";
        }
      });
  }

  input.addEventListener("focus", load);
  input.addEventListener("input", function () { load(); search(input.value); });
  document.addEventListener("mdsite:lang", function () {
    if (input.value.trim()) search(input.value);
    if (empty) empty.hidden = true;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
  if (input.value.trim()) { load(); search(input.value); }
})();
