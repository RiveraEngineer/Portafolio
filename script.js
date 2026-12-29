(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function setLang(lang, remember) {
    root.setAttribute("data-lang", lang);
    root.lang = lang;
    document.title = root.getAttribute("data-title-" + lang) || document.title;
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });
    document.querySelectorAll("img[data-alt-es]").forEach(function (img) {
      if (!img.hasAttribute("data-alt-en")) img.setAttribute("data-alt-en", img.alt);
      img.alt = img.getAttribute(lang === "es" ? "data-alt-es" : "data-alt-en");
    });
    document.querySelectorAll("[data-label-es]").forEach(function (el) {
      if (!el.hasAttribute("data-label-en")) el.setAttribute("data-label-en", el.getAttribute("aria-label"));
      el.setAttribute("aria-label", el.getAttribute(lang === "es" ? "data-label-es" : "data-label-en"));
    });
    if (remember) save("sarm-lang", lang);
    settle();
  }
  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang-btn"), true); });
  });
  setLang(root.getAttribute("data-lang") === "es" ? "es" : "en", false);

  var themeBtn = document.getElementById("theme-btn");
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set === "light" || set === "dark") return set;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      save("sarm-theme", next);
    });
  }

  var title = document.querySelector(".profile h1");
  if (title && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      body.classList.toggle("past-title", !entries[0].isIntersecting);
    }).observe(title);
  } else {
    body.classList.add("past-title");
  }

  var cases = document.querySelectorAll(".case");
  var homeScroll = 0;
  var restore = false;
  function jump(top) { window.scrollTo({ top: top, behavior: "instant" }); }
  function openCase() {
    var id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    var el = id ? document.getElementById(id) : null;
    var open = el ? el.closest(".case") : null;
    cases.forEach(function (c) { c.classList.toggle("is-open", c === open); });
    body.classList.toggle("in-case", !!open);
    return { el: el, open: open };
  }
  window.addEventListener("hashchange", function () {
    var wasCase = body.classList.contains("in-case");
    var state = openCase();
    settle();
    document.querySelectorAll("video").forEach(function (v) { if (!v.offsetParent && !v.paused) v.pause(); });
    if (state.open) {
      if (state.el === state.open) jump(0);
      else state.el.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (wasCase) {
      if (restore || !state.el) jump(homeScroll);
      else state.el.scrollIntoView({ block: "start", behavior: "instant" });
    }
    restore = false;
  });
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest ? ev.target.closest("a[href^='#']") : null;
    if (!link) return;
    if (!body.classList.contains("in-case")) homeScroll = window.scrollY;
    else restore = !!link.closest(".back") && homeScroll > 0;
  });
  openCase();

  function settle() {
    document.querySelectorAll(".sub-sec p.just").forEach(function (p) {
      var btn = p.querySelector(".more");
      if (!btn) return;
      btn.classList.remove("own");
      var open = p.closest(".sub-sec").classList.contains("is-open");
      var lines = p.querySelector(open ? ".rest" : ".lead").getClientRects();
      if (lines.length && btn.getBoundingClientRect().top >= lines[lines.length - 1].bottom - 2) btn.classList.add("own");
    });
  }
  document.addEventListener("click", function (ev) {
    var more = ev.target.closest ? ev.target.closest(".more") : null;
    if (!more) return;
    var area = more.closest(".sub-sec");
    var open = !area.classList.contains("is-open");
    area.classList.toggle("is-open", open);
    area.querySelectorAll(".more").forEach(function (btn) { btn.setAttribute("aria-expanded", String(open)); });
    settle();
    var head = document.querySelector(".masthead");
    var under = head && getComputedStyle(head).position === "sticky" ? head.offsetHeight : 0;
    if (!open && area.getBoundingClientRect().top < under) area.scrollIntoView({ block: "start", behavior: "instant" });
  });
  window.addEventListener("resize", settle);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  settle();

  var viewer = document.getElementById("viewer");
  if (viewer && typeof viewer.showModal === "function") {
    var viewerImg = viewer.querySelector("img");
    var viewerCap = viewer.querySelector(".viewer-bar p");
    document.addEventListener("click", function (ev) {
      var zoom = ev.target.closest ? ev.target.closest("a.zoom") : null;
      if (!zoom) return;
      ev.preventDefault();

      var fig = zoom.closest("figure");
      var img = fig ? fig.querySelector("img") : null;
      var whole = zoom.closest(".panels") || fig;
      var cap = null;
      for (var k = whole ? whole.children.length - 1 : -1; k >= 0; k--) {
        if (whole.children[k].tagName === "FIGCAPTION") { cap = whole.children[k]; break; }
      }
      viewerImg.src = zoom.getAttribute("href");
      viewerImg.alt = img ? img.alt : "";
      viewerCap.innerHTML = cap ? cap.innerHTML : "";
      viewer.showModal();
    });
    viewer.addEventListener("click", function (ev) {
      if (ev.target === viewer || (ev.target.closest && ev.target.closest("[data-close]"))) viewer.close();
    });
  }
})();
