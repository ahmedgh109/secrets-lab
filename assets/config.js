// روابط المشروع: تُحدَّث بعد نشر الكتاب
window.SITE = {
  bookUrl: "https://read.bookcreator.com/3Y9mEcUgi3cIQI1m7vkPHPNZZ352/lClW62YOTGuKWaDQwNv1fQ",            // رابط كتاب Book Creator المنشور
  paths: {
    explorer:     { name: "المستكشف", page: 13, url: "../explorer/",     color: "explorer",     img: "rashid-present", symbol: "🗝️" },
    researcher:   { name: "الباحث",   page: 19, url: "../researcher/",   color: "researcher",   img: "rashid-think",   symbol: "📋" },
    investigator: { name: "المحقق",   page: 25, url: "../investigator/", color: "investigator", img: "rashid-magnify", symbol: "🔍" }
  },
  groups: { 1: "خواص المواد", 2: "حالات المادة", 3: "التغير الفيزيائي", 4: "المخاليط وبقاء المذاب" }
};
// قراءة صوتية اختيارية إن توفر صوت عربي في الجهاز
window.speakAr = function (text) {
  try {
    if (!("speechSynthesis" in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "ar-SA"; u.rate = 0.85;
    const v = speechSynthesis.getVoices().find(v => /^ar/i.test(v.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
};
window.store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
