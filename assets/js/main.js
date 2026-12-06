(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LANGS = [
    ["pt-BR", "Português (Brasil)"], ["pt-PT", "Português (Portugal)"], ["en", "English"], ["en-x-anglish", "Anglish"],
    ["es", "Español"], ["es-VE", "Español (Venezuela)"], ["fr", "Français"], ["de", "Deutsch"], ["it", "Italiano"],
    ["nl", "Nederlands"], ["sv", "Svenska"], ["da", "Dansk"], ["nn", "Norsk nynorsk"], ["fi", "Suomi"], ["et", "Eesti"],
    ["pl", "Polski"], ["cs", "Čeština"], ["ro", "Română"], ["hu", "Magyar"], ["tr", "Türkçe"],
    ["ru", "Русский"], ["uk", "Українська"], ["be", "Беларуская"], ["bg", "Български"], ["sr", "Српски"], ["el", "Ελληνικά"],
    ["he", "עברית"], ["ar", "العربية"], ["fa", "فارسی"], ["vi", "Tiếng Việt"],
    ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"], ["zh-HK", "繁體中文 (香港)"], ["ja", "日本語"], ["ko", "한국어"],
    ["ms", "Bahasa Melayu"], ["ms-Arab", "بهاس ملايو (جاوي)"]
  ];
  const CODES = new Set(LANGS.map((l) => l[0]));
  const RTL = new Set(["ar", "he", "fa", "ms-Arab"]);
  const HTML_LANG = { "en-x-anglish": "en", "sr": "sr-Cyrl" };
  const LINKS = {
    ds: "https://modrinth.com/project/2YyNMled",
    tb: "https://modrinth.com/user/Xo0jrwzO",
    vt: "https://vanillatweaks.net/picker/resource-packs/",
    song: "https://open.spotify.com/track/0NkkbKSzQ50mAoSUbQpgLw",
    artist: "https://open.spotify.com/artist/73sIBHcqh3Z3NyqHKZ7FOL",
    vini: "https://youtube.com/@viniccius13",
    techno: "https://youtube.com/@technoblade",
    jn: "https://github.com/JNNGL"
  };
  const norm = (tag) => {
    const l = String(tag).toLowerCase();
    if (l.startsWith("pt")) return /^pt-(pt|ao|mz)/.test(l) ? "pt-PT" : "pt-BR";
    if (l.startsWith("es")) return l === "es-ve" ? "es-VE" : "es";
    if (l.startsWith("zh")) return /^zh-(hk|mo)/.test(l) ? "zh-HK" : /^zh-(tw|hant)/.test(l) ? "zh-TW" : "zh-CN";
    if (l === "nb" || l.startsWith("nb-") || l === "no" || l.startsWith("no-") || l.startsWith("nn")) return "nn";
    if (l.startsWith("ms")) return l.includes("arab") ? "ms-Arab" : "ms";
    if (l === "fil" || l === "tl") return "en";
    const base = l.split("-")[0];
    return CODES.has(base) ? base : null;
  };
  const detect = () => {
    try { const s = localStorage.getItem("wt-lang"); if (s && CODES.has(s)) return s; } catch (_) {}
    for (const tag of navigator.languages || [navigator.language || "en"]) {
      const c = norm(tag);
      if (c) return c;
    }
    return "en";
  };
  let dict = {};
  let current = "pt-BR";
  const cache = {};
  const T = (k, fb) => (dict[k] != null ? dict[k] : fb);
  const langSel = document.getElementById("lang");
  LANGS.forEach(([c, n]) => {
    const o = document.createElement("option");
    o.value = c; o.textContent = n;
    langSel.appendChild(o);
  });
  const onLang = [];
  const apply = () => {
    const root = document.documentElement;
    root.lang = HTML_LANG[current] || current;
    root.dir = RTL.has(current) ? "rtl" : "ltr";
    if (dict.ti) document.title = dict.ti;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && dict.de) meta.setAttribute("content", dict.de);
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = dict[el.dataset.i18n]; if (v != null) el.textContent = v; });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => { const v = dict[el.dataset.i18nAlt]; if (v != null) el.setAttribute("alt", v); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { const v = dict[el.dataset.i18nAria]; if (v != null) el.setAttribute("aria-label", v); });
    langSel.value = current;
    onLang.forEach((f) => f());
  };
  const setLang = async (code, store) => {
    let d = cache[code];
    if (!d) {
      try {
        const r = await fetch("assets/lang/" + code + ".json?v=4");
        if (!r.ok) throw new Error(r.status);
        d = cache[code] = await r.json();
      } catch (_) {
        if (code !== "pt-BR") return setLang("pt-BR");
        d = {};
      }
    }
    dict = d; current = code;
    if (store) { try { localStorage.setItem("wt-lang", code); } catch (_) {} }
    apply();
  };
  langSel.addEventListener("change", () => setLang(langSel.value, true));
  const langReady = setLang(detect());

  document.querySelectorAll(".cube").forEach((c) => {
    for (let i = 0; i < 6; i++) c.appendChild(document.createElement("i"));
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const title = document.querySelector(".title");
  if (title) {
    const text = title.textContent;
    title.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", i);
      s.setAttribute("aria-hidden", "true");
      s.textContent = ch;
      title.appendChild(s);
    });
    const letters = [...title.querySelectorAll(".ch")];
    if (!reduce) {
      title.classList.add("in");
      const total = 150 + letters.length * 55 + 750;
      setTimeout(() => {
        title.classList.remove("in");
        const glitch = () => {
          const l = letters[(Math.random() * letters.length) | 0];
          l.classList.add("glitch");
          l.addEventListener("animationend", () => l.classList.remove("glitch"), { once: true });
          setTimeout(glitch, 1800 + Math.random() * 3200);
        };
        setTimeout(glitch, 1200);
      }, total);
    }
  }

  const tabs = [...document.querySelectorAll(".switch-btn")];
  const sw = document.querySelector(".switch");
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
    });
    const key = tab.id === "tab-downloads" ? "downloads" : "social";
    sw.dataset.active = key;
    history.replaceState(null, "", key === "downloads" ? "#downloads" : location.pathname + location.search);
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
      }
    });
  });
  if (location.hash === "#downloads") select(tabs[1]);

  let tx = 0, ty = 0, px = 0, py = 0;
  if (!reduce) {
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
    addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 25));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    }, { passive: true });
  }

  const status = document.querySelector(".pay-status");
  const openBtn = document.querySelector(".donate-open");
  const box = document.getElementById("donate-box");
  openBtn.addEventListener("click", () => {
    const open = box.hidden;
    box.hidden = !open;
    openBtn.setAttribute("aria-expanded", open);
  });
  const methods = [...document.querySelectorAll(".method")];
  methods.forEach((m) => m.addEventListener("click", () => {
    methods.forEach((o) => {
      const on = o === m;
      o.setAttribute("aria-pressed", on);
      document.getElementById("pay-" + o.dataset.method).hidden = !on;
    });
    status.textContent = "";
  }));
  document.querySelectorAll(".pay-copy").forEach((b) => {
    b.addEventListener("click", async () => {
      const v = b.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(v); ok = true; } catch (_) {
        const t = document.createElement("textarea");
        t.value = v; t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand("copy"); } catch (_) {}
        t.remove();
      }
      if (ok) {
        b.textContent = T("cd", "Copiado");
        status.textContent = T("cs", "E-mail copiado.");
        setTimeout(() => { b.textContent = T("cp", "Copiar e-mail"); }, 2000);
      } else {
        status.textContent = T("cf", "Não foi possível copiar. Selecione o e-mail acima:") + " " + v;
      }
    });
  });

  const palette = ["#e23cff", "#ff7df7", "#3ee8b5", "#a167ff", "#ffffff"];
  if (!reduce) {
    addEventListener("pointerdown", (e) => {
      for (let i = 0; i < 12; i++) {
        const p = document.createElement("span");
        p.className = "spark";
        const c = palette[(Math.random() * palette.length) | 0];
        p.style.setProperty("--c", c);
        const size = 4 + Math.random() * 6;
        p.style.width = p.style.height = size + "px";
        document.body.appendChild(p);
        const a = Math.random() * Math.PI * 2;
        const d = 40 + Math.random() * 70;
        const x0 = e.clientX - size / 2, y0 = e.clientY - size / 2;
        p.animate([
          { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x0 + Math.cos(a) * d}px, ${y0 + Math.sin(a) * d + 30}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], { duration: 600 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => p.remove();
      }
    }, { passive: true });
  }

  const canvas = document.getElementById("sky");
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const octx = off.getContext("2d");
  let W = 0, H = 0, dpr = 1, stars = [];
  const bands = [
    { c: [62, 232, 181], y: 0.2, amp: 0.06, f: 1.6, s: 0.12, h: 0.32, a: 0.5 },
    { c: [161, 103, 255], y: 0.26, amp: 0.05, f: 2.3, s: -0.09, h: 0.28, a: 0.45 },
    { c: [226, 60, 255], y: 0.33, amp: 0.04, f: 3.1, s: 0.07, h: 0.22, a: 0.3 }
  ];

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    off.width = Math.max(80, Math.round(W / 4));
    off.height = Math.max(60, Math.round(H / 4));
    const n = Math.round(Math.min(220, (W * H) / 6000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() < 0.12 ? 2 : 1,
      plus: Math.random() < 0.08,
      ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6,
      z: 0.2 + Math.random() * 0.8
    }));
    bands.forEach((b) => {
      const g = octx.createLinearGradient(0, 0, 0, off.height * b.h);
      const [r, gg, bl] = b.c;
      g.addColorStop(0, `rgba(${r},${gg},${bl},0)`);
      g.addColorStop(0.7, `rgba(${r},${gg},${bl},${b.a * 0.6})`);
      g.addColorStop(0.92, `rgba(${r},${gg},${bl},${b.a})`);
      g.addColorStop(1, `rgba(${r},${gg},${bl},0)`);
      b.g = g;
    });
  };

  const draw = (t) => {
    const ow = off.width, oh = off.height;
    octx.clearRect(0, 0, ow, oh);
    octx.globalCompositeOperation = "lighter";
    bands.forEach((b) => {
      octx.fillStyle = b.g;
      const bh = oh * b.h;
      for (let x = 0; x < ow; x++) {
        const u = x / ow;
        const y = oh * (b.y + Math.sin(u * b.f * 6.28 + t * b.s) * b.amp + Math.sin(u * 9 + t * b.s * 2.3) * b.amp * 0.35) - bh + px * 6;
        const flick = 0.55 + 0.45 * Math.sin(u * 23 + t * 0.9 + b.f);
        octx.globalAlpha = flick;
        octx.save();
        octx.translate(x, y);
        octx.fillRect(0, 0, 1.2, bh);
        octx.restore();
      }
    });
    octx.globalAlpha = 1;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = "blur(" + Math.round(6 * dpr) + "px)";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const s of stars) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.ph + t * s.sp));
      const x = s.x * W - px * 14 * s.z;
      const y = s.y * H - py * 14 * s.z;
      ctx.fillStyle = `rgba(240,220,255,${a.toFixed(3)})`;
      if (s.plus) {
        ctx.fillRect(x - 4, y - 0.75, 9, 1.5);
        ctx.fillRect(x - 0.75, y - 4, 1.5, 9);
      } else {
        ctx.fillRect(x, y, s.r, s.r);
      }
    }
  };

  let last = 0, running = true;
  const loop = (now) => {
    if (!running) return;
    requestAnimationFrame(loop);
    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    root.style.setProperty("--px", px.toFixed(4));
    root.style.setProperty("--py", py.toFixed(4));
    if (now - last < 33) return;
    last = now;
    draw(now / 1000);
  };

  resize();
  addEventListener("resize", () => { resize(); if (reduce) draw(0); });
  if (reduce) {
    draw(0);
  } else {
    requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
  }

  const md = (text) => {
    const out = [];
    const re = /\[([^\]]+)\]\{(\w+)\}/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push([text.slice(last, m.index), "c"]);
      out.push([m[1], "a", LINKS[m[2]]]);
      last = re.lastIndex;
    }
    if (last < text.length) out.push([text.slice(last), "c"]);
    return out;
  };
  const buildCode = () => {
    const about = dict.a1 ? [
      dict.a1, dict.a2,
      [dict.a3, ...["i1", "i2", "i3", "i4", "i5", "i6", "i7", "i8", "i9"].map((k) => "- " + dict[k])].join("\n"),
      dict.a9
    ].join("\n\n") : "";
    return [
      ["#version 150", "k"], ["\n\n"],
      ["uniform ", "k"], ["sampler2D", "t"], [" colortex0;\n"],
      ["in ", "k"], ["vec2", "t"], [" texcoord;\n"],
      ["out ", "k"], ["vec4", "t"], [" fragColor;\n\n"],
      ["const ", "k"], ["vec3", "t"], [" TINT = "], ["vec3", "t"], ["("], ["0.34", "n"], [", "], ["0.10", "n"], [", "], ["0.50", "n"], [");\n\n"],
      ...(about ? [["/*\n", "c"], ...md(about), ["\n*/", "c"], ["\n\n"]] : []),
      ["void ", "k"], ["main", "f"], ["() {\n    "],
      ["vec3", "t"], [" col = "], ["texture", "f"], ["(colortex0, texcoord).rgb;\n    col = "],
      ["mix", "f"], ["(col, TINT, "], ["0.15", "n"], [");\n    fragColor = "],
      ["vec4", "t"], ["(col, "], ["1.00", "n"], [");\n}"]
    ];
  };
  let code = buildCode();
  let total = code.reduce((n, [s]) => n + s.length, 0);
  const out = document.getElementById("typed");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const render = (n) => {
    let html = "", left = n;
    for (const [s, cls, href] of code) {
      if (left <= 0) break;
      const part = esc(s.slice(0, left));
      left -= s.length;
      if (href) html += `<a class="tk-a" href="${href}" target="_blank" rel="noopener">${part}</a>`;
      else html += cls ? `<span class="tk-${cls}">${part}</span>` : part;
    }
    out.innerHTML = html;
  };
  if (out) {
    const pre = out.parentElement;
    let typed = 0, started = false, done = false;
    const reserve = () => {
      render(total);
      pre.style.minHeight = "";
      pre.style.minHeight = pre.offsetHeight + "px";
      render(typed);
    };
    onLang.push(() => {
      code = buildCode();
      total = code.reduce((n, [s]) => n + s.length, 0);
      if (done) { typed = total; pre.style.minHeight = ""; }
      if (started || reduce) { if (started && !done) reserve(); render(Math.min(typed, total)); }
    });
    langReady.then(() => {
      if (reduce || !("IntersectionObserver" in window)) {
        started = done = true; typed = total; render(total);
        return;
      }
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        started = true;
        reserve();
        const step = () => {
          typed += 5;
          if (typed >= total) { typed = total; done = true; }
          render(typed);
          if (!done) setTimeout(step, 22);
        };
        step();
      }, { threshold: 0.3 });
      io.observe(out);
    });
  }
})();
