// محرك مشترك لأنشطة المسارات وتقييماتها
const L3 = "أبجد";
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v; else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  }
  kids.flat().forEach(k => k != null && e.append(k.nodeType ? k : document.createTextNode(k)));
  return e;
}
function listenBtn(text) { return el("button", { class: "listen", type: "button", onclick: () => speakAr(text) }, "🔊 اسمع"); }

/* سؤال اختيار من متعدد مع تغذية فورية ومحاولة جديدة (للنشاط) */
function choiceStep(box, s, done) {
  const fb = el("div", { class: "fb", hidden: "" });
  const opts = el("div", { class: "opts" });
  let solved = false, tries = 0;
  s.options.forEach((o, j) => {
    const b = el("button", { class: "opt" }, el("span", { class: "k" }, L3[j]), el("span", {}, o));
    b.onclick = () => {
      if (solved) return; tries++;
      opts.querySelectorAll(".opt").forEach(x => x.classList.remove("wrong"));
      if (j === s.correct) {
        solved = true; b.classList.add("right"); fb.className = "fb ok"; fb.textContent = s.ok; fb.hidden = false; done(tries === 1);
      } else { b.classList.add("wrong"); fb.className = "fb no"; fb.textContent = s.no; fb.hidden = false; }
    };
    opts.append(b);
  });
  box.append(el("div", { class: "row", style: "justify-content:space-between" }, el("h3", { style: "margin:.2em 0" }, s.prompt), listenBtn(s.prompt + "، " + s.options.join("، "))), opts, fb);
}

/* تقييم مسار: 5 أسئلة، التغذية بعد التسليم */
function runAssessment(root, cfg) {
  const ans = Array(cfg.questions.length).fill(null);
  root.innerHTML = "";
  root.append(el("div", { class: "card" },
    el("span", { class: "pill" }, "تقييم المسار"),
    el("h2", { style: "margin:.3em 0" }, cfg.title),
    el("p", { class: "muted" }, "أجب عن الأسئلة الخمسة، ثم اضغط «تسليم». تظهر النتيجة والتفسير بعد التسليم."),
  ));
  const list = el("div");
  cfg.questions.forEach((q, i) => {
    const opts = el("div", { class: "opts" });
    q.options.forEach((o, j) => {
      const b = el("button", { class: "opt" }, el("span", { class: "k" }, L3[j]), el("span", {}, o));
      b.onclick = () => { if (root.dataset.done) return; ans[i] = j; opts.querySelectorAll(".opt").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); };
      opts.append(b);
    });
    list.append(el("div", { class: "card", style: "margin-top:14px", id: "aq" + i },
      el("div", { class: "row", style: "justify-content:space-between" }, el("b", {}, `السؤال ${i + 1}`), listenBtn(q.stem + "، " + q.options.join("، "))),
      el("p", { style: "font-family:Cairo;font-weight:700;font-size:21px;margin:.3em 0" }, q.stem), opts, el("div", { class: "fb", hidden: "" })));
  });
  const msg = el("p", { class: "notice", hidden: "" });
  const submit = el("button", { class: "btn gold", "data-next": "" }, "تسليم التقييم ✓");
  root.append(list, el("div", { class: "card", style: "margin-top:14px" }, el("div", { class: "row" }, submit), msg));
  const result = el("div"); root.append(result);

  submit.onclick = () => {
    const miss = ans.map((a, i) => a === null ? i + 1 : null).filter(Boolean);
    if (miss.length) { msg.hidden = false; msg.textContent = `أجب عن السؤال: ${miss.join("، ")} قبل التسليم.`; return; }
    msg.hidden = true; root.dataset.done = "1"; submit.disabled = true;
    let score = 0; const wrong = [];
    cfg.questions.forEach((q, i) => {
      const card = document.getElementById("aq" + i), ok = ans[i] === q.correct;
      if (ok) score++; else wrong.push(i);
      card.querySelectorAll(".opt").forEach((b, j) => { b.classList.remove("sel"); if (j === q.correct) b.classList.add("right"); else if (j === ans[i]) b.classList.add("wrong"); });
      const fb = card.querySelector(".fb"); fb.hidden = false; fb.className = "fb " + (ok ? "ok" : "no");
      fb.textContent = ok ? "أحسنت! " + q.ok : "راجع الدليل: " + q.no;
    });
    const ready = score >= 4, critical = wrong.filter(i => cfg.critical.includes(i + 1));
    const rec = { path: cfg.id, date: new Date().toISOString(), score, ready, wrong: wrong.map(i => i + 1), critical: critical.map(i => i + 1) };
    const log = store.get("path-log", []); log.push(rec); store.set("path-log", log); store.set(cfg.id + "-result", rec);
    const head = ready
      ? (wrong.length ? "أنت جاهز للمختبر المشترك، مع مراجعة قصيرة لما أخطأت فيه." : "رائع! أنت جاهز للمختبر المشترك.")
      : "تحتاج إلى مراجعة قبل اللغز الكبير. راجع المحطة المقترحة ثم جرّب سؤالًا جديدًا.";
    const box = el("div", { class: "card", style: "margin-top:16px;border-top:6px solid var(--accent)" },
      el("div", { class: "row", style: "align-items:baseline" }, el("span", { class: "score", style: "font:900 56px Cairo;color:var(--navy)" }, score), el("span", { class: "muted" }, "من 5")),
      el("p", { style: "font-weight:700" }, head));
    if (critical.length) box.append(el("p", { class: "notice" }, "تنبيه: أخطأت في سؤال أساسي للهدف (" + critical.map(i => "السؤال " + (i + 1)).join("، ") + "). راجعه قبل الانتقال إن سمح الوقت."));
    if (wrong.length) {
      box.append(el("h3", {}, "مراجعة موجّهة"));
      wrong.forEach(i => {
        const r = cfg.review[i];
        const wrap = el("div", { class: "card", style: "margin:10px 0;box-shadow:none;border:2px dashed var(--line)" });
        wrap.append(el("p", { style: "margin:0 0 8px" }, "راجع: " + r.where));
        if (r.go) wrap.append(el("button", { class: "btn small ghost", onclick: () => cfg.goReview(r.go) }, "افتح المحطة للمراجعة"), " ");
        const tryBtn = el("button", { class: "btn small" }, "سؤال مراجعة جديد");
        tryBtn.onclick = () => {
          tryBtn.remove();
          const pq = r.parallel, area = el("div");
          choiceStep(area, { prompt: pq.stem, options: pq.options, correct: pq.correct, ok: "أحسنت! " + pq.fb, no: "راجع الدليل: " + pq.fb }, first => {
            const plog = store.get("parallel-log", []); plog.push({ path: cfg.id, q: i + 1, firstTry: first, date: new Date().toISOString() }); store.set("parallel-log", plog);
          });
          wrap.append(area);
        };
        wrap.append(tryBtn); box.append(wrap);
      });
      box.append(el("p", { class: "muted" }, "ملاحظة: سؤال المراجعة لا يغيّر درجة محاولتك الأولى."));
    }
    box.append(el("div", { class: "row", style: "margin-top:14px" },
      el("a", { class: "btn", "data-next": "", href: "../lab/" }, "إلى المختبر المشترك ←"),
      SITE.bookUrl ? el("a", { class: "btn ghost", href: SITE.bookUrl }, "ارجع للكتاب: صفحة 30") : el("span", { class: "muted" }, "ثم عد إلى كتابك: صفحة 30")));
    result.innerHTML = ""; result.append(box); box.scrollIntoView({ behavior: "smooth" });
  };
}

/* دليل المسار: الفاقد التعليمي، الاستراتيجية، التقنية، دور المعلم والتلميذ */
function pathGuide(g) {
  const d = el("details", { class: "guide" });
  d.append(el("summary", {}, "📘 دليل المسار: ماذا سأتعلم؟ وكيف؟"),
    el("table", {}, el("thead", {}, el("tr", {}, el("th", {}, "ما سأتعلمه في هذا المسار"), el("th", {}, "الهدف"))),
      el("tbody", {}, g.rows.map(r => el("tr", {}, el("td", {}, r[0]), el("td", {}, r[1]))))),
    el("div", { class: "guide-grid" },
      el("div", {}, el("b", {}, "الاستراتيجية"), g.strategy),
      el("div", {}, el("b", {}, "التقنية"), g.tech),
      el("div", {}, el("b", {}, "دور التلميذ"), g.student),
      el("div", {}, el("b", {}, "دور المعلم"), g.teacher)));
  return d;
}
