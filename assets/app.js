
(function () {
  var S = window.MDSITE || {};
  var ui = S.ui || {};
  var state = {
    lang: localStorage.getItem("mdsite-lang") || S.lang || "zh",
    theme: localStorage.getItem("mdsite-theme") || S.theme || "light"
  };

  function pick(v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return v[state.lang] || v.zh || v.en || "";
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
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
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
    var btn = document.getElementById("langToggle");
    if (btn) btn.textContent = state.lang === "zh" ? "EN" : "中";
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
    if (docTitle[state.lang]) {
      document.title = docTitle[state.lang] + (site.name ? " · " + pick(site.name) : "");
    }
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("mdsite-theme", state.theme);
    applyTheme();
  }

  function toggleLang() {
    state.lang = state.lang === "zh" ? "en" : "zh";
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
