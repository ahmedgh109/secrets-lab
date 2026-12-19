/* مختبر التحوّلات الغامضة – واجهة الهدف المشتركة */
const app = document.getElementById("app"), hud = document.getElementById("hud"), sheet = document.getElementById("sheet");
const IMG = n => "../assets/img/" + n + ".webp";
G.muteButton(document.getElementById("mute"));
const R = G.rashid(document.body);
const AB = ["أ", "ب"];

/* ===== المحطات الثلاث ===== */
const ST = {
  1: { icon: "📄", name: "لغز الورق", key: "paper", color: "#C2493D",
       A: { t: "تمزيق الورق", b: "ورقة كاملة", a: "قطع ورق صغيرة" }, B: { t: "احتراق الورق (محاكاة)", b: "ورقة كاملة", a: "رماد ودخان" },
       btnA: "مزّق وأحرِق",
       q: "كلا الورقتين تغيّرت. في أي مشهد تكوّنت مادة جديدة؟", correct: 1,
       cards: ["القطع الصغيرة ما زالت ورقًا: لها اللون نفسه والملمس نفسه، ويمكن الكتابة عليها.", "بقي رماد رمادي هش، وتصاعدت غازات جديدة. الرماد ليس ورقًا: لا يمكن الكتابة عليه ولا طيّه."],
       ev: { prompt: "ما الدليل على تكوّن مادة جديدة؟", options: ["تكوّن رماد وغازات جديدة في المشهد (ب)", "صغر حجم قطع الورق", "تغيّر شكل الورق في المشهدين"], correct: 0,
             ok: "صحيح! الدليل هو المواد الجديدة، وليس مجرد صغر الورقة.", no: "كلاهما غيّر شكله؛ أي بطاقة تثبت مادة جديدة؟" },
       safe: "الاحتراق هنا محاكاة رقمية. لا تقترب من النار، ولا تجرّب الحرق." },
  2: { icon: "🫧", name: "لغز الفقاعات", key: "gas", color: "#238DB8",
       A: { t: "فتح مشروب غازي", b: "قارورة مغلقة", a: "فقاعات في الكأس" }, B: { t: "خلط الخل وبيكربونات الصوديوم (محاكاة)", b: "خل ومسحوق منفصلان", a: "رغوة وفقاعات" },
       btnA: "افتح واخلط",
       q: "في الكأسين فقاعات. في أي مشهد تكوّن غاز جديد؟", correct: 1,
       cards: ["غاز ثاني أكسيد الكربون كان مذابًا في المشروب قبل فتحه، وخرج على شكل فقاعات عند الفتح.", "لم يكن الغاز موجودًا في الخل ولا في المسحوق؛ تكوّن غاز ثاني أكسيد الكربون الجديد عند امتزاجهما."],
       ev: { prompt: "ما الدليل على تكوّن غاز جديد؟", options: ["تكوّن الغاز نتيجة التفاعل في المشهد (ب)", "ظهور الفقاعات في الكأسين", "وجود الغاز في المشروب قبل فتحه"], correct: 0,
             ok: "صحيح! المهم مصدر الغاز، لا رؤية الفقاعات وحدها.", no: "اقرأ البطاقتين: غاز موجود من قبل، مقابل غاز ناتج جديد." },
       safe: "الخلط هنا محاكاة رقمية. لا تخلط المواد في قارورة مغلقة، ولا تجرّب ذلك في المنزل دون معلم." },
  3: { icon: "🎨", name: "لغز اللون", key: "col", color: "#8E5BB8",
       A: { t: "ملوّن في الماء", b: "ماء صافٍ", a: "ماء أزرق" }, B: { t: "تسخين السكر حتى الكرملة (محاكاة)", b: "سكر أبيض", a: "سائل بني" },
       btnA: "أضف وسخّن",
       q: "تغيّر اللون في المشهدين. في أي مشهد تكوّنت مواد جديدة؟", correct: 1,
       cards: ["الصبغة الزرقاء كانت موجودة، وانتشرت بين جزيئات الماء دون أن تتكوّن مادة جديدة.", "عند تسخين السكر حتى الكرملة تكوّنت مواد جديدة بنية، لها طعم ورائحة مختلفان عن السكر."],
       ev: { prompt: "ما الدليل على تكوّن مواد جديدة؟", options: ["تكوّن مواد جديدة عند الكرملة في المشهد (ب)", "تغيّر اللون في المشهدين", "انتشار اللون الموجود في الماء"], correct: 0,
             ok: "صحيح! قد يتغيّر اللون بسبب الانتشار أو المزج؛ التحقق من مادة جديدة هو الفيصل.", no: "لا تعتمد على اللون فقط؛ اقرأ نتيجة الفحص في البطاقتين." },
       safe: "التسخين هنا محاكاة رقمية. السكر المذاب ساخن جدًا ويحرق الجلد؛ لا تسخّنه بنفسك." }
};
const prog = store.get("lab-progress", { done: [], first: {}, predict: {}, choice: {}, nb: null, summary: false });
const save = () => store.set("lab-progress", prog);
let MODE = null, cur = null, sceneReady = false, found = {};
const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

function paintStamps() {
  const s = document.getElementById("stamps"); s.innerHTML = "";
  [1, 2, 3].forEach(n => s.append(el("span", { class: "lock" + (prog.done.includes(n) ? " open" : ""), title: ST[n].name }, prog.done.includes(n) ? "✓" : ST[n].icon)));
  const g = store.get("goal-result", null);
  s.append(el("span", { class: "lock" + (g ? " open" : ""), title: "التحدي النهائي" }, g ? "★" + g.score : "🏆"));
}
paintStamps();

/* ===== خريطة الرحلة ===== */
function stageOf() {
  if (prog.done.length < 3) return 0;
  if (!prog.nb) return 1;
  if (!prog.summary) return 2;
  return 3;
}
function journey() {
  const s = stageOf(), names = ["المحطات الثلاث", "دفتر أدلتي", "ماذا اكتشفنا؟", "التحدي النهائي"], ic = ["🔬", "📓", "💡", "🏆"];
  return el("div", { class: "journey" }, names.map((t, i) => el("div", { class: "jstep" + (i < s ? " done" : i === s ? " cur" : "") },
    el("b", {}, i < s ? "✓" : ic[i]), el("span", {}, t))));
}

/* ===== شاشة البداية ===== */
function start() {
  leaveAR(); app.innerHTML = ""; toTop();
  const s = stageOf();
  const go = [() => chooseMode(), notebook, summary, challengeIntro][s];
  const label = ["ابدأ المحطات", "افتح دفتر أدلتي", "ماذا اكتشفنا؟", "ابدأ التحدي النهائي"][s];
  app.append(el("section", { class: "panel" },
    el("div", { class: "labhero" }, el("img", { src: IMG("lab/shared-lab"), alt: "مدخل مختبر التحوّلات الغامضة" }),
      el("div", { class: "labhero-t" }, el("span", { class: "pill" }, "الهدف المشترك لجميع المسارات"), el("h1", {}, "مختبر التحوّلات الغامضة"))),
    el("p", { style: "font-size:20px" }, "وصلنا جميعًا إلى المختبر المشترك! سنقارن بين تغيّرات تبدو متشابهة، ونبحث عن دليل يوضّح: هل تكوّنت مادة جديدة؟"),
    el("div", { class: "goalbox" }, el("span", { class: "big" }, "🎯"), el("div", {}, el("b", {}, "هدفنا"), el("div", {}, "أن نميّز التغيّر الفيزيائي من الكيميائي بالدليل: ثلاثة ألغاز صحيحة من أربعة في التحدي النهائي."))),
    journey(),
    s === 0 ? modeChoice() : el("div", { class: "row", style: "justify-content:center;margin-top:12px" }, el("button", { class: "btn bigbtn", "data-next": "", onclick: go }, label + " ←")),
    el("div", { class: "row", style: "justify-content:center;gap:8px;margin-top:10px" },
      el("a", { class: "btn small ghost", href: "../markers/lab-cards.pdf", target: "_blank" }, "🖨️ بطاقات الألغاز (PDF)"),
      el("a", { class: "btn small ghost", href: "worksheet.pdf", target: "_blank" }, "📓 دفتر أدلة راشد للطباعة (PDF)"),
      el("a", { class: "btn small ghost", href: "https://mywebar.com/p/Project_4_68b073txvq", target: "_blank", rel: "noopener" }, "🧊 المختبر ثلاثي الأبعاد (MyWebAR)"),
      s > 0 ? el("button", { class: "btn small ghost", onclick: chooseMode }, "↺ أعد زيارة المحطات") : ""),
    pathGuide({
      rows: [["الهدف المشترك", "أن يميّز التلميذ التغيّر الفيزيائي من التغيّر الكيميائي في أمثلة محسوسة، ويستند إلى دليل تكوّن مادة جديدة."], ["لغز الورق", "أن يقارن بين تمزيق الورق واحتراقه، ويحدد الدليل على المادة الجديدة."], ["لغز الفقاعات", "أن يميّز غازًا كان موجودًا من غاز تكوّن بالتفاعل."], ["لغز اللون", "أن يميّز تغيّر اللون بالانتشار من تكوّن مواد جديدة."]],
      strategy: "الاستقصاء الموجّه القائم على الأدلة: توقّع ← لاحظ قبل وبعد ← قرّر ← اكشف بطاقة الدليل ← اختر الدليل وصحّح.",
      tech: "واقع معزز على الويب: مجسمان فوق كل بطاقة لغز مطبوعة يتغيّران أمام التلميذ، مع صور «قبل وبعد» وبطاقات نتائج، وبديل دون كاميرا بالمهام نفسها.",
      student: "يتوقع، ويشغّل التغيّر ويحرّك البطاقة ليرى المجسمين من كل الجهات، ويقرر ثم يتحقق من بطاقة الدليل، ثم يحل التحدي النهائي مستقلًا.",
      teacher: "يتأكد من تشغيل الكاميرا وسلامة التنقل، ويسأل: «ما الفرق؟ هل يكفي ما شاهدت؟ أين الدليل؟»، ويسجل نوع الخطأ منفصلًا عن الدرجة."
    })));
  R.say(["أهلًا بك في المختبر المشترك! جهّز بطاقات الألغاز الثلاث.", "أنهيت المحطات! سجّل أدلتك في الدفتر.", "لنلخّص ما اكتشفناه.", "حان وقت التحدي النهائي!"][s], "wave");
}
function modeChoice() {
  return el("div", { class: "choice2" },
    el("button", { class: "btn", onclick: () => enterAR() }, "📷 ابدأ بالواقع المعزز", el("small", {}, "وجّه الكاميرا إلى بطاقة اللغز")),
    el("button", { class: "btn ghost", onclick: () => enter2D() }, "🖼️ بديل دون كاميرا", el("small", {}, "المشاهد والمهام نفسها بالصور")));
}
function chooseMode() {
  leaveAR(); app.innerHTML = ""; toTop();
  app.append(el("section", { class: "panel" }, el("h2", {}, "كيف تفتح المختبر المعزز؟"),
    el("ol", { class: "howto" }, el("li", {}, "اطبع بطاقات الألغاز الثلاث أو اعرضها على شاشة أخرى."), el("li", {}, "اضغط «ابدأ بالواقع المعزز» واسمح باستخدام الكاميرا."), el("li", {}, "وجّه الكاميرا إلى بطاقة اللغز كلها."), el("li", {}, "اضغط «قبل» و«بعد»، ثم اكشف الدليل.")),
    el("p", { class: "muted" }, "إذا لم تُفتح الكاميرا، اختر البديل دون كاميرا أو اطلب مساعدة المعلم. لا نحفظ أي صورة من الكاميرا."),
    modeChoice(),
    el("div", { class: "notice", style: "margin-top:12px" }, "🧊 تجربة إضافية: ", el("a", { href: "https://mywebar.com/p/Project_4_68b073txvq", target: "_blank", rel: "noopener" }, "المختبر ثلاثي الأبعاد على MyWebAR"), " — امسح رمز بطاقة «المختبر ثلاثي الأبعاد» فتظهر الألغاز الثلاثة فوقه، واضغط «قبل ⇄ بعد».")));
}

/* ===== الدخول إلى الكاميرا ===== */
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
async function enterAR() {
  app.innerHTML = ""; app.append(el("section", { class: "panel" }, el("h2", {}, "نجهّز الكاميرا…"), el("p", { class: "muted" }, "إن ظهر طلب إذن الكاميرا فاضغط «سماح». لا نحفظ أي صورة.")));
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("nocam");
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); s.getTracks().forEach(t => t.stop());
  } catch (e) { return camDenied(); }
  try {
    if (!window.AFRAME) await loadScript("../assets/vendor/aframe-v1.4.2.min.js");
    if (!window.MINDAR) await loadScript("../assets/vendor/mindar-image-aframe.prod.js");
  } catch (e) { return camDenied("تعذّر تحميل مكتبة الواقع المعزز. تأكد من الاتصال بالإنترنت."); }
  MODE = "ar"; buildScene(); initARControls(); initGrab();
  document.body.classList.add("ar"); document.documentElement.classList.add("ar"); app.hidden = true; hud.hidden = false;
  openStation(nextStation() || 1);
}
function camDenied(msg) {
  app.innerHTML = "";
  app.append(el("section", { class: "panel" }, el("h2", {}, "لم نتمكن من تشغيل الكاميرا"),
    el("p", {}, msg || "يبدو أن إذن الكاميرا مرفوض أو أن الجهاز لا يدعمها. اسمح للكاميرا من إعدادات المتصفح ثم حاول مجددًا، أو أكمل المهام نفسها بالبديل دون كاميرا."),
    el("div", { class: "row" }, el("button", { class: "btn", "data-next": "", onclick: () => enter2D() }, "🖼️ أكمل بالبديل دون كاميرا"), el("button", { class: "btn ghost", onclick: enterAR }, "حاول مجددًا"))));
  R.say("لا بأس، البديل يعطيك المهام نفسها.", "present");
}
function enter2D() { leaveAR(); MODE = "2d"; openStation(nextStation() || 1); }
const nextStation = () => [1, 2, 3].find(n => !prog.done.includes(n)) || null;
function leaveAR() {
  if (sceneReady) { try { document.querySelector("a-scene").systems["mindar-image-system"].stop(); } catch (e) {}
    try { document.querySelectorAll("video").forEach(v => { v.srcObject && v.srcObject.getTracks().forEach(t => t.stop()); v.remove(); }); } catch (e) {}
    const w = document.getElementById("arwrap"); w && w.remove(); sceneReady = false; }
  if (MODE === "ar") MODE = null;
  document.body.classList.remove("ar"); document.documentElement.classList.remove("ar"); document.body.removeAttribute("style");
  hud.hidden = true; document.getElementById("arctrl").hidden = true; document.getElementById("arhint").hidden = true; app.hidden = false;
}

/* ===== مشهد A-Frame: مجسمان لكل لغز ===== */
const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
function bubbles(cls, n, r, y0, y1, x = 0) {
  return Array.from({ length: n }, (_, i) => `<a-sphere class="${cls}" radius="${rnd(.012, .022)}" color="#ffffff" opacity=".85" scale="0 0 0" position="${(x + (Math.random() - .5) * r).toFixed(2)} ${y0} ${((Math.random() - .5) * r).toFixed(2)}" data-y0="${y0}" data-y1="${y1}" data-d="${i * 160}"></a-sphere>`).join("");
}
function buildScene() {
  if (sceneReady) return; sceneReady = true;
  const glass = (r, h, x, extra = "") => `<a-cylinder radius="${r}" height="${h}" position="${x} ${h / 2} 0" color="#e8f4fa" opacity=".3" open-ended="true" side="double" ${extra}></a-cylinder>`;
  const MODELS = {
    1: `<a-entity position=".36 0 0">
          <a-plane id="pA1" width=".46" height=".34" rotation="-90 0 0" position="0 .012 0" color="#f2d46b" side="double"></a-plane>
          ${[[-.12, -.08, 20], [.1, -.1, -35], [-.05, .1, 60], [.13, .08, -10], [0, 0, 80]].map(([x, z, r], i) => `<a-plane class="pc1" width=".17" height=".13" rotation="-90 ${r} 0" position="0 .014 0" data-to="${x} ${.014 + i * .002} ${z}" color="#f2d46b" side="double" scale="0 0 0"></a-plane>`).join("")}
        </a-entity>
        <a-entity position="-.36 0 0">
          <a-plane id="pB1" width=".46" height=".34" rotation="-90 0 0" position="0 .012 0" material="color:#f2d46b;side:double"></a-plane>
          <a-sphere id="glow1" radius=".2" position="0 .1 0" material="color:#ff8a2a;emissive:#ff6a00;opacity:0;transparent:true"></a-sphere>
          <a-entity id="ash1" scale="0 0 0">${[[0, 0], [.08, .04], [-.07, .05], [.03, -.07], [-.05, -.05], [.09, -.03]].map(([x, z]) => `<a-cone radius-bottom="${rnd(.04, .07)}" radius-top=".005" height="${rnd(.04, .08)}" position="${x} .03 ${z}" color="#4a4a4a"></a-cone>`).join("")}</a-entity>
          ${[0, 1, 2, 3].map(i => `<a-sphere class="smoke1" radius="${rnd(.05, .08)}" position="${rnd(-.05, .05)} .1 ${rnd(-.05, .05)}" material="color:#9a9a9a;opacity:0;transparent:true" data-d="${i * 450}"></a-sphere>`).join("")}
        </a-entity>`,
    2: `<a-entity position=".36 0 0">
          ${glass(.1, .5, 0)}<a-cylinder radius=".09" height=".4" position="0 .2 0" color="#d6f0fb" opacity=".7"></a-cylinder>
          <a-cylinder id="cap2" radius=".045" height=".05" position="0 .53 0" color="#C2493D"></a-cylinder>
          ${bubbles("bubA", 10, .12, .03, .42)}
        </a-entity>
        <a-entity position="-.36 0 0">
          ${glass(.16, .42, 0)}<a-cylinder radius=".15" height=".18" position="0 .09 0" color="#eef7fb" opacity=".8"></a-cylinder>
          <a-cone id="powder2" radius-bottom=".08" radius-top=".01" height=".08" position=".27 .04 0" color="#ffffff"></a-cone>
          <a-entity id="foam2" scale="1 0 1" position="0 .18 0">${Array.from({ length: 14 }, (_, i) => `<a-sphere radius="${rnd(.03, .05)}" position="${(Math.cos(i * 2.1) * rnd(0, .11)).toFixed(2)} ${rnd(0, .18)} ${(Math.sin(i * 2.1) * rnd(0, .11)).toFixed(2)}" color="#ffffff" opacity=".95"></a-sphere>`).join("")}</a-entity>
          ${bubbles("bubB", 12, .2, .03, .4)}
        </a-entity>`,
    3: `<a-entity position=".36 0 0">
          ${glass(.15, .42, 0)}<a-cylinder radius=".14" height=".34" position="0 .17 0" color="#e4f5fc" opacity=".6"></a-cylinder>
          <a-sphere id="drop3" radius=".035" position="0 .62 0" color="#1e5fd6"></a-sphere>
          <a-cylinder id="cloud3" radius=".135" height=".33" position="0 .17 0" material="color:#2a6fe0;opacity:0;transparent:true" scale=".3 .3 .3"></a-cylinder>
        </a-entity>
        <a-entity position="-.36 0 0">
          <a-cylinder radius=".21" height=".12" position="0 .06 0" color="#e8f4fa" opacity=".35" open-ended="true" side="double"></a-cylinder>
          <a-circle radius=".2" rotation="-90 0 0" position="0 .005 0" color="#dfeef5"></a-circle>
          <a-circle id="heat3" radius=".26" rotation="-90 0 0" position="0 .002 0" material="color:#ff7a1a;emissive:#ff5a00;opacity:0;transparent:true"></a-circle>
          ${Array.from({ length: 10 }, (_, i) => `<a-box class="sug3" width=".045" height=".045" depth=".045" rotation="${rnd(0, 90)} ${rnd(0, 90)} 0" position="${(Math.cos(i * 2.4) * rnd(.02, .13)).toFixed(2)} ${rnd(.03, .07)} ${(Math.sin(i * 2.4) * rnd(.02, .13)).toFixed(2)}" color="#ffffff"></a-box>`).join("")}
          <a-cylinder id="car3" radius=".19" height=".05" position="0 .03 0" color="#b8651a" scale="0 0 0"></a-cylinder>
        </a-entity>`
  };
  const targets = [1, 2, 3].map(n => { const S = ST[n], k = S.key;
    const ph = (side, x) => `<a-entity position="${x} 0 .004">
        <a-plane width=".7" height=".6" color="#ffffff" material="shader:flat"></a-plane>
        <a-image id="pb${side}${n}" src="${IMG("lab/" + k + side + "-before")}" width=".66" height=".57" position="0 0 .002" material="transparent:true;opacity:1;shader:flat"></a-image>
        <a-image id="pa${side}${n}" src="${IMG("lab/" + k + side + "-after")}" width=".66" height=".57" position="0 0 .004" material="transparent:true;opacity:0;shader:flat"></a-image>
      </a-entity>`;
    return `<a-entity mindar-image-target="targetIndex: ${n - 1}" id="mk${n}">
      <a-entity rotation="90 0 0" position="0 -.16 0" scale=".62 .62 .62"><a-entity class="usr" id="usr${n}">
        <a-box width="1.5" height=".05" depth=".72" position="0 .025 .05" color="#a8754a" roughness=".9"></a-box>
        <a-entity position="0 .05 .05">${MODELS[n]}
          <a-image class="abl" src="#ablA" width=".2" height=".2" rotation="-90 0 0" position=".62 .03 .27"></a-image>
          <a-image class="abl" src="#ablB" width=".2" height=".2" rotation="-90 0 0" position="-.62 .03 .27"></a-image>
        </a-entity></a-entity>
        <a-entity position="0 .55 -.55" rotation="-58 0 0">
          <a-plane width="1.6" height=".78" color="${S.color}" material="shader:flat"></a-plane>
          ${ph("A", .4)}${ph("B", -.4)}
          <a-image id="lbl${n}" width=".5" height=".15" position="0 .47 .01" material="transparent:true;shader:flat"></a-image>
        </a-entity>
      </a-entity>
    </a-entity>`; }).join("");
  const html = `<div id="arwrap" style="position:fixed;inset:0;overflow:hidden;z-index:0">
  <a-scene mindar-image="imageTargetSrc: ../markers/lab-targets.mind; maxTrack: 1; uiLoading: no; uiScanning: no; uiError: no; filterMinCF: 0.0001; filterBeta: 0.001"
    color-space="sRGB" renderer="colorManagement: true; alpha: true" vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false" loading-screen="enabled:false" embedded>
    <a-assets><img id="ablA" src="${abLabel("أ", "#146B78")}"><img id="ablB" src="${abLabel("ب", "#E88B35")}"></a-assets>
    <a-entity light="type:ambient;intensity:1.1"></a-entity>
    <a-entity light="type:directional;intensity:.7" position="0 1 2"></a-entity>
    <a-camera position="0 0 0" look-controls="enabled: false" cursor="rayOrigin: mouse"></a-camera>
    ${targets}
  </a-scene></div>`;
  document.body.insertAdjacentHTML("beforeend", html);
  [1, 2, 3].forEach(n => {
    const m = document.getElementById("mk" + n);
    m.addEventListener("targetFound", () => { found[n] = true; status(); });
    m.addEventListener("targetLost", () => { found[n] = false; status(); });
  });
}
function abLabel(t, bg) {
  const c = document.createElement("canvas"); c.width = c.height = 200; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.beginPath(); x.arc(100, 100, 98, 0, 7); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(100, 100, 86, 0, 7); x.fill();
  x.fillStyle = "#fff"; x.font = "900 110px Cairo, Tajawal, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 100, 108);
  return c.toDataURL("image/png");
}
const $q = s => document.querySelector(s), $all = s => [...document.querySelectorAll(s)];
const LBL = {};
function makeLabel(text, bg) {
  const c = document.createElement("canvas"); c.width = 640; c.height = 200; const x = c.getContext("2d");
  x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(10, 10, 620, 180, 60) : x.rect(10, 10, 620, 180); x.fill();
  x.fillStyle = "#fff"; x.font = "800 92px Cairo, Tajawal, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl"; x.fillText(text, 320, 104);
  return c.toDataURL("image/png");
}
function setLabel(n, state) {
  if (!LBL.before) { LBL.before = makeLabel("قبل", "#146B78"); LBL.after = makeLabel("بعد", "#E88B35"); }
  const l = document.getElementById("lbl" + n); if (l) l.setAttribute("src", LBL[state]);
}
function anim(node, prop, to, dur = 900, extra = {}) { if (!node) return; node.removeAttribute("animation__" + prop.replace(/\W/g, "")); node.setAttribute("animation__" + prop.replace(/\W/g, ""), Object.assign({ property: prop, to, dur, easing: "easeInOutQuad" }, extra)); }
function bubOn(cls, on) {
  $all("." + cls).forEach(b => { b.removeAttribute("animation__rise"); b.removeAttribute("animation__sc");
    if (!on) { b.setAttribute("scale", "0 0 0"); return; }
    const p = b.getAttribute("position"); b.setAttribute("scale", "1 1 1");
    b.setAttribute("animation__rise", { property: "position", from: `${p.x} ${b.dataset.y0} ${p.z}`, to: `${p.x} ${b.dataset.y1} ${p.z}`, dur: 1400, delay: +b.dataset.d, loop: true, easing: "easeInQuad" }); });
}
const AR = {
  1: { before() { anim($q("#pA1"), "scale", "1 1 1", 300); $all(".pc1").forEach(p => { anim(p, "scale", "0 0 0", 300); anim(p, "position", "0 .014 0", 300); });
         anim($q("#pB1"), "scale", "1 1 1", 300); $q("#pB1").setAttribute("material", "color", "#f2d46b"); anim($q("#ash1"), "scale", "0 0 0", 300);
         anim($q("#glow1"), "material.opacity", 0, 200); $all(".smoke1").forEach(s => { s.removeAttribute("animation__up"); s.removeAttribute("animation__op"); s.setAttribute("material", "opacity", 0); }); },
       after() { anim($q("#pA1"), "scale", "0 0 0", 400); $all(".pc1").forEach(p => { anim(p, "scale", "1 1 1", 500); anim(p, "position", p.dataset.to, 900); });
         anim($q("#glow1"), "material.opacity", .75, 500); setTimeout(() => anim($q("#glow1"), "material.opacity", 0, 900), 1400);
         anim($q("#pB1"), "material.color", "#2b2b2b", 1400); setTimeout(() => anim($q("#pB1"), "scale", "0 0 0", 800), 1300); setTimeout(() => anim($q("#ash1"), "scale", "1 1 1", 900), 1300);
         $all(".smoke1").forEach(s => { const d = +s.dataset.d; s.setAttribute("animation__up", { property: "position", from: "0 .1 0", to: `${rnd(-.1, .1)} .8 ${rnd(-.1, .1)}`, dur: 2200, delay: d, loop: true, easing: "easeOutQuad" });
           s.setAttribute("animation__op", { property: "material.opacity", from: .55, to: 0, dur: 2200, delay: d, loop: true }); }); } },
  2: { before() { anim($q("#cap2"), "position", "0 .53 0", 300); anim($q("#cap2"), "scale", "1 1 1", 300); bubOn("bubA", false); bubOn("bubB", false);
         anim($q("#powder2"), "position", ".27 .04 0", 300); anim($q("#powder2"), "scale", "1 1 1", 300); anim($q("#foam2"), "scale", "1 0 1", 300); },
       after() { anim($q("#cap2"), "position", ".1 .75 0", 500); setTimeout(() => anim($q("#cap2"), "scale", "0 0 0", 300), 500); setTimeout(() => bubOn("bubA", true), 300);
         anim($q("#powder2"), "position", "0 .3 0", 700); setTimeout(() => anim($q("#powder2"), "scale", "0 0 0", 400), 700);
         setTimeout(() => { anim($q("#foam2"), "scale", "1 1 1", 1500); bubOn("bubB", true); }, 900); } },
  3: { before() { anim($q("#drop3"), "position", "0 .62 0", 200); anim($q("#drop3"), "scale", "1 1 1", 200); anim($q("#cloud3"), "material.opacity", 0, 300); anim($q("#cloud3"), "scale", ".3 .3 .3", 300);
         $all(".sug3").forEach(s => anim(s, "scale", "1 1 1", 300)); anim($q("#car3"), "scale", "0 0 0", 300); anim($q("#heat3"), "material.opacity", 0, 200); },
       after() { anim($q("#drop3"), "position", "0 .3 0", 600); setTimeout(() => { anim($q("#drop3"), "scale", "0 0 0", 300); anim($q("#cloud3"), "material.opacity", .85, 2200); anim($q("#cloud3"), "scale", "1 1 1", 2200); }, 600);
         anim($q("#heat3"), "material.opacity", .7, 600); setTimeout(() => { $all(".sug3").forEach(s => anim(s, "scale", "0 0 0", 1400)); anim($q("#car3"), "scale", "1 1 1", 1800); }, 700);
         setTimeout(() => anim($q("#heat3"), "material.opacity", 0, 800), 2800); } }
};
function sparkle(n) {
  const m = document.getElementById("mk" + n); if (!m) return;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sp = document.createElement("a-sphere");
    sp.setAttribute("radius", ".035"); sp.setAttribute("color", ["#F5BE5C", "#ffffff", "#146B78"][i % 3]); sp.setAttribute("position", "0 .5 0");
    sp.setAttribute("animation", { property: "position", to: `${(Math.cos(a) * .8).toFixed(2)} ${(.5 + Math.random() * .5).toFixed(2)} ${(Math.sin(a) * .5).toFixed(2)}`, dur: 700, easing: "easeOutQuad" });
    sp.setAttribute("animation__s", { property: "scale", to: "0 0 0", dur: 900, easing: "easeInQuad" });
    m.appendChild(sp); setTimeout(() => sp.remove(), 950); }
}
/* اللوحة السفلية: مقبض السحب */
function sheetSize(mode) {
  sheet.style.maxHeight = mode === "full" ? "calc(100vh - 96px)" : mode === "mid" ? "42vh" : ""; sheet.style.height = mode === "full" ? "calc(100vh - 96px)" : mode === "mid" ? "42vh" : "";
  toggleSheet(mode === "min");
}
let grabInit = false;
function initGrab() {
  if (grabInit) return; grabInit = true;
  let y0 = 0, h0 = 0, on = false;
  document.addEventListener("pointerdown", e => { const g = e.target.closest && e.target.closest("#grab"); if (!g) return;
    on = true; y0 = e.clientY; h0 = sheet.getBoundingClientRect().height; sheet.classList.add("dragging"); sheet.classList.remove("min"); g.setPointerCapture(e.pointerId); });
  document.addEventListener("pointermove", e => { if (!on) return; const h = Math.max(70, Math.min(innerHeight - 96, h0 + (y0 - e.clientY))); sheet.style.maxHeight = h + "px"; sheet.style.height = h + "px"; });
  const end = e => { if (!on) return; on = false; sheet.classList.remove("dragging"); const h = sheet.getBoundingClientRect().height;
    if (Math.abs(e.clientY - y0) < 6) { sheetSize(sheet.classList.contains("min") ? "mid" : (h > innerHeight * .6 ? "mid" : "full")); return; }
    sheetSize(h < 140 ? "min" : h > innerHeight * .6 ? "full" : "mid"); };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
}
function toggleSheet(force) {
  const min = typeof force === "boolean" ? force : !sheet.classList.contains("min");
  sheet.classList.toggle("min", min); if (min) { sheet.style.maxHeight = ""; sheet.style.height = ""; } else if (!sheet.style.height) { sheet.style.maxHeight = "42vh"; sheet.style.height = "42vh"; }
  const t = document.getElementById("sheetTog"); if (t) t.textContent = min ? "⬆ أظهر المهمة" : "⬇ أخفِ اللوحة لترى الكاميرا كاملة";
  const h = document.getElementById("cH"); if (h) h.textContent = min ? "⬆ أظهر المهمة" : "⬇ أخفِ اللوحة";
}
const UC = { rot: 0, tilt: 0, sc: 1 };
function applyUser() { const u = document.getElementById("usr" + cur); if (!u) return; u.setAttribute("rotation", `${UC.tilt} ${UC.rot} 0`); u.setAttribute("scale", `${UC.sc} ${UC.sc} ${UC.sc}`); }
function resetUser() { UC.rot = 0; UC.tilt = 0; UC.sc = 1; applyUser(); }
let ctrlInit = false;
function initARControls() {
  document.getElementById("arctrl").hidden = false; document.getElementById("arhint").hidden = false;
  setTimeout(() => { const h = document.getElementById("arhint"); if (h) h.hidden = true; }, 7000);
  if (ctrlInit) return; ctrlInit = true;
  document.getElementById("cB").onclick = () => { window._arBefore && window._arBefore(); markCtrl("B"); };
  document.getElementById("cA").onclick = () => { window._arAfter && window._arAfter(); markCtrl("A"); };
  document.getElementById("cR").onclick = resetUser;
  document.getElementById("cH").onclick = () => toggleSheet();
  const pts = new Map(); let last = null, lastD = null;
  const ok = e => MODE === "ar" && !e.target.closest("#hud,#arctrl,.topbar,.nextfab");
  window.addEventListener("pointerdown", e => { if (!ok(e)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = { x: e.clientX, y: e.clientY }; lastD = null; });
  window.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1 && last) { UC.rot += (e.clientX - last.x) * .6; UC.tilt = Math.max(-40, Math.min(40, UC.tilt + (e.clientY - last.y) * .3)); last = { x: e.clientX, y: e.clientY }; applyUser(); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (lastD) { UC.sc = Math.max(.5, Math.min(2.5, UC.sc * d / lastD)); applyUser(); } lastD = d; } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) lastD = null; if (pts.size === 0) last = null; };
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  window.addEventListener("wheel", e => { if (MODE !== "ar") return; UC.sc = Math.max(.5, Math.min(2.5, UC.sc * (e.deltaY < 0 ? 1.1 : .9))); applyUser(); }, { passive: true });
}
function markCtrl(w) { document.getElementById("cB").classList.toggle("on", w === "B"); document.getElementById("cA").classList.toggle("on", w === "A"); }
function status() {
  const s = document.getElementById("st"); if (!s || !cur) return;
  const on = !!found[cur]; s.querySelector(".dotst").classList.toggle("on", on);
  s.querySelector("span:last-child").textContent = on ? "وجدنا البطاقة! حرّكها ولاحظ المجسمين يتبعانها" : `وجّه الكاميرا إلى بطاقة اللغز رقم ${cur} كلها`;
}

/* ===== المحطة ===== */
function openStation(n) {
  if (!n) return stationsDone();
  cur = n; const S = ST[n];
  const host = MODE === "ar" ? sheet : app; host.innerHTML = ""; if (MODE !== "ar") toTop();
  const box = MODE === "ar" ? host : el("section", { class: "panel" }); if (MODE !== "ar") app.append(box);
  box.append(el("div", { class: "row", style: "justify-content:space-between" },
      el("span", { class: "pill" }, `${S.icon} اللغز ${n} من 3`), MODE === "2d" ? el("span", { class: "badge2d" }, "بديل دون كاميرا") : el("button", { class: "btn small ghost", onclick: start }, "الصفحة الأولى")),
    el("div", { class: "smap" }, [1, 2, 3].map(k => el("span", { class: k === n ? "cur" : prog.done.includes(k) ? "done" : "" }, el("b", {}, ST[k].icon), (prog.done.includes(k) && k !== n ? "✓ " : "") + ST[k].name))),
    el("h2", { style: "margin:.2em 0" }, `${S.icon} ${S.name}`));
  if (MODE === "ar") { sheet.classList.remove("min");
    box.prepend(el("div", { class: "grab", id: "grab", title: "اسحب للأعلى أو للأسفل" }, el("i")), el("div", { class: "sheetbar" }, el("button", { id: "sheetTog", onclick: () => toggleSheet() }, "⬇ أخفِ اللوحة لترى الكاميرا كاملة")), el("div", { class: "minline" }, el("span", {}, `${S.icon} ${S.name}`), el("span", { class: "muted", style: "margin-inline-start:auto" }, "المهمة مخفية")));
    box.append(el("div", { class: "aim" }, el("img", { src: "../markers/lab" + n + "-thumb.webp", alt: "بطاقة اللغز " + n, style: "width:44px;height:62px;object-fit:cover" }), el("div", { class: "status", id: "st" }, el("i", { class: "dotst" }), el("span", {}, "")))); }
  // المشهدان
  let pair = null;
  if (MODE === "2d") {
    pair = el("div", { class: "pair" }, ["A", "B"].map((side, i) => el("figure", { class: "scene" },
      el("span", { class: "abl abl" + side }, AB[i]),
      el("div", { class: "simg" }, el("img", { src: IMG("lab/" + S.key + side + "-before"), alt: S[side].b }), el("img", { src: IMG("lab/" + S.key + side + "-after"), alt: S[side].a, style: "opacity:0" })),
      el("figcaption", {}, el("b", {}, `المشهد (${AB[i]}): ${S[side].t}`), el("span", { class: "cap" }, "قبل: " + S[side].b)))));
    box.append(pair);
  } else box.append(el("p", { class: "note", style: "margin:4px 0" }, `المشهد (أ) على اليمين: ${S.A.t} — المشهد (ب) على اليسار: ${S.B.t}`));
  const work = el("div"); box.append(work, el("p", { class: "safe" }, "⚠️ " + S.safe));
  status();
  const show = state => {
    if (MODE === "ar") { (AR[n][state])(); setLabel(n, state); if (state === "after") sparkle(n);
      ["A", "B"].forEach(side => { const b = document.getElementById("pb" + side + n), a = document.getElementById("pa" + side + n);
        if (b) b.setAttribute("animation__op", { property: "material.opacity", to: state === "before" ? 1 : 0, dur: 700 });
        if (a) a.setAttribute("animation__op", { property: "material.opacity", to: state === "after" ? 1 : 0, dur: 700 }); }); }
    if (pair) pair.querySelectorAll(".scene").forEach((f, i) => { const im = f.querySelectorAll("img"), side = i ? "B" : "A";
      im[0].style.opacity = state === "before" ? 1 : 0; im[1].style.opacity = state === "after" ? 1 : 0;
      f.querySelector(".cap").textContent = (state === "before" ? "قبل: " : "بعد: ") + S[side][state === "before" ? "b" : "a"]; f.classList.toggle("on", state === "after"); });
  };
  show("before"); window._arBefore = null; window._arAfter = null; if (MODE === "ar") { markCtrl("B"); resetUser(); }
  const steps = [predictStep, observeStep, decideStep, discoverStep, evidenceStep];
  let i = 0, first = true;
  const next = () => { if (MODE === "ar") toggleSheet(false); work.innerHTML = ""; if (i >= steps.length) return finishStation(n, first); steps[i++](work, f => { first = first && f; }, next); };
  const head = (num, t) => el("h3", {}, `${num}. ${t}`);
  function predictStep(w, rec, go) {
    R.say("قبل أن تشاهد: ماذا تتوقع؟ لا توجد درجة على التوقع.", "think");
    w.append(head(1, "توقّع"), el("p", { class: "muted" }, "في أي مشهد تتوقع أن تتكوّن مادة جديدة؟"));
    const o = el("div", { class: "cards" });
    [`المشهد (أ): ${S.A.t}`, `المشهد (ب): ${S.B.t}`, "لا أعرف بعد"].forEach((t, j) => o.append(el("button", { class: "ecard", style: "cursor:pointer", onclick: () => { prog.predict[n] = j; save(); G.sfx.pick(); go(); } }, t)));
    w.append(o);
  }
  function observeStep(w, rec, go) {
    R.say(MODE === "ar" ? "اضغط «بعد» وراقب المجسمين معًا، وحرّك البطاقة لتراهما من كل الجهات." : "اضغط «قبل» ثم «بعد» وراقب المشهدين معًا.", "magnify");
    w.append(head(2, "لاحظ المشهدين معًا"));
    let saw = false;
    const doB = () => { show("before"); bB.classList.add("on"); bA.classList.remove("on"); };
    const doA = () => { show("after"); bA.classList.add("on"); bB.classList.remove("on"); if (!saw) { saw = true; G.sfx.ok(); setTimeout(() => { nx.disabled = false; }, 1600);
      R.say("كلا المشهدين تغيّر! لكن هل التغيّر من النوع نفسه؟", "think"); } };
    const bB = el("button", { class: "btn ghost on", onclick: doB }, "قبل");
    const bA = el("button", { class: "btn", onclick: doA }, "بعد: " + S.btnA + " ▶");
    const bR = el("button", { class: "btn ghost", onclick: () => { doB(); setTimeout(doA, 700); } }, "⟲ أعد المشاهدة");
    const nx = el("button", { class: "btn gold", "data-next": "", disabled: "", onclick: go }, "قرّر ←");
    w.append(el("div", { class: "ctrls" }, bB, bA, bR, nx));
    window._arBefore = doB; window._arAfter = doA;
  }
  function decideStep(w, rec, go) {
    R.say("قرّر الآن. سنتحقق بعد قليل من بطاقة الدليل.", "think");
    w.append(head(3, "قرّر"), el("p", { style: "font:800 19px Cairo" }, S.q), listenBtn(S.q));
    const o = el("div", { class: "cards" });
    [0, 1].forEach(j => o.append(el("button", { class: "ecard", style: "cursor:pointer", onclick: () => { prog.choice[n] = j; save(); G.sfx.pick(); o.querySelectorAll(".ecard").forEach(x => x.classList.remove("sel")); o.children[j].classList.add("sel");
      msg.hidden = false; nx.disabled = false; } }, `المشهد (${AB[j]}): ${S[j ? "B" : "A"].t}`)));
    const msg = el("p", { class: "muted", hidden: "" }, "سجّلنا قرارك. لن نخبرك بالإجابة الآن: اكشف بطاقتي الدليل أولًا.");
    const nx = el("button", { class: "btn gold", "data-next": "", disabled: "", onclick: go }, "اكشف الدليل 🔎");
    w.append(o, msg, el("div", { class: "ctrls" }, nx));
  }
  function discoverStep(w, rec, go) {
    R.say("اضغط على كل بطاقة لتقلبها وتقرأ نتيجة الفحص.", "magnify");
    w.append(head(4, "اكتشف الدليل"), el("p", { class: "muted" }, "اقلب بطاقتي النتائج واقرأهما."));
    let opened = 0;
    const nx = el("button", { class: "btn gold", "data-next": "", disabled: "", onclick: go }, "تحقّق ←");
    const flips = el("div", { class: "flips" }, [0, 1].map(j => { const f = el("button", { class: "flip", "aria-label": `اقلب بطاقة نتائج المشهد ${AB[j]}` },
      el("div", { class: "fi" }, el("div", { class: "ff" }, el("span", { class: "abl abl" + (j ? "B" : "A") }, AB[j]), el("b", {}, `بطاقة نتائج المشهد (${AB[j]})`), el("small", {}, "اضغط لتقلبها 🔄")),
        el("div", { class: "fb2" }, el("b", {}, `نتيجة الفحص (${AB[j]})`), el("p", {}, S.cards[j]), listenBtn(S.cards[j]))));
      f.onclick = e => { if (e.target.closest(".listen")) return; if (!f.classList.contains("open")) { f.classList.add("open"); G.sfx.pop(); if (++opened === 2) { nx.disabled = false; R.say("قارن البطاقتين: أين المادة الجديدة؟", "think"); } } };
      return f; }));
    w.append(flips, el("div", { class: "ctrls" }, nx));
  }
  function evidenceStep(w, rec, go) {
    w.append(head(5, "تحقّق: اختر الدليل"));
    G.evidence(w, S.ev, f => { rec(f);
      const j = prog.choice[n], right = j === S.correct; if (!right) rec(false);
      const verdict = el("div", { class: "poe " + (right ? "ok" : "diff") });
      if (right) { verdict.append(`قرارك في الخطوة 3 كان صحيحًا: المادة الجديدة تكوّنت في المشهد (${AB[S.correct]}). 👏`); done(); }
      else { verdict.append(`في الخطوة 3 اخترت المشهد (${AB[j]}). بعد قراءة الدليل: في أي مشهد تكوّنت مادة جديدة؟ صحّح قرارك:`);
        const o = el("div", { class: "cards" }); [0, 1].forEach(k => o.append(el("button", { class: "ecard", style: "cursor:pointer", onclick: () => {
          if (k === S.correct) { prog.choice[n] = k; save(); G.sfx.ok(); o.remove(); verdict.className = "poe ok"; verdict.textContent = `أحسنت التصحيح! المادة الجديدة تكوّنت في المشهد (${AB[k]}). العلماء يعدّلون قرارهم بالدليل.`; done(); }
          else { G.sfx.no(); o.children[k].classList.add("shake"); setTimeout(() => o.children[k].classList.remove("shake"), 500); } } }, `المشهد (${AB[k]})`)));
        verdict.append(o); }
      w.append(verdict); G.reveal(verdict);
      function done() { R.say("ممتاز! وجدت الدليل.", "thumbs"); w.append(el("div", { class: "ctrls" }, el("button", { class: "btn", "data-next": "", onclick: go }, "أنهِ اللغز ←"))); }
    });
  }
  next();
}
function finishStation(n, first) {
  if (!prog.done.includes(n)) prog.done.push(n); prog.first[n] = first; save(); paintStamps(); G.sfx.unlock();
  const host = MODE === "ar" ? sheet : app; host.innerHTML = "";
  const box = MODE === "ar" ? host : el("section", { class: "panel", style: "text-align:center" }); if (MODE !== "ar") { app.append(box); toTop(); }
  const nx = nextStation();
  box.append(el("h2", {}, `حللت ${ST[n].name} ${ST[n].icon} ✓`),
    el("p", {}, ["", "تمزيق الورق غيّر شكله فقط، أما الاحتراق فكوّن رمادًا وغازات جديدة.", "الفقاعات وحدها لا تكفي: المهم هل الغاز كان موجودًا أم تكوّن جديدًا.", "اللون وحده لا يكفي: الصبغة انتشرت، أما الكرملة فكوّنت مواد جديدة."][n]),
    el("div", { class: "passcard" }, ["لاحظت", "قرّرت", "تحقّقت"].map(t => el("span", { class: "on" }, t))),
    el("div", { class: "row", style: "justify-content:center;margin-top:10px" },
      nx ? el("button", { class: "btn bigbtn", "data-next": "", onclick: () => openStation(nx) }, `اللغز التالي: ${ST[nx].name} ←`) : el("button", { class: "btn bigbtn", "data-next": "", onclick: stationsDone }, "حللت الألغاز الثلاثة ←")));
  R.say(nx ? `رائع! جهّز بطاقة اللغز رقم ${nx}.` : "حللت كل الألغاز!", "thumbs");
}
function stationsDone() {
  leaveAR(); app.innerHTML = ""; toTop(); G.confetti(1800); G.sfx.win();
  app.append(el("section", { class: "panel", style: "text-align:center" },
    el("h1", { style: "font-size:32px" }, "حللت الألغاز الثلاثة! 🔬"),
    el("p", {}, "سجّل الآن أدلتك في دفتر أدلة راشد، ثم نلخّص ما اكتشفناه قبل التحدي النهائي."), journey(),
    el("div", { class: "row", style: "justify-content:center" }, el("button", { class: "btn bigbtn", "data-next": "", onclick: notebook }, "افتح دفتر أدلتي 📓 ←"))));
  R.say("هيا نسجّل الأدلة!", "cheer");
}

/* ===== دفتر أدلتي (نسخة رقمية من ورقة العمل – تكوينية) ===== */
const NB = [
  { q: "الورق: أي المشهدين تغيّر كيميائي؟", o: ["تمزيق الورق", "احتراق الورق"], c: 1, e: ["تكوّن رماد وغازات جديدة", "صغر حجم الورق"], ec: 0 },
  { q: "الفقاعات: في أي المشهدين تكوّن غاز جديد؟", o: ["خروج الغاز من مشروب غازي", "تفاعل الخل وبيكربونات الصوديوم"], c: 1, e: ["وجود الغاز قبل التغيّر", "تكوّن غاز نتيجة التفاعل"], ec: 1 },
  { q: "اللون: أي المشهدين تغيّر كيميائي؟", o: ["انتشار ملوّن في الماء", "كرملة السكر"], c: 1, e: ["انتشار اللون الموجود", "تكوّن مواد جديدة"], ec: 1 }
];
function notebook() {
  leaveAR(); app.innerHTML = ""; toTop();
  const ans = NB.map(() => ({ s: null, e: null })); let last = null;
  const page = el("section", { class: "panel nbpage" },
    el("div", { class: "row", style: "justify-content:space-between" }, el("span", { class: "pill" }, "📓 دفتر أدلة راشد"), el("a", { class: "btn small ghost", href: "worksheet.pdf", target: "_blank" }, "🖨️ النسخة الورقية")),
    el("h2", {}, "دفتر أدلتي"), el("p", { class: "muted" }, "اختر الإجابة، ثم اختر الدليل الذي يدعمها. هذا الدفتر للتدريب، ولا يدخل في الدرجة."));
  NB.forEach((it, i) => {
    const fb = el("div", { class: "fb", hidden: "" });
    const row = (opts, key) => { const r = el("div", { class: "pick" }); opts.forEach((t, j) => r.append(el("button", { onclick: () => { ans[i][key] = j; r.querySelectorAll("button").forEach(x => x.classList.remove("on")); r.children[j].classList.add("on"); G.sfx.pick(); check(); } }, t))); return r; };
    function check() { const a = ans[i]; if (a.s === null || a.e === null) return; fb.hidden = false;
      const ok = a.s === it.c && a.e === it.ec; fb.className = "fb " + (ok ? "ok" : "no");
      fb.textContent = ok ? "صحيح! الإجابة والدليل متطابقان." : a.s !== it.c ? "راجع بطاقة الدليل في اللغز: أي مشهد تكوّنت فيه مادة جديدة؟" : "الإجابة صحيحة، لكن اختر الدليل الذي يثبت المادة الجديدة."; allDone(); }
    page.append(el("div", { class: "nbq" }, el("div", { class: "row", style: "justify-content:space-between" }, el("b", {}, `${i + 1}. ${it.q}`), listenBtn(it.q)), row(it.o, "s"), el("small", { class: "muted" }, "الدليل:"), row(it.e, "e"), fb));
  });
  const fb4 = el("div", { class: "fb", hidden: "" }); let a4 = null;
  const r4 = el("div", { class: "pick" }); ["مادة جديدة", "شكل جديد فقط"].forEach((t, j) => r4.append(el("button", { onclick: () => { a4 = j; r4.querySelectorAll("button").forEach(x => x.classList.remove("on")); r4.children[j].classList.add("on"); G.sfx.pick();
    fb4.hidden = false; fb4.className = "fb " + (j === 0 ? "ok" : "no"); fb4.textContent = j === 0 ? "صحيح! نبحث عن مادة جديدة." : "الشكل الجديد قد يحدث في التغيّر الفيزيائي أيضًا. فكّر مرة أخرى."; allDone(); } }, t)));
  page.append(el("div", { class: "nbq" }, el("b", {}, "4. أكمل: أبحث في التغيّر الكيميائي عن…"), r4, fb4));
  const nx = el("div", { class: "row", style: "justify-content:center;margin-top:12px" });
  page.append(nx); app.append(page);
  function allDone() {
    const ok = NB.every((it, i) => ans[i].s === it.c && ans[i].e === it.ec) && a4 === 0;
    if (ok && !nx.children.length) { prog.nb = { date: new Date().toISOString() }; save(); G.sfx.unlock(); R.say("دفترك مكتمل بالأدلة! 👏", "thumbs");
      nx.append(el("button", { class: "btn bigbtn", "data-next": "", onclick: summary }, "ماذا اكتشفنا؟ 💡 ←")); }
  }
  R.say("سجّل في دفترك ما وجدته في الألغاز الثلاثة.", "present");
}

/* ===== ماذا اكتشفنا؟ + استكشاف إضافي ===== */
function summary() {
  leaveAR(); app.innerHTML = ""; toTop();
  app.append(el("section", { class: "panel" },
    el("span", { class: "pill" }, "💡 ماذا اكتشفنا؟"), el("h2", {}, "التغيّر الفيزيائي والتغيّر الكيميائي"),
    el("div", { class: "vs" },
      el("div", { class: "vcard phys" }, el("h3", {}, "🧩 تغيّر فيزيائي"), el("p", {}, "قد يتغيّر الشكل أو الحجم أو الحالة، لكن نوع المادة يبقى."), el("div", { class: "ex" }, el("img", { src: IMG("lab/paperA-after"), alt: "ورق ممزق" }), el("span", {}, "ورق ممزّق: ما زال ورقًا"))),
      el("div", { class: "vcard chem" }, el("h3", {}, "⚗️ تغيّر كيميائي"), el("p", {}, "تتكوّن مادة جديدة أو مواد جديدة لها خواص مختلفة."), el("div", { class: "ex" }, el("img", { src: IMG("lab/paperB-after"), alt: "رماد" }), el("span", {}, "ورق محترق: رماد وغازات جديدة")))),
    el("div", { class: "warnbox" }, el("b", {}, "🔎 انتبه أيها المحقق!"), el("p", {}, "قد يصاحب التغيّر الكيميائي لون مختلف أو غاز أو ضوء وحرارة، لكن بعض هذه العلامات يظهر أيضًا في تغيّرات فيزيائية (مثل فقاعات المشروب الغازي، وانتشار الملوّن). لذلك نبحث دائمًا عن الدليل: هل تكوّنت مادة جديدة؟"),
      el("div", { class: "signs" }, [["🫧", "فقاعات"], ["🎨", "لون"], ["🔥", "ضوء وحرارة"]].map(([i, t]) => el("span", {}, i + " " + t + " = علامة، وليست دليلًا وحدها")))),
    el("details", { class: "guide", style: "margin-top:12px" }, el("summary", {}, "🌍 استكشاف إضافي (اختياري): تغيّرات كيميائية حولنا"),
      el("div", { class: "vs" },
        el("div", { class: "vcard" }, el("img", { src: IMG("items/dough-bread"), alt: "عجين وخبز", style: "width:100%;border-radius:12px" }), el("p", {}, "✅ مفيد: عند خبز العجين تتكوّن مواد جديدة تعطي الخبز لونه ورائحته.")),
        el("div", { class: "vcard" }, el("div", { style: "font-size:64px;text-align:center" }, "🍞🟢"), el("p", {}, "⚠️ مشكلة: عند فساد الطعام تتكوّن مواد جديدة لها رائحة وطعم غير مقبولين."))),
      el("p", {}, "هل تستطيع التفكير في مثال آخر من بيتك؟ ناقشه مع معلمك."),
      el("h3", {}, "🔄 جولة 360° في المختبر"),
      el("div", { class: "vcard", style: "border:3px solid #F5BE5C;margin:8px 0" }, el("p", { style: "margin:0 0 8px" }, el("b", {}, "🎯 الجولة التفاعلية: "), "8 محطات حولك في المختبر؛ في كل محطة سؤالان: نوع التغيّر والدليل، مع تفسير ونجوم."),
        el("a", { class: "btn gold", href: "tour360/" }, "ابدأ الجولة التفاعلية 360° ←")),
      el("p", {}, "أو شاهد المختبر في عرض Momento360: اسحب الصورة بإصبعك لتدور في المختبر. ابحث عن: الورق والرماد، والفقاعات والرغوة، والملوّن والكرملة، والخبز. في أيها تكوّنت مادة جديدة؟"),
      el("div", { class: "pano" }, el("iframe", { src: "https://momento360.com/e/u/d8f39b1e399c4af59315d911e2e348a8?display-plan=false&size=medium", title: "جولة 360 في مختبر التحوّلات", loading: "lazy", allow: "fullscreen; gyroscope; accelerometer", allowfullscreen: "" })),
      el("a", { class: "btn small ghost", href: "https://momento360.com/e/u/d8f39b1e399c4af59315d911e2e348a8", target: "_blank", rel: "noopener" }, "افتح الجولة بملء الشاشة ↗")),
    el("div", { class: "row", style: "justify-content:center;margin-top:14px" }, el("button", { class: "btn bigbtn", "data-next": "", onclick: () => { prog.summary = true; save(); challengeIntro(); } }, "إلى التحدي النهائي 🏆 ←"))));
  R.say("تذكّر: العلامة ليست دليلًا وحدها!", "present");
}

/* ===== التحدي النهائي ===== */
const FINAL = [
  { title: "البلاطة المكسورة", img: "lab/final1", claim: "أظن أن الكسر غيّر نوع المادة.", cards: [["قبل", "خزف أزرق، سطح أملس."], ["بعد", "القطع زرقاء، ولها سطح الخزف الأصلي في الأجزاء غير المكسورة."], ["ملاحظة", "لم يحدث سوى الكسر."]],
    ev: ["بيّن الفحص أن عدد القطع ازداد", "صارت البلاطة غير قابلة للإصلاح بسهولة", "بقيت خواص الخزف المعطاة رغم تغيّر الشكل والحجم"], t: 0, e: 2,
    ok: "صحيح! بقاء خواص الخزف مع الكسر فقط يدعم بقاء نوعه.", noT: "تغيّر الشكل وصعوبة إعادة البلاطة لا يثبتان تكوّن مادة جديدة.", noE: "العدد وصعوبة الإصلاح لا يحددان نوع المادة؛ قارن خواصها قبل الكسر وبعده." },
  { title: "سلسلة الدراجة", img: "lab/final2", claim: "ربما تغيّر اللون فقط.", cards: [["قبل", "سطح حديدي رمادي."], ["بعد", "طبقة بنية خشنة."], ["بطاقة الفحص", "تحتوي الطبقة على صدأ (مركبات تكوّنت من الحديد والهواء والرطوبة)، لا مجرد طلاء بني."]],
    ev: ["وجد الفحص مركبات الصدأ بدل جزء من الحديد", "بيّن الفحص أن لون السطح صار بنيًا", "ازداد ملمس السطح خشونة"], t: 1, e: 0,
    ok: "صحيح! الفحص الذي يبيّن تكوّن الصدأ أقوى من اللون أو الملمس وحدهما.", noT: "الصدأ ليس مجرد شكل جديد للحديد؛ تكوّنت مواد جديدة.", noE: "اللون والخشونة ملاحظتان؛ بطاقة الفحص تربطهما بهوية مادة جديدة." },
  { title: "ماء يغلي", img: "lab/final3", claim: "الفقاعات في الماء المغلي غاز جديد.", cards: [["ملاحظة", "ظهرت فقاعات عند تسخين الماء."], ["بطاقة الملاحظة", "عند تبريد بخار الماء الناتج ظهرت قطرات ماء."], ["سجل الفحص", "القطرات ماء كالذي كان في الإناء."]],
    ev: ["بيّن الفحص ظهور فقاعات كثيرة عند التسخين", "الماء الذي أصبح بخارًا عاد ماءً سائلًا وفق الفحص", "ارتفعت درجة الحرارة"], t: 0, e: 1,
    ok: "صحيح! تغيّرت حالة الماء لا هويته.", noT: "الغليان انتقال من سائل إلى غاز، والبيانات توضح بقاء الماء.", noE: "الفقاعات والحرارة لا تكفيان؛ دليل الهوية هو عودة البخار ماءً في هذا الموقف." },
  { title: "القرص الفوّار", img: "lab/final4", claim: "ربما خرج هواء كان موجودًا من قبل.", cards: [["ملاحظة", "في محاكاة، وُضع قرص فوّار في ماء ساكن، فظهرت فقاعات."], ["بطاقة النتائج", "كأس الماء وحده لم يُظهر الفقاعات نفسها."], ["فحص المكونات", "غاز ثاني أكسيد الكربون لم يكن محبوسًا في القرص ولا مذابًا في الماء ابتداءً، وتكوّن بعد امتزاج المكونات."]],
    ev: ["بيّن الفحص أن حجم القرص صغر في الماء", "بدأت الفقاعات تتحرك إلى السطح", "دلّ الفحص على ظهور غاز لم يكن موجودًا قبل الامتزاج في المحاكاة"], t: 1, e: 2,
    ok: "صحيح! نتيجة الفحص تدعم تكوّن غاز جديد.", noT: "قارن قبل الامتزاج وبعده؛ الغاز لم يكن موجودًا ابتداءً في هذا المثال.", noE: "صغر القرص أو حركة الفقاعات لا يحددان مصدر الغاز؛ اقرأ نتيجة الفحص." }
];
const PARALLEL = [
  { title: "قارب الألمنيوم", icon: "⛵", claim: "طيّ الورقة صنع مادة جديدة.", cards: [["قبل", "ورقة ألمنيوم مسطحة لامعة."], ["بعد", "صارت على هيئة قارب."], ["بطاقة الفحص", "ما زالت من الألمنيوم نفسه."]], ev: ["بقي نوع المادة", "شكل القارب", "مكانها"], t: 0, e: 0,
    ok: "صحيح! الشكل لا يغيّر هوية الألمنيوم.", noT: "تغيّر الشكل فقط، والفحص يبيّن أنها ألمنيوم.", noE: "الشكل والمكان لا يحددان نوع المادة." },
  { title: "شمعة تذوب وتتصلب", icon: "🕯️", claim: "الشمع الذائب صار مادة أخرى.", cards: [["قبل", "قطعة شمع صلبة."], ["أثناء", "سُخّنت رقميًا فصارت سائلة."], ["بعد", "بردت فصارت صلبة، وبقيت شمعًا وفق البيانات."]], ev: ["الحرارة وحدها", "تغيّر حالة الشمع دون مادة جديدة", "حجم الوعاء"], t: 0, e: 1,
    ok: "صحيح! الانصهار والتجمد تغيّران فيزيائيان في هذا المثال.", noT: "تغيّرت الحالة فقط، والبيانات تقول إنها بقيت شمعًا.", noE: "الحرارة والوعاء لا يثبتان نوع المادة." },
  { title: "تفاحة تسمرّ", icon: "🍎", claim: "تغيّر اللون فقط.", cards: [["قبل", "سطح تفاحة مقطوعة أبيض."], ["بعد", "اسمرّ السطح بعد مدة."], ["بطاقة الفحص", "تكوّنت مواد بنية جديدة."]], ev: ["قطع التفاحة", "مكانها", "تكوّن مواد بنية جديدة"], t: 1, e: 2,
    ok: "صحيح! الدليل المعطى على التكوين هو المهم، لا اللون وحده.", noT: "بطاقة الفحص تقول إن مواد جديدة تكوّنت.", noE: "القطع والمكان لا يثبتان مادة جديدة؛ اقرأ بطاقة الفحص." },
  { title: "حليب يتغيّر", icon: "🥛", claim: "الحليب بقي كما هو.", cards: [["قبل", "حليب طازج."], ["بعد", "تغيّر الحليب في تجربة رقمية بوجود كائنات دقيقة."], ["بطاقة الفحص", "تكوّن حمض جديد. (لا تتذوق الحليب المتغيّر)"]], ev: ["تكوّن الحمض الجديد", "شكل الإناء", "مرور الوقت وحده"], t: 1, e: 0,
    ok: "صحيح! تكوّن مادة جديدة هو الدليل.", noT: "بطاقة الفحص تبيّن تكوّن حمض جديد.", noE: "الإناء والوقت لا يثبتان المادة الجديدة." }
];
function challengeIntro(parallel) {
  leaveAR(); app.innerHTML = ""; toTop();
  const prev = store.get("goal-result", null);
  app.append(el("section", { class: "panel", style: "text-align:center" },
    el("span", { class: "pill" }, parallel ? "🔁 تحدٍّ جديد بعد المراجعة" : "🏆 التحدي النهائي"),
    el("h1", { style: "font-size:32px;margin:.3em 0" }, parallel ? "تحدٍّ موازٍ: أربعة ألغاز جديدة" : "تحدي المحقق النهائي"),
    el("div", { class: "fgrid" }, (parallel ? PARALLEL : FINAL).map((f, i) => el("div", { class: "fthumb" }, f.img ? el("img", { src: IMG(f.img), alt: f.title }) : el("div", { class: "ficon" }, f.icon), el("span", {}, `${i + 1}. ${f.title}`)))),
    el("p", { style: "font-size:19px" }, "أمامك أربعة ألغاز جديدة. اختر أولًا نوع التغيّر، ثم الدليل الذي يساعدك على معرفة النوع. تحصل على نجمة لكل لغز إذا صحّ الخياران."),
    el("div", { class: "goalbox", style: "justify-content:center" }, el("span", { class: "big" }, "⭐⭐⭐"), el("b", {}, "هدفك: ثلاث نجوم على الأقل")),
    el("p", { class: "muted" }, "لا تظهر الإجابات قبل أن تسلّم الألغاز الأربعة. يمكنك التنقل بين الألغاز وتعديل اختياراتك قبل التسليم."),
    prev && !parallel ? el("p", { class: "muted" }, `آخر نتيجة لك: ${prev.score} من 4.`) : "",
    el("div", { class: "row", style: "justify-content:center" }, el("button", { class: "btn bigbtn gold", "data-next": "", onclick: () => challenge(parallel) }, "ابدأ التحدي بنفسك ←"))));
  R.say("اقرأ بطاقات الدليل جيدًا. أنت تستطيع!", "magnify");
}
function challenge(parallel) {
  const items = parallel ? PARALLEL : FINAL, ans = items.map(() => ({ t: null, e: null })); let i = 0;
  const box = el("section", { class: "panel" }); app.innerHTML = ""; app.append(box);
  function render() {
    toTop(); box.innerHTML = ""; const f = items[i], a = ans[i];
    const dots = el("div", { class: "qdots" }, items.map((_, k) => el("button", { class: (k === i ? "cur " : "") + (ans[k].t !== null && ans[k].e !== null ? "done" : ""), "aria-label": `اللغز ${k + 1}`, onclick: () => { i = k; render(); } }, String(k + 1))));
    const pick = (opts, key) => { const r = el("div", { class: key === "t" ? "pick two" : "pick col" }); opts.forEach((t, j) => { const b = el("button", { class: a[key] === j ? "on" : "", onclick: () => { a[key] = j; G.sfx.pick(); render(); } }, t); r.append(b); }); return r; };
    const readAll = [f.title, "راشد يقول: " + f.claim, ...f.cards.map(c => c[0] + ": " + c[1])].join("، ");
    box.append(el("div", { class: "row", style: "justify-content:space-between" }, el("span", { class: "pill" }, `${parallel ? "التحدي الموازي" : "التحدي النهائي"} – اللغز ${i + 1} من 4`), dots),
      el("div", { class: "fhead" }, f.img ? el("img", { src: IMG(f.img), alt: f.title }) : el("div", { class: "ficon big" }, f.icon),
        el("div", {}, el("h2", { style: "margin:.1em 0" }, f.title), el("div", { class: "claim" }, el("span", { class: "who" }, "راشد يقول:"), el("q", {}, f.claim)), listenBtn(readAll))),
      el("div", { class: "ecards" }, f.cards.map(([h, t]) => el("div", { class: "ec" }, el("b", {}, h), el("span", {}, t)))),
      el("h3", {}, "1. ما نوع التغيّر؟"), pick(["تغيّر فيزيائي", "تغيّر كيميائي"], "t"),
      el("h3", {}, "2. ما الدليل الذي يساعدك على معرفة النوع؟"), pick(f.ev, "e"));
    const nav = el("div", { class: "row", style: "justify-content:space-between;margin-top:14px" });
    nav.append(i > 0 ? el("button", { class: "btn ghost", onclick: () => { i--; render(); } }, "→ السابق") : el("span"));
    const complete = ans.every(x => x.t !== null && x.e !== null);
    if (i < items.length - 1) nav.append(el("button", { class: "btn", ...(a.t !== null && a.e !== null ? { "data-next": "" } : {}), onclick: () => { i++; render(); } }, "اللغز التالي ←"));
    else nav.append(el("button", { class: "btn gold", ...(complete ? { "data-next": "" } : {}), onclick: submit }, "سلّم التحدي ✓"));
    box.append(nav, msg);
  }
  const msg = el("p", { class: "notice", hidden: "" });
  function submit() {
    const miss = ans.map((x, k) => x.t === null || x.e === null ? k + 1 : null).filter(Boolean);
    if (miss.length) { msg.hidden = false; msg.textContent = `أكمل اختيار النوع والدليل في اللغز: ${miss.join("، ")} قبل التسليم.`; return; }
    results(parallel, items, ans);
  }
  render();
}
function results(parallel, items, ans) {
  const per = items.map((f, k) => ({ type: ans[k].t === f.t, evidence: ans[k].e === f.e }));
  const score = per.filter(p => p.type && p.evidence).length, mastery = score >= 3;
  const rec = { kind: parallel ? "parallel" : "final", date: new Date().toISOString(), score, mastery, items: per.map((p, k) => ({ n: k + 1, type: p.type, evidence: p.evidence, error: p.type && p.evidence ? "" : !p.type && !p.evidence ? "النوع والدليل" : !p.type ? "النوع" : "الدليل" })) };
  const log = store.get("goal-log", []); log.push(rec); store.set("goal-log", log);
  store.set(parallel ? "goal-parallel" : "goal-result", rec); paintStamps();
  app.innerHTML = ""; toTop();
  if (mastery) { G.confetti(2600); G.sfx.win(); } else G.sfx.ok();
  const box = el("section", { class: "panel" });
  box.append(el("div", { style: "text-align:center" },
    el("span", { class: "pill" }, parallel ? "نتيجة التحدي الموازي" : "حصاد رحلتي"),
    el("div", { class: "stars big" }, items.map((_, k) => el("span", { class: per[k].type && per[k].evidence ? "on" : "" }, "★"))),
    el("h1", { style: "font-size:34px;margin:.1em 0" }, `${score} من 4`),
    el("p", { style: "font-size:20px;font-weight:700" }, mastery ? "أحسنت! أنت محقق التحوّلات العلمية، فقد حللت ثلاثة ألغاز أو أكثر بالدليل الصحيح." : "أنت تتقدّم! عد إلى اللغز الذي تحتاجه، ثم جرّب تحديًا جديدًا مع معلمك.")));
  if (mastery) box.append(certificate(score));
  box.append(el("h3", {}, "مراجعة الألغاز"));
  items.forEach((f, k) => { const p = per[k], full = p.type && p.evidence;
    box.append(el("div", { class: "rv " + (full ? "ok" : "no") }, el("div", { class: "row", style: "justify-content:space-between" }, el("b", {}, `${k + 1}. ${f.title}`), el("span", { class: "stars" }, full ? "★" : "☆")),
      el("div", { class: "rvl" }, el("span", { class: p.type ? "g" : "r" }, (p.type ? "✓" : "✗") + " النوع: " + ["فيزيائي", "كيميائي"][ans[k].t]), el("span", { class: p.evidence ? "g" : "r" }, (p.evidence ? "✓" : "✗") + " الدليل: " + f.ev[ans[k].e])),
      el("p", {}, full ? f.ok : [!p.type ? f.noT : "", !p.evidence ? f.noE : ""].filter(Boolean).join(" "))));
  });
  const row = el("div", { class: "row", style: "justify-content:center;margin-top:14px;gap:8px" });
  if (!mastery) {
    row.append(el("button", { class: "btn ghost", onclick: chooseMode }, "↺ راجع الألغاز الثلاثة"));
    if (!parallel) row.append(el("button", { class: "btn bigbtn", "data-next": "", onclick: () => challengeIntro(true) }, "تحدٍّ جديد بعد المراجعة ←"));
    else row.append(el("p", { class: "muted" }, "راجع دليلك مع معلمك، ثم حاول مجددًا."));
  }
  row.append(SITE.bookUrl ? el("a", { class: "btn ghost", href: SITE.bookUrl }, "ارجع إلى كتابك") : el("a", { class: "btn ghost", href: "../" }, "الصفحة الرئيسية"));
  box.append(row); app.append(box);
  R.say(mastery ? "أنت محقق التحوّلات العلمية! 🏅" : "كل محقق يتعلم من أخطائه. راجع ثم حاول!", mastery ? "cheer" : "think");
}
function certificate(score) {
  const name = el("input", { class: "cname", placeholder: "اكتب اسمك هنا", "aria-label": "اسمك", maxlength: "30" });
  const nm = el("div", { class: "cnm" }, "…");
  name.oninput = () => { nm.textContent = name.value.trim() || "…"; };
  return el("div", { class: "cert" },
    el("div", { class: "medal" }, "🏅"), el("small", {}, "مختبر الأسرار – لغز المادة المتغيّرة"),
    el("h2", {}, "شهادة محقق التحوّلات العلمية"), nm,
    el("p", {}, `حلّ ${score} من 4 ألغاز بالدليل الصحيح، وميّز التغيّر الفيزيائي من التغيّر الكيميائي.`),
    el("p", { class: "muted" }, new Date().toLocaleDateString("ar-BH", { year: "numeric", month: "long", day: "numeric" })),
    el("div", { class: "row", style: "justify-content:center" }, name));
}

const V = new URLSearchParams(location.search).get("view");
V === "challenge" ? challengeIntro() : V === "notebook" ? notebook() : V === "summary" ? summary() : start();
