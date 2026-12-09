
(function () {
  var S = window.MDSITE || {};
  var ui = S.ui || {};
  var langs = (S.langs && S.langs.length) ? S.langs : [
    { code: "zh", name: "中文", shortcut: "Z" },
    { code: "en", name: "English", shortcut: "E" }
  ];
  var storedLang = localStorage.getItem("mdsite-lang") || S.lang || langs[0].code;
  if (!langs.some(function (l) { return l.code === storedLang; })) storedLang = langs[0].code;
  var state = {
    lang: storedLang,
    theme: localStorage.getItem("mdsite-theme") || S.theme || "light"
  };

  function pick(v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return v[state.lang] || v.en || v.zh || "";
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    var btn = document.getElementById("themeToggle");
    if (btn) {
      btn.textContent = state.theme === "dark" ? "☀" : "☾";
      btn.title = pick(ui.switch_theme) || "";
    }
  }

  function applyLang() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : state.lang;
    document.documentElement.setAttribute("data-lang", state.lang);
    document.body.setAttribute("data-lang", state.lang);
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (ui[k]) el.textContent = pick(ui[k]);
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-html");
      if (ui[k]) el.innerHTML = pick(ui[k]);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-placeholder");
      if (ui[k]) el.setAttribute("placeholder", pick(ui[k]));
    });
    document.querySelectorAll("[data-langs]").forEach(function (el) {
      var codes = (el.getAttribute("data-langs") || "").split(",").filter(Boolean);
      el.hidden = codes.length > 0 && codes.indexOf(state.lang) < 0;
    });
    var panes = document.querySelectorAll(".lang-pane");
    var matched = false;
    panes.forEach(function (pane) {
      var isMatch = pane.getAttribute("data-lang-pane") === state.lang;
      pane.style.display = isMatch ? "" : "none";
      if (isMatch) matched = true;
    });
    if (panes.length && !matched) panes[0].style.display = "block";
    document.querySelectorAll("[data-lt-group]").forEach(function (group) {
      var spans = Array.prototype.slice.call(group.querySelectorAll("span"));
      spans.forEach(function (span) { span.style.display = ""; });
      var current = group.querySelector(".lt-" + state.lang);
      if (current) current.style.display = "";
      else if (spans.length) spans[0].style.display = "inline";
    });

    var btn = document.getElementById("langToggle");
    var nextLang = nextLanguage();
    if (btn) btn.textContent = nextLang.code === "zh" ? "中" : nextLang.code.toUpperCase();
    if (btn) btn.title = pick(ui.switch_lang) || "";

    // 导航：按当前语言重排
    var nav = document.getElementById("navCats");
    if (nav && S.cats) {
      nav.innerHTML = "";
      if (S.homeHref) {
        var home = document.createElement("a");
        home.href = S.homeHref;
        home.textContent = pick(ui.home) || "Home";
        if (S.active === "__home__") home.className = "active";
        nav.appendChild(home);
      }
      S.cats.forEach(function (c) {
        if (c.nav === false) return;
        var a = document.createElement("a");
        a.href = c.href;
        a.textContent = pick(c) || c.id;
        if (S.active === c.id) a.className = "active";
        nav.appendChild(a);
      });
      if (S.seriesHref) {
        var s = document.createElement("a");
        s.href = S.seriesHref;
        s.textContent = pick(ui.series) || "Series";
        if (S.active === "__series__") s.className = "active";
        nav.appendChild(s);
      }
    }

    var searchLink = document.getElementById("searchToggle");
    if (searchLink) {
      searchLink.title = pick(ui.search) || "Search";
      searchLink.setAttribute("aria-label", searchLink.title);
    }

    var site = S.site || {};
    document.querySelectorAll("[data-site-name]").forEach(function (el) {
      el.textContent = pick(site.name);
    });
    document.querySelectorAll("[data-site-tagline]").forEach(function (el) {
      el.textContent = pick(site.tagline);
    });
    var ft = document.getElementById("footerNote");
    if (ft) {
      var custom = pick(site.footer);
      ft.textContent = custom || (pick(ui.powered) || "") + " · " + (site.year || "");
    }
    var docTitle = S.title || {};
    var langTitle = docTitle[state.lang] || docTitle.en || docTitle.zh;
    if (langTitle) {
      document.title = langTitle + (site.name ? " · " + pick(site.name) : "");
    }
    try {
      document.dispatchEvent(new CustomEvent("mdsite:lang", { detail: { lang: state.lang } }));
    } catch (e) {}
  }

  function nextLanguage() {
    var idx = langs.findIndex(function (l) { return l.code === state.lang; });
    return langs[(idx + 1 + langs.length) % langs.length] || langs[0];
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("mdsite-theme", state.theme);
    applyTheme();
  }

  function toggleLang() {
    state.lang = nextLanguage().code;
    localStorage.setItem("mdsite-lang", state.lang);
    applyLang();
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme();
    applyLang();
    var t = document.getElementById("themeToggle");
    var l = document.getElementById("langToggle");
    if (t) t.addEventListener("click", toggleTheme);
    if (l) l.addEventListener("click", toggleLang);
  });
})();
