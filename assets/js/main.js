(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
        b.textContent = "Copiado";
        status.textContent = "E-mail copiado.";
        setTimeout(() => { b.textContent = "Copiar e-mail"; }, 2000);
      } else {
        status.textContent = "Não foi possível copiar. Selecione o e-mail acima: " + v;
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

  const about = [
    "Olá, meu nome é Uanderson, mas você provavelmente me conhece por Wanders, sou criador de conteúdo de Minecraft há anos e faço de tudo atualmente.",
    "Eu comecei a criar conteúdo pra Minecraft roubando o [Dramatic Skys](https://modrinth.com/project/2YyNMled) do [thebaum64](https://modrinth.com/user/Xo0jrwzO) e do [Vanilla Tweaks](https://vanillatweaks.net/picker/resource-packs/) quando criança sem nem fazer ideia do que era licença, hoje construo minhas próprias coisas totalmente sozinho",
    "Aqui algumas coisas sobre mim que talvez você queira saber:\n- Minha comida favorita é lasanha e mousse de maracujá\n- Minha bebida favorita é suco de tamarindo\n- Meu aniversário é dia 23 de dezembro (eu sei péssima data)\n- Meu país de origem é o Brasil e minha língua nativa é português mas busco aprender novas línguas\n- Minha música favorita é [Me And Your Mama](https://open.spotify.com/track/0NkkbKSzQ50mAoSUbQpgLw) de [Childish Gambino](https://open.spotify.com/artist/73sIBHcqh3Z3NyqHKZ7FOL)\n- Meu jogo favorito obviamente é Minecraft mas o segundo sem dúvidas é Brawl Stars\n- Meu YouTuber favorito é o [@viniccius13](https://youtube.com/@viniccius13)\n- Minha maior inspiração no Minecraft é o eterno [@Technoblade](https://youtube.com/@technoblade)\n- Quando eu nem sabia como fazer resource packs o [JNNGL](https://github.com/JNNGL) na minha visão era o cara mais foda das criações de vanilla shaders e até hoje espero ele postar alguma novidade",
    "Bom, é isso, muito obrigado por ler!"
  ].join("\n\n");
  const md = (text) => {
    const out = [];
    const re = /\[([^\]]+)\]\(([^)]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push([text.slice(last, m.index), "c"]);
      out.push([m[1], "a", m[2]]);
      last = re.lastIndex;
    }
    if (last < text.length) out.push([text.slice(last), "c"]);
    return out;
  };
  const code = [
    ["#version 150", "k"], ["\n\n"],
    ["uniform ", "k"], ["sampler2D", "t"], [" colortex0;\n"],
    ["in ", "k"], ["vec2", "t"], [" texcoord;\n"],
    ["out ", "k"], ["vec4", "t"], [" fragColor;\n\n"],
    ["const ", "k"], ["vec3", "t"], [" TINT = "], ["vec3", "t"], ["("], ["0.34", "n"], [", "], ["0.10", "n"], [", "], ["0.50", "n"], [");\n\n"],
    ["/*\n", "c"], ...md(about), ["\n*/", "c"], ["\n\n"],
    ["void ", "k"], ["main", "f"], ["() {\n    "],
    ["vec3", "t"], [" col = "], ["texture", "f"], ["(colortex0, texcoord).rgb;\n    col = "],
    ["mix", "f"], ["(col, TINT, "], ["0.15", "n"], [");\n    fragColor = "],
    ["vec4", "t"], ["(col, "], ["1.00", "n"], [");\n}"]
  ];
  const total = code.reduce((n, [s]) => n + s.length, 0);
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
    const reserve = () => {
      render(total);
      pre.style.minHeight = "";
      pre.style.minHeight = pre.offsetHeight + "px";
      out.innerHTML = "";
    };
    if (reduce || !("IntersectionObserver" in window)) {
      render(total);
    } else {
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        reserve();
        let n = 0;
        const step = () => {
          n += 5;
          render(Math.min(n, total));
          if (n < total) setTimeout(step, 22);
        };
        step();
      }, { threshold: 0.3 });
      io.observe(out);
    }
  }
})();
