/* محرك الألعاب المشترك: سحب وإفلات باللمس والفأرة، ضغط مطوّل، أصوات، احتفال، راشد */
(function () {
  const G = window.G = {};

  /* ---------- الأصوات (تُولَّد داخل الصفحة) ---------- */
  let ctx = null; G.muted = store.get("muted", false);
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return ctx; }
  function tone(f, t0, d, type = "sine", v = 0.18) {
    const c = ac(); if (!c || G.muted) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(c.destination);
    const s = c.currentTime + t0; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + 0.02); g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.start(s); o.stop(s + d + 0.05);
  }
  G.sfx = {
    ok() { tone(660, 0, .18); tone(880, .12, .25); },
    no() { tone(220, 0, .22, "triangle", .14); },
    pick() { tone(520, 0, .07, "sine", .08); },
    drop() { tone(400, 0, .09, "sine", .1); },
    unlock() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .3, "triangle", .15)); },
    win() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35, "triangle", .16)); },
    pop() { tone(300, 0, .12, "square", .05); }
  };
  G.muteButton = function (host) {
    const b = el("button", { class: "iconbtn", type: "button", "aria-label": "الصوت" }, G.muted ? "🔇" : "🔊");
    b.onclick = () => { G.muted = !G.muted; store.set("muted", G.muted); b.textContent = G.muted ? "🔇" : "🔊"; if (!G.muted) G.sfx.pick(); };
    host.append(b); return b;
  };

  /* ---------- راشد وفقاعة الكلام ---------- */
  G.rashid = function (host) {
    const img = el("img", { class: "rashid-img", src: "../assets/img/rashid-present.webp", alt: "راشد" });
    const bub = el("div", { class: "bubble", role: "status", "aria-live": "polite" });
    const box = el("div", { class: "rashid" }, bub, img);
    host.append(box);
    return {
      say(text, mood = "present") {
        img.src = "../assets/img/rashid-" + mood + ".webp";
        bub.textContent = text; bub.classList.remove("in"); void bub.offsetWidth; bub.classList.add("in");
        img.classList.remove("hop"); void img.offsetWidth; img.classList.add("hop");
      }
    };
  };

  /* ---------- الاحتفال ---------- */
  G.confetti = function (ms = 2600) {
    const cv = el("canvas", { class: "confetti" }); document.body.append(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, c = cv.getContext("2d");
    const cols = ["#F5BE5C", "#E88B35", "#238DB8", "#32966B", "#ffffff", "#C2493D"];
    const P = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.random() * cols.length | 0] }));
    const t0 = performance.now();
    (function f(t) {
      c.clearRect(0, 0, W, H);
      P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); c.restore(); });
      if (t - t0 < ms) requestAnimationFrame(f); else cv.remove();
    })(t0);
  };

  /* ---------- السحب والإفلات (لمس + فأرة + بديل بالنقر) ----------
     opts: { targets: () => [عناصر الهدف], accept(target) => true/false, onDrop(target), onReject(target) }
     النقر على العنصر: إن كان له هدف واحد يُفلت عليه مباشرة، وإلا يُحدَّد ثم يُنقر على الهدف. */
  let selected = null;
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".pickme"); if (t && selected) selected.attempt(t); });
  G.draggable = function (node, opts) {
    node.classList.add("drag"); node.setAttribute("tabindex", "0"); node.setAttribute("role", "button");
    let sx, sy, moved = false, active = false, pid = null;
    const tgs = () => (opts.targets() || []).filter(t => t && t.isConnected);
    function hit(x, y) { return tgs().find(t => { const r = t.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }); }
    function back() { node.style.transition = "transform .25s"; node.style.transform = ""; setTimeout(() => node.style.transition = "", 260); }
    function attempt(t) {
      clearSel();
      if (!t) { back(); return; }
      if (!opts.accept || opts.accept(t)) { G.sfx.drop(); node.style.transform = ""; opts.onDrop && opts.onDrop(t, node); }
      else { G.sfx.no(); node.classList.add("shake"); setTimeout(() => node.classList.remove("shake"), 450); back(); opts.onReject && opts.onReject(t, node); }
    }
    node.addEventListener("pointerdown", e => {
      if (node.classList.contains("used")) return;
      active = true; moved = false; sx = e.clientX; sy = e.clientY; pid = e.pointerId;
      node.setPointerCapture(pid); ac();
    });
    node.addEventListener("pointermove", e => {
      if (!active) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 8) { moved = true; node.classList.add("dragging"); G.sfx.pick(); }
      if (moved) {
        node.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
        const t = hit(e.clientX, e.clientY); tgs().forEach(x => x.classList.toggle("over", x === t));
      }
    });
    const end = e => {
      if (!active) return; active = false; node.classList.remove("dragging");
      tgs().forEach(x => x.classList.remove("over"));
      if (moved) attempt(hit(e.clientX, e.clientY));
      else tap();
    };
    node.addEventListener("pointerup", end);
    node.addEventListener("pointercancel", () => { active = false; node.classList.remove("dragging"); back(); });
    node.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    function tap() {
      const t = tgs();
      if (t.length === 1) { attempt(t[0]); return; }
      clearSel(); selected = { node, attempt }; node.classList.add("sel"); G.sfx.pick();
      t.forEach(x => x.classList.add("pickme"));
    }
    function clearSel() { document.querySelectorAll(".pickme").forEach(x => x.classList.remove("pickme")); if (selected) selected.node.classList.remove("sel"); selected = null; }
  };

  /* ضغط مطوّل */
  G.holdable = function (node, onDown, onUp) {
    node.addEventListener("pointerdown", e => { node.setPointerCapture(e.pointerId); ac(); onDown(); });
    const up = () => onUp(); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
    node.addEventListener("keydown", e => { if (e.key === "Enter") { onDown(); setTimeout(onUp, 600); } });
    node.setAttribute("tabindex", "0"); node.setAttribute("role", "button");
  };

  /* بطاقات الدليل: تُسحب إلى خانة الدليل (أو تُنقر) */
  G.evidence = function (host, s, done) {
    const slot = el("div", { class: "slot", "aria-label": "خانة الدليل" }, el("span", {}, s.slotText || "اسحب البطاقة المناسبة إلى هنا"));
    const cards = el("div", { class: "cards" });
    const fb = el("div", { class: "fb", hidden: "" });
    let tries = 0, solved = false;
    host.append(el("div", { class: "qline" }, el("h3", {}, s.prompt), listenBtn(s.prompt + "، " + s.options.join("، "))), slot, cards, fb);
    s.options.forEach((o, j) => {
      const c = el("div", { class: "ecard" }, o);
      cards.append(c);
      G.draggable(c, {
        targets: () => solved ? [] : [slot],
        accept: () => { tries++; return j === s.correct; },
        onDrop: () => {
          solved = true; slot.innerHTML = ""; c.classList.add("used", "placed"); slot.append(c); slot.classList.add("ok");
          fb.className = "fb ok"; fb.textContent = s.ok; fb.hidden = false; G.sfx.ok(); done(tries === 1);
        },
        onReject: () => { fb.className = "fb no"; fb.textContent = s.no; fb.hidden = false; s.onWrong && s.onWrong(); }
      });
    });
  };
})();
