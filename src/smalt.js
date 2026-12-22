// Only what the browser cannot do yet. Everything else is HTML and CSS.
(() => {
  const d = document, root = d.documentElement;
  const $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

  // Theme
  const setTheme = (t) => {
    root.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch {}
  };
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;

  // Tabs. Call init(element) again after adding tabs to the page.
  const selectTab = (tab, focus) => {
    for (const t of $$('[role="tab"]', tab.closest('[role="tablist"]'))) {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      d.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    }
    if (focus) tab.focus();
  };
  const init = (el = d) => $$('[role="tablist"]', el).forEach((l) =>
    selectTab(l.querySelector('[aria-selected="true"]') || l.querySelector('[role="tab"]')));

  // Toasts
  const region = d.createElement("div");
  region.className = "toasts";
  region.popover = "manual";
  region.setAttribute("role", "status");
  const toast = (message, { type = "", duration = type === "danger" ? 0 : 6000 } = {}) => {
    const el = d.createElement("div"), text = d.createElement("span"), close = d.createElement("button");
    let timer;
    const remove = () => { el.classList.add("leaving"); setTimeout(() => el.remove(), 200); };
    const pause = () => clearTimeout(timer);
    const start = () => { pause(); if (duration) timer = setTimeout(remove, duration); };
    el.className = "toast " + type;
    text.textContent = message;
    close.className = "btn quiet sm";
    close.type = "button";
    close.textContent = "Dismiss";
    close.onclick = remove;
    el.append(text, close);
    for (const e of ["pointerenter", "focusin"]) el.addEventListener(e, pause);
    for (const e of ["pointerleave", "focusout"]) el.addEventListener(e, start);
    // Reopen so toasts are drawn above any open dialog.
    region.hidePopover();
    region.showPopover();
    region.append(el);
    start();
    return remove;
  };

  // Photo viewer. Without this script, the links simply open the full pictures.
  const openViewer = (link) => {
    const gallery = link.closest(".gallery"), links = $$("a[href]", gallery);
    const dialog = d.createElement("dialog");
    let now = links.indexOf(link);
    dialog.className = "dialog viewer";
    dialog.setAttribute("aria-label", gallery.getAttribute("aria-label") || "Photos");
    dialog.innerHTML = '<div class="viewer-strip" tabindex="-1"></div><div class="viewer-bar"><p aria-live="polite"></p><button class="btn" type="button">Previous</button><button class="btn" type="button">Next</button><button class="btn" type="button" autofocus>Close</button></div>';
    const strip = dialog.firstChild, text = dialog.querySelector("p"), [prev, next, close] = $$("button", dialog);
    const slides = links.map((a) => {
      const slide = d.createElement("div"), img = d.createElement("img");
      img.loading = "lazy";
      img.alt = a.querySelector("img")?.alt || "";
      img.src = a.href;
      slide.append(img);
      return slide;
    });
    const label = () => { text.textContent = [now + 1 + " of " + links.length, links[now].dataset.caption].filter(Boolean).join(": "); };
    const go = (i) => {
      now = (i + links.length) % links.length;
      slides[now].scrollIntoView({ behavior: "instant", block: "nearest", inline: "center" });
      label();
    };
    strip.append(...slides);
    prev.hidden = next.hidden = links.length < 2;
    prev.onclick = () => go(now - 1);
    next.onclick = () => go(now + 1);
    close.onclick = () => dialog.close();
    // Swiping is plain scrolling; this only keeps the text in step.
    strip.onscroll = () => {
      const i = Math.round(Math.abs(strip.scrollLeft) / strip.clientWidth);
      if (i !== now && links[i]) { now = i; label(); }
    };
    dialog.onclick = (e) => { if (e.target.parentNode === strip) dialog.close(); };
    dialog.onkeydown = ({ key }) => {
      const i = { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: links.length - 1 }[key];
      if (i !== undefined) go(i);
    };
    dialog.onclose = () => { links[now].focus(); setTimeout(() => dialog.remove(), 250); };
    d.body.append(dialog);
    dialog.showModal();
    go(now);
  };

  d.addEventListener("click", (e) => {
    const el = e.target, photo = el.closest(".gallery a[href]");
    if (photo && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
      e.preventDefault();
      openViewer(photo);
    }
    // Click outside a dialog, where closedby is not supported.
    if (el.matches("dialog[closedby=any]") && !("closedBy" in el)) {
      const r = el.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) el.close();
    }
    const t = el.closest('[data-theme-toggle], [role="tab"], [role="menuitem"], .nav a, [commandfor]');
    if (!t) return;
    if (t.matches("[data-theme-toggle]")) setTheme(isDark() ? "light" : "dark");
    else if (t.matches('[role="tab"]')) selectTab(t);
    else {
      const menu = t.closest("[popover]");
      if (menu?.matches(":popover-open")) menu.hidePopover();
    }
    // Buttons that open dialogs, where commandfor is not supported.
    if (t.matches("[commandfor]") && !("commandForElement" in t)) {
      const dialog = d.getElementById(t.getAttribute("commandfor"));
      if (t.getAttribute("command") === "show-modal") dialog.showModal(); else dialog.close();
    }
  });

  d.addEventListener("keydown", (e) => {
    const { key, target } = e;
    if (key === "Escape") $$(".has-tip:is(:hover, :focus-within)").forEach((t) => (t.dataset.dismissed = ""));
    const tab = target.closest('[role="tab"]'), menu = target.closest('[role="menu"]');
    if (menu && key === "Tab") menu.hidePopover();
    if (!tab && !menu || tab && /Up|Down/.test(key)) return;
    const items = tab ? $$('[role="tab"]', tab.closest('[role="tablist"]')) : $$('[role="menuitem"]', menu);
    const n = items.length;
    const next = key === "Home" ? items[0] : key === "End" ? items[n - 1]
      : steps[key] && items[(items.indexOf(target) + steps[key] + n) % n];
    if (!next) return;
    e.preventDefault();
    if (tab) selectTab(next, true); else next.focus();
  });

  for (const type of ["pointerout", "focusout"])
    d.addEventListener(type, (e) => {
      const t = e.target.closest?.("[data-dismissed]");
      if (t && !t.contains(e.relatedTarget)) delete t.dataset.dismissed;
    });

  // Fields with their own .error message do not need the browser's bubble.
  d.addEventListener("invalid", (e) => {
    const el = e.target;
    if (!el.closest(".field")?.querySelector(".error")) return;
    e.preventDefault();
    if (el === $$(":is(input, select, textarea):invalid", el.form || d)[0]) el.focus();
  }, true);

  // Menus: focus the first item, and place the menu where CSS anchors are missing.
  const anchored = CSS.supports("position-area", "block-end");
  d.addEventListener("toggle", (e) => {
    const menu = e.target;
    if (!menu.matches(".menu[popover]")) return;
    const button = d.querySelector('[popovertarget="' + menu.id + '"]');
    if (e.newState !== "open") {
      // Safari does not focus buttons on click, so it has nowhere to return to.
      if (menu.matches('[role="menu"]') && (d.activeElement === d.body || menu.contains(d.activeElement))) button?.focus({ preventScroll: true });
      return;
    }
    if (!anchored && button) {
      const b = button.getBoundingClientRect();
      menu.style.left = Math.max(16, Math.min(b.left, innerWidth - menu.offsetWidth - 16)) + "px";
      menu.style.top = b.bottom + "px";
    }
    menu.querySelector('[role="menuitem"]')?.focus();
  }, true);
  matchMedia("(width >= 50rem)").addEventListener("change", () => $$(".nav:popover-open").forEach((n) => n.hidePopover()));

  const ready = () => { d.body.append(region); region.showPopover(); init(); };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready); else ready();
  window.Smalt = { toast, init, setTheme };
})();
