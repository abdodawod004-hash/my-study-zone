/* ==========================================================================
   مساحتي الدراسية · My Study Zone — application core
   Data model and the localStorage key are unchanged from the original file.
   The anonymous usage ping's endpoint is USAGE_PING_URL, in the interaction
   section near the end of this file (search for it).
   ========================================================================== */
(function () {
  "use strict";

  var KEY = "pharma-study-desk-v1";
  var BACKUP_KEY = KEY + "-backup";
  var LEGACY_BACKUP_KEY = KEY + "-bak";     /* written by the old sync code */
  var CORRUPT_PREFIX = KEY + "-corrupt-";
  var TYPES = ["h", "d", "w", "m", "c", "p"];
  var MAX_FILE_BYTES = 60 * 1024 * 1024;

  /* ------------------------------------------------------------------ i18n */

  var T = {
    ar: {
      brand: "مساحتي الدراسية", notes: "المقررات الدراسية", exams: "جدول الامتحانات", review: "المراجعة",
      lec: "المقررات الدراسية", nw: "+ مقرر", untitled: "محاضرة بدون عنوان", cu: "مقرر بدون اسم",
      set: "الإعدادات", local: "محلي فقط", localH: "بياناتك محفوظة على هذا الجهاز فقط. لا يوجد خادم للمزامنة.",
      nt: "الملاحظات", fl: "الملفات", lk: "الروابط",
      up: "+ رفع ملف", upH: "PDF أو صور أو فيديو أو نص. الملفات تبقى على جهازك وتعمل بدون إنترنت.",
      upBig: "الملف أكبر من 60 ميجا. اختر ملفاً أصغر.",
      noF: "لا توجد ملفات لهذه المحاضرة بعد.", noL: "لا توجد روابط لهذه المحاضرة بعد.",
      ln: "عنوان الرابط (اختياري)", lu: "https://…", addL: "+ إضافة رابط", cls: "إغلاق",
      linkTitle: "عنوان الرابط", save: "حفظ", edit: "تعديل",
      videos: "الفيديوهات", allVideos: "كل الفيديوهات",
      allVideosH: "كل فيديوهاتك في مكان واحد، ويُستأنف التشغيل من حيث توقفت.",
      importVideo: "+ إضافة فيديو", vidH: "mp4، webm، mkv، mov، m4v. الفيديو يبقى على جهازك ويعمل بدون إنترنت.",
      noV: "لا توجد فيديوهات لهذه المحاضرة بعد.", noVideos: "لا توجد فيديوهات بعد.",
      resume: "متابعة", vidBad: "تعذّر تشغيل هذا الملف. جرّب mp4 أو webm.",
      vidBig: "الفيديو حجمه %s. المساحة الحرة %s. هل تريد إضافته؟",
      vidQuota: "المساحة غير كافية لحفظ الفيديو. احذف فيديو أو ملفاً ثم أعد المحاولة.",
      vidSaving: "جارٍ حفظ الفيديو…",
      annTools: "أدوات الشرح",
      ann_pen: "قلم", ann_hl: "هايلايتر", ann_ruler: "مسطرة", ann_erase: "ممحاة", ann_laser: "ليزر",
      annUndo: "تراجع", annRedo: "إعادة", annFull: "شاشة كاملة", annExit: "خروج",
      fmtB: "غامق", fmtI: "مائل", fmtU: "تحته خط", fmtH: "تظليل", words: "كلمة",
      ext: "فتح في متصفح خارجي", lkH: "اضغط على أي رابط لفتحه في المتصفح. الروابط لا تُعرض داخل التطبيق لأن معظم المواقع تمنع ذلك.",
      badU: "أدخل رابطاً صحيحاً يبدأ بـ http:// أو https://",
      upE: "تعذّر حفظ الملف: ", upl: "جارٍ الحفظ…", pv: "السابق", nx: "التالي", fit: "الحجم الأصلي", chromeShow: "إظهار شريط الأدوات",
      fitFill: "ملء", fitContain: "احتواء",
      pgE: "تعذّر فتح الملف بالعارض المخصص، يُعرض بعارض المتصفح.",
      ld: "جارٍ التحميل…",
      cn: "اسم المقرر", nl: "+ محاضرة / درس", noC: "أضف مقرراً دراسياً من القائمة لتبدأ.",
      ttl: "عنوان المحاضرة",
      ph: { h: "عنوان قسم", d: "التعريف…", w: "سؤال اختبار…", m: "آلية العمل…", c: "التصنيف…", p: "نص…" },
      ty: { h: "عنوان", d: "تعريف", w: "سؤال اختبار", m: "آلية", c: "تصنيف", p: "نص" },
      noPg: "أضف محاضرة أو درساً لهذا المقرر.", addB: "أضف قسم:", star: "أضف للمراجعة",
      ex: "الامتحانات", exS: "أضف مادة وتاريخها وسيظهر العد التنازلي.",
      subj: "المادة", dt: "التاريخ", left: "المتبقي", addEx: "+ امتحان", day: "يوم", days: "يوم", today: "اليوم", past: "انتهى",
      rv: "المراجعة", rvS: "الكتل المميّزة بنجمة من كل المحاضرات، مرتبة للمراجعة السريعة.",
      rvE: "ضع نجمة على أي كتلة في محاضرة لتظهر هنا.", prog: "تمت مراجعة", of: "من",
      lang: "English", dark: "داكن / فاتح", exN: "اسم المادة", goTo: "اذهب للمحاضرة",
      nav: "المقررات والمحاضرات", settings: "الإعدادات",
      install: "تثبيت التطبيق على الشاشة الرئيسية", installed: "التطبيق مثبّت ✓",
      installH: "يفتح كتطبيق مستقل ويعمل بدون إنترنت.",
      installHint: "لتثبيت التطبيق: افتح قائمة المتصفح ← «إضافة إلى الشاشة الرئيسية».",
      data: "البيانات", exportT: "تصدير نسخة (JSON)", exportH: "ملف واحد يحتوي كل المقررات والملاحظات.",
      importT: "استيراد نسخة", importH: "يستبدل البيانات الحالية. تُحفظ نسخة احتياطية أولاً.",
      exportOk: "تم تنزيل النسخة الاحتياطية.", importOk: "تم استيراد البيانات.",
      importBad: "الملف ليس نسخة صحيحة من التطبيق.", importConfirm: "استبدال كل البيانات الحالية بالنسخة المستوردة؟",
      replace: "استبدال", cancel: "إلغاء", undo: "تراجع",
      theme: "المظهر", langS: "اللغة", storage: "المساحة المستخدمة",
      syncT: "المزامنة بين الأجهزة", syncOff: "غير مفعّلة — تحتاج خادماً.",
      syncH: "الملف الأصلي كان يحاول المزامنة مع خادم غير موجود. أُزيل ذلك الوهم؛ التطبيق يعمل على هذا الجهاز فقط حتى يُضاف خادم.",
      danger: "منطقة الخطر", reset: "مسح كل البيانات", resetH: "لا يمكن الرجوع بعد إغلاق رسالة التراجع.",
      resetConfirm: "مسح كل المقررات والملاحظات والامتحانات؟",
      del: "حذف", delCourse: "حذف المقرر", delPage: "حذف المحاضرة",
      delCQ: "حذف المقرر وكل محاضراته؟", delPQ: "حذف هذه المحاضرة؟",
      undoDel: "تم الحذف", undoRestore: "تمت الاستعادة",
      saved: "محفوظ على هذا الجهاز", saveFail: "تعذّر الحفظ: مساحة المتصفح ممتلئة. صدّر نسخة الآن.",
      corrupt: "تعذّرت قراءة البيانات المحفوظة. حُفظت نسخة من الملف التالف.",
      restored: "تمت الاستعادة من نسخة احتياطية.", restoreNone: "لا توجد بيانات محفوظة. ابدأ بمقرر جديد.",
      downloadCorrupt: "تنزيل الملف التالف", dismiss: "إغلاق",
      offlineReady: "يعمل بدون إنترنت", swReady: "جاهز للعمل بدون إنترنت",
      fileMissing: "الملف غير موجود على هذا الجهاز", fileRestore: "أعد رفع الملف",
      addCourseFirst: "أضف مقرراً أولاً", course: "المقرر", lecture: "المحاضرة",
      openLecture: "المحاضرات", newLecture: "+ محاضرة", examsEmpty: "لا امتحانات بعد.",
      reviewAll: "كل الملاحظات", searchPh: "ابحث في كل الملاحظات…", noResults: "لا نتائج.",
      moveUp: "أعلى", moveDn: "أسفل", storageOf: "من أصل",
      auto: "تلقائي", darkW: "داكن", lightW: "فاتح",
      langAr: "العربية", langEn: "English",
      sections: "الأقسام", mainNav: "التنقل الرئيسي",
      desc: "مساحة دراسية تعمل بدون إنترنت: مقررات ومحاضرات، ملاحظات، ملفات PDF، روابط، وجدول امتحانات بعدّاد تنازلي."
    },
    en: {
      brand: "My Study Zone", notes: "Courses", exams: "Exam schedule", review: "Review",
      lec: "Courses", nw: "+ Course", untitled: "Untitled lecture", cu: "Untitled course",
      set: "Settings", local: "Local only", localH: "Your data is stored on this device only. There is no sync server.",
      nt: "Notes", fl: "Files", lk: "Links",
      up: "+ Upload file", upH: "PDF, images, video or text. Files stay on your device and work offline.",
      upBig: "That file is over 60 MB. Pick a smaller one.",
      noF: "No files for this lecture yet.", noL: "No links for this lecture yet.",
      ln: "Link title (optional)", lu: "https://…", addL: "+ Add link", cls: "Close",
      linkTitle: "Link title", save: "Save", edit: "Edit",
      videos: "Videos", allVideos: "All videos",
      allVideosH: "Every video in one place, and playback picks up where you stopped.",
      importVideo: "+ Add video", vidH: "mp4, webm, mkv, mov, m4v. Videos stay on your device and work offline.",
      noV: "No videos for this lecture yet.", noVideos: "No videos yet.",
      resume: "Resume", vidBad: "This file would not play. Try mp4 or webm.",
      vidBig: "That video is %s. Free space is %s. Add it anyway?",
      vidQuota: "Not enough space to save this video. Delete something and try again.",
      vidSaving: "Saving the video…",
      annTools: "Annotation tools",
      ann_pen: "Pen", ann_hl: "Highlighter", ann_ruler: "Ruler", ann_erase: "Eraser", ann_laser: "Laser",
      annUndo: "Undo", annRedo: "Redo", annFull: "Fullscreen", annExit: "Exit",
      fmtB: "Bold", fmtI: "Italic", fmtU: "Underline", fmtH: "Highlight", words: "words",
      ext: "Open in browser", lkH: "Tap a link to open it in your browser. Links are not framed inside the app, because most sites block that.",
      badU: "Enter a valid link starting with http:// or https://",
      upE: "Couldn’t save the file: ", upl: "Saving…", pv: "Prev", nx: "Next", fit: "Original size", chromeShow: "Show the toolbar",
      fitFill: "Fill", fitContain: "Contain",
      pgE: "Couldn’t open with the built-in reader; showing the browser viewer.",
      ld: "Loading…",
      cn: "Course name", nl: "+ Lecture / lesson", noC: "Add a course from the list to begin.",
      ttl: "Lecture title",
      ph: { h: "Section heading", d: "Definition…", w: "Exam question…", m: "Mechanism…", c: "Classification…", p: "Text…" },
      ty: { h: "Heading", d: "Definition", w: "Exam Q.", m: "Mechanism", c: "Classification", p: "Text" },
      noPg: "Add a lecture or lesson to this course.", addB: "Add section:", star: "Add to review",
      ex: "Exams", exS: "Add a subject and its date to see the countdown.",
      subj: "Subject", dt: "Date", left: "Left", addEx: "+ Exam", day: "day", days: "days", today: "Today", past: "Done",
      rv: "Review", rvS: "Starred blocks from every lecture, in one place for quick revision.",
      rvE: "Star any block in a lecture and it shows up here.", prog: "Reviewed", of: "of",
      lang: "العربية", dark: "Dark / Light", exN: "Subject name", goTo: "Go to lecture",
      nav: "Courses and lectures", settings: "Settings",
      install: "Install app on home screen", installed: "App installed ✓",
      installH: "Opens as a standalone app and works offline.",
      installHint: "To install: open the browser menu → “Add to Home screen”.",
      data: "Data", exportT: "Export a copy (JSON)", exportH: "One file with every course and note.",
      importT: "Import a copy", importH: "Replaces current data. A backup is saved first.",
      exportOk: "Backup downloaded.", importOk: "Data imported.",
      importBad: "That file isn’t a valid backup of this app.", importConfirm: "Replace all current data with the imported copy?",
      replace: "Replace", cancel: "Cancel", undo: "Undo",
      theme: "Theme", langS: "Language", storage: "Storage used",
      syncT: "Sync between devices", syncOff: "Off — needs a server.",
      syncH: "The original file tried to sync with a server that doesn’t exist. That illusion is gone; the app is local-only until a backend is added.",
      danger: "Danger zone", reset: "Erase all data", resetH: "Cannot be undone after the undo message closes.",
      resetConfirm: "Erase every course, note and exam?",
      del: "Delete", delCourse: "Delete course", delPage: "Delete lecture",
      delCQ: "Delete this course and all its lectures?", delPQ: "Delete this lecture?",
      undoDel: "Deleted", undoRestore: "Restored",
      saved: "Saved on this device", saveFail: "Couldn’t save: browser storage is full. Export a copy now.",
      corrupt: "Couldn’t read the saved data. A copy of the damaged data was kept.",
      restored: "Restored from a backup.", restoreNone: "No saved data yet. Start with a course.",
      downloadCorrupt: "Download damaged data", dismiss: "Dismiss",
      offlineReady: "Works offline", swReady: "Ready to work offline",
      fileMissing: "This file isn’t on this device", fileRestore: "Re-upload the file",
      addCourseFirst: "Add a course first", course: "Course", lecture: "Lecture",
      openLecture: "Lectures", newLecture: "+ Lecture", examsEmpty: "No exams yet.",
      reviewAll: "All notes", searchPh: "Search all notes…", noResults: "No results.",
      moveUp: "Up", moveDn: "Down", storageOf: "of",
      auto: "Auto", darkW: "Dark", lightW: "Light",
      langAr: "العربية", langEn: "English",
      sections: "Sections", mainNav: "Main navigation",
      desc: "An offline study space: courses and lectures, notes, PDF files, links, and an exam countdown."
    }
  };

  /* --------------------------------------------------------------- helpers */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var idSeq = 0;
  function uid() {
    idSeq = (idSeq + 1) % 46656;
    return Date.now().toString(36).slice(-5) + idSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function str(v) { return typeof v === "string" ? v : (typeof v === "number" ? String(v) : ""); }
  function b01(v) { return v ? 1 : 0; }

  /* The device language, asked of the browser rather than the Android shell, so
     the same answer comes from the APK and from the website. navigator.languages
     is the ordered preference list; navigator.language is the fallback. The first
     usable tag decides: anything Arabic (ar, ar-EG, ar_EG) means Arabic, and
     every other language means English. With nothing to go on, the app keeps
     the language it was written in. */
  function deviceLang() {
    var list = [];
    try {
      if (navigator.languages && navigator.languages.length) {
        for (var i = 0; i < navigator.languages.length; i++) list.push(navigator.languages[i]);
      }
      if (navigator.language) list.push(navigator.language);
    } catch (e) { }
    for (var j = 0; j < list.length; j++) {
      var tag = String(list[j] || "").toLowerCase();
      if (!tag) continue;
      return (tag === "ar" || tag.indexOf("ar-") === 0 || tag.indexOf("ar_") === 0) ? "ar" : "en";
    }
    return "ar";
  }

  /* ---------------------------------------------------------------- state */

  var boot = { mode: "fresh", corruptRaw: null, corruptKey: null };
  var S = null;
  var ui = { vw: null, msg: "", sheet: null, undo: null, undoAt: 0 };

  function normalize(raw) {
    var src = isObj(raw) ? raw : {};
    var out = {
      /* langMode is the preference: "auto" follows the device, "ar"/"en" are a
         manual choice. lang is the resolved language every view reads. Both live
         inside the existing state object, so no storage key changed. */
      langMode: src.langMode === "ar" || src.langMode === "en" ? src.langMode : "auto",
      lang: "ar",
      theme: src.theme === "dark" || src.theme === "light" ? src.theme : null,
      tab: ["notes", "videos", "exams", "review"].indexOf(src.tab) > -1 ? src.tab : "notes",
      sub: ["notes", "files", "links", "videos"].indexOf(src.sub) > -1 ? src.sub : "notes",
      courses: [],
      exams: []
    };

    out.lang = out.langMode === "auto" ? deviceLang() : out.langMode;

    var rawCourses = Array.isArray(src.courses) ? src.courses : [];    /* legacy shape: a bare `pages` array at the root, no courses */
    if (!rawCourses.length && Array.isArray(src.pages)) {
      rawCourses = [{ id: uid(), name: "", pages: src.pages }];
    }

    var seen = Object.create(null);
    function freshId(old) {
      var id = str(old);
      if (!id || seen[id]) id = uid();
      seen[id] = 1;
      return id;
    }

    rawCourses.forEach(function (c) {
      if (!isObj(c)) return;
      var course = { id: freshId(c.id), name: str(c.name), pages: [] };
      var pages = Array.isArray(c.pages) ? c.pages : [];
      pages.forEach(function (p) {
        if (!isObj(p)) return;
        var page = { id: freshId(p.id), title: str(p.title), blocks: [], files: [], links: [], videos: [] };
        (Array.isArray(p.blocks) ? p.blocks : []).forEach(function (b) {
          if (!isObj(b)) return;
          var blk = {
            id: freshId(b.id),
            t: TYPES.indexOf(b.t) > -1 ? b.t : "p",
            text: str(b.text),
            star: b01(b.star),
            done: b01(b.done)
          };
          /* inline runs and lists are part of the note, so the loader has to
             carry them through; anything malformed is dropped and the block
             falls back to its plain text */
          if (Array.isArray(b.rich)) {
            var runs = [];
            b.rich.forEach(function (r) {
              if (!isObj(r) || typeof r.s !== "string" || !r.s) return;
              runs.push({ s: r.s, b: r.b ? 1 : 0, i: r.i ? 1 : 0, u: r.u ? 1 : 0, h: r.h ? 1 : 0 });
            });
            if (runs.length) blk.rich = runs;
          }
          if (isObj(b.list) && Array.isArray(b.list.items) && b.list.items.length) {
            var kind = b.list.kind === "ol" ? "ol" : b.list.kind === "task" ? "task" : "ul";
            var items = [];
            b.list.items.forEach(function (it) {
              if (!isObj(it)) return;
              items.push({ t: str(it.t), d: b01(it.d) });
            });
            if (items.length) blk.list = { kind: kind, items: items };
          }
          page.blocks.push(blk);
        });
        function pushFile(f) {
          if (!isObj(f) || !f.id) return;
          var dur = Number(f.dur), pos = Number(f.pos);
          page.files.push({
            id: str(f.id),
            name: str(f.name) || "file",
            url: str(f.url),
            type: str(f.type),
            size: isFinite(Number(f.size)) ? Number(f.size) : 0,
            dur: isFinite(dur) && dur > 0 ? dur : 0,
            pos: isFinite(pos) && pos > 0 ? pos : 0,
            poster: b01(f.poster),
            /* the reader's fit/fill choice is per file; the loader has to
               carry it or the choice is silently lost on the next launch */
            fill: f.fill === "fill" ? "fill" : ""
          });
        }
        (Array.isArray(p.files) ? p.files : []).forEach(pushFile);
        /* the videos array existed for a few minutes in one build; fold it in */
        (Array.isArray(p.videos) ? p.videos : []).forEach(pushFile);
        (Array.isArray(p.links) ? p.links : []).forEach(function (l) {
          if (!isObj(l) || !l.url) return;
          page.links.push({ id: freshId(l.id), title: str(l.title), url: str(l.url) });
        });
        course.pages.push(page);
      });
      out.courses.push(course);
    });

    (Array.isArray(src.exams) ? src.exams : []).forEach(function (e) {
      if (!isObj(e)) return;
      var d = str(e.date);
      out.exams.push({ id: freshId(e.id), name: str(e.name), date: /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "" });
    });

    if (!out.courses.length) {
      var cid = uid(), pid = uid();
      out.courses.push({
        id: cid, name: "",
        pages: [{
          id: pid, title: "",
          blocks: [
            { id: uid(), t: "h", text: "", star: 0, done: 0 },
            { id: uid(), t: "d", text: "", star: 0, done: 0 },
            { id: uid(), t: "m", text: "", star: 0, done: 0 }
          ],
          files: [], links: []
        }]
      });
    }

    var cc = str(src.cc);
    if (!out.courses.some(function (c) { return c.id === cc; })) cc = out.courses[0].id;
    var course = out.courses.filter(function (c) { return c.id === cc; })[0];
    var cur = str(src.cur);
    if (!course.pages.some(function (p) { return p.id === cur; })) cur = course.pages.length ? course.pages[0].id : null;

    out.cc = cc;
    out.cur = cur;
    return out;
  }

  function readKey(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }

  function load() {
    var raw = readKey(KEY);
    if (raw) {
      try {
        S = normalize(JSON.parse(raw));
        boot.mode = "ok";
        return;
      } catch (e) {
        boot.mode = "corrupt";
        boot.corruptRaw = raw;
        /* keep the damaged payload so nothing is destroyed by the next save */
        try {
          boot.corruptKey = CORRUPT_PREFIX + Date.now();
          localStorage.setItem(boot.corruptKey, raw);
        } catch (e2) { boot.corruptKey = null; }
      }
    }
    var candidates = [BACKUP_KEY, LEGACY_BACKUP_KEY];
    for (var i = 0; i < candidates.length; i++) {
      var b = readKey(candidates[i]);
      if (!b) continue;
      try {
        S = normalize(JSON.parse(b));
        boot.mode = raw ? "restored" : "restored";
        return;
      } catch (e) { /* try next */ }
    }
    S = normalize(null);
    boot.mode = raw ? "empty-after-corrupt" : "fresh";
  }

  var saveTimer = null, dirty = false, lastBackup = 0, saveBroken = false;

  function save(now) {
    dirty = true;
    if (now) return flush();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 250);
  }

  function flush() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (!dirty) return;
    var json;
    try { json = JSON.stringify(S); } catch (e) { reportSaveError(e); return; }
    try {
      var t = Date.now();
      if (t - lastBackup > 45000) {
        lastBackup = t;
        var prev = readKey(KEY);
        if (prev && prev.length > 40) { try { localStorage.setItem(BACKUP_KEY, prev); } catch (e) {} }
      }
      localStorage.setItem(KEY, json);
      dirty = false;
      if (saveBroken) { saveBroken = false; renderBanner(); }
    } catch (e) {
      reportSaveError(e);
    }
  }

  function reportSaveError() {
    saveBroken = true;
    renderBanner();
  }

  window.addEventListener("pagehide", function () { save(true); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") save(true);
  });

  /* ------------------------------------------------------------------- L() */

  function L() { return T[S.lang] || T.ar; }
  function course() {
    for (var i = 0; i < S.courses.length; i++) if (S.courses[i].id === S.cc) return S.courses[i];
    return null;
  }
  function page() {
    var c = course();
    if (!c) return null;
    for (var i = 0; i < c.pages.length; i++) if (c.pages[i].id === S.cur) return c.pages[i];
    return null;
  }
  function allPages() {
    var out = [];
    S.courses.forEach(function (c) { c.pages.forEach(function (p) { out.push({ p: p, c: c }); }); });
    return out;
  }
  function findBlock(id) {
    for (var i = 0; i < S.courses.length; i++) {
      var c = S.courses[i];
      for (var j = 0; j < c.pages.length; j++) {
        var p = c.pages[j];
        for (var k = 0; k < p.blocks.length; k++) {
          if (p.blocks[k].id === id) return { b: p.blocks[k], p: p, c: c };
        }
      }
    }
    return null;
  }

  /* ------------------------------------------------------ files (IndexedDB) */

  var idbPromise = null;
  function idb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("no indexedDB")); return; }
      var req = indexedDB.open("my-study-zone", 2);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("files")) db.createObjectStore("files");
        if (!db.objectStoreNames.contains("ann")) db.createObjectStore("ann");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return idbPromise;
  }

  function idbPut(id, blob) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("files", "readwrite");
        tx.objectStore("files").put(blob, id);
        tx.oncomplete = function () { resolve(id); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function idbGet(id) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("files", "readonly");
        var req = tx.objectStore("files").get(id);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }
  function idbDel(id) {
    return idb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("files", "readwrite");
        tx.objectStore("files").delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
      });
    });
  }
  function idbKeys() {
    return idb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("files", "readonly");
        var req = tx.objectStore("files").getAllKeys();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { resolve([]); };
      });
    });
  }

  var urlCache = Object.create(null);

  /* Every uploaded file is stored as a Blob under its id. The record in
     localStorage keeps the original shape {id,name,url,type}; url is the
     idb: scheme so old records that pointed at a host API are recognisable. */
  function resolveFileUrl(file) {
    if (urlCache[file.id]) return Promise.resolve(urlCache[file.id]);
    if (file.url && /^(blob:|data:|https?:)/i.test(file.url) && file.url.indexOf("idb:") !== 0) {
      /* legacy record from the host API: nothing local to load */
      if (/^https?:/i.test(file.url) && file.url.indexOf("/_blob/") === -1) {
        urlCache[file.id] = file.url;
        return Promise.resolve(file.url);
      }
    }
    return idbGet(file.id).then(function (blob) {
      if (!blob) return null;
      var u = URL.createObjectURL(blob);
      urlCache[file.id] = u;
      return u;
    }).catch(function () { return null; });
  }

  function collectFileIds() {
    var ids = Object.create(null);
    allPages().forEach(function (x) {
      (x.p.files || []).forEach(function (f) { ids[f.id] = 1; ids[f.id + ":poster"] = 1; });
    });
    return ids;
  }

  /* remove blobs that no lecture references any more */
  function gcFiles() {
    return idbKeys().then(function (keys) {
      var live = collectFileIds();
      var dead = keys.filter(function (k) { return !live[k]; });
      return Promise.all(dead.map(idbDel));
    }).catch(function () {});
  }

  /* ---------------------------------------------------------------- splash */

  function hideSplash() {
    var s = document.getElementById("splash");
    if (!s) return;
    s.classList.add("out");
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 400);
  }

  /* ------------------------------------------------- counted nouns in Arabic
     Arabic puts the counted noun in a different form for each number band:
     1 singular, 2 dual, 3-10 plural, 11+ (and 0) singular accusative.
     English only needs singular vs plural. */
  var AR_NOUNS = {
    day:     { one: "يوم",     two: "يومان",   few: "أيام",     many: "يومًا" },
    word:    { one: "كلمة",    two: "كلمتان",  few: "كلمات",    many: "كلمة" },
    file:    { one: "ملف",     two: "ملفان",   few: "ملفات",    many: "ملفًا" },
    page:    { one: "صفحة",    two: "صفحتان",  few: "صفحات",    many: "صفحة" },
    lecture: { one: "محاضرة",  two: "محاضرتان", few: "محاضرات", many: "محاضرة" },
    course:  { one: "مقرر",    two: "مقرران",  few: "مقررات",   many: "مقررًا" },
    exam:    { one: "امتحان",  two: "امتحانان", few: "امتحانات", many: "امتحانًا" },
    item:    { one: "كتلة",    two: "كتلتان",  few: "كتل",      many: "كتلة" }
  };
  function cnt(n, key, enOne, enMany) {
    n = Math.abs(Math.round(Number(n) || 0));
    if ((S && S.lang) !== "ar") return n === 1 ? (enOne || enMany) : enMany;
    var f = AR_NOUNS[key];
    if (!f) return enMany || "";
    if (n === 1) return f.one;
    if (n === 2) return f.two;
    if (n >= 3 && n <= 10) return f.few;
    /* exact hundreds and thousands take the singular again: 100 يوم, 200 كلمة */
    if (n >= 100 && n % 100 === 0) return f.one;
    return f.many;
  }

  load();

  /* expose the pieces the view layer needs */
  window.SZ = {
    KEY: KEY, TYPES: TYPES, MAX_FILE_BYTES: MAX_FILE_BYTES,
    deviceLang: deviceLang,
    $: $, $$: $$, esc: esc, uid: uid, str: str, isObj: isObj,
    L: L, cnt: cnt, course: course, page: page, allPages: allPages, findBlock: findBlock,
    save: save, flush: flush, normalize: normalize,
    idbPut: idbPut, idbGet: idbGet, idbDel: idbDel, annDB: idb, resolveFileUrl: resolveFileUrl, gcFiles: gcFiles,
    hideSplash: hideSplash,
    saveBroken: function () { return saveBroken; },
    boot: boot,
    get S() { return S; },
    set S(v) { S = v; },
    get ui() { return ui; }
  };
})();
/* ==========================================================================
   View layer: renders the shell, the three tabs, and the reader.
   ========================================================================== */
(function () {
  "use strict";
  var Z = window.SZ;
  var $ = Z.$, $$ = Z.$$, esc = Z.esc, L = Z.L, TYPES = Z.TYPES, cnt = Z.cnt;
  var ui = Z.ui;


  /* small inline icons: always render, unlike emoji which depend on the device font */
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 11h18"/>',
    star: '<path d="M12 3.6l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17.4l-5.38 2.85 1.03-6L3.3 10l6-.9z"/>',
    doc: '<path d="M6 2.5h7l5 5V21H6z"/><path d="M13 2.5v5h5"/>',
    link: '<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    trash: '<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 14h9l1-14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5V20Z"/><path d="M14.5 6.5l3 3"/>'
  };
  function ico(name, size, filled) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) +
      '" aria-hidden="true" focusable="false" fill="' + (filled ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || "") + "</svg>";
  }

  function S() { return Z.S; }

  /* --------------------------------------------------------------- chrome */

  function renderTop() {
    var l = L();
    document.documentElement.lang = S().lang;
    document.documentElement.dir = S().lang === "ar" ? "rtl" : "ltr";
    document.title = l.brand;
    var sp = document.getElementById("splashTitle");
    if (sp) sp.textContent = l.brand;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", l.desc);
    var at = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (at) at.setAttribute("content", l.brand);
    var sc = document.getElementById("snackClose");
    if (sc) sc.setAttribute("aria-label", l.dismiss);
    $("#brand").textContent = l.brand;
    $("#localChipText").textContent = l.local;
    $("#localChip").title = l.localH;
    $("#navBtn").setAttribute("aria-label", l.nav);
    $("#setBtn").setAttribute("aria-label", l.settings);

    var c = Z.course(), p = Z.page();
    var ctx = $("#ctxText");
    if (c) {
      ctx.innerHTML = "<b>" + esc(c.name || l.cu) + "</b>" +
        (p ? ' <span aria-hidden="true">›</span> ' + esc(p.title || l.untitled) : "");
    } else {
      ctx.textContent = l.noC;
    }
    $("#ctxBar").setAttribute("aria-label", l.nav + ": " + (c ? (c.name || l.cu) : ""));
  }

  var TABS = [
    { k: "notes", ico: "book" },
    { k: "exams", ico: "cal" },
    { k: "review", ico: "star" }
  ];

  function renderNav() {
    var l = L();
    $("#tabs").setAttribute("aria-label", l.sections);
    $("#bottomnav").setAttribute("aria-label", l.mainNav);
    $("#tabs").innerHTML = TABS.map(function (t) {
      return '<button class="tab" data-a="tab" data-v="' + t.k + '" aria-current="' +
        (S().tab === t.k ? "page" : "false") + '">' + l[t.k] + "</button>";
    }).join("");
    $("#bottomnav").innerHTML = TABS.map(function (t) {
      return '<button data-a="tab" data-v="' + t.k + '" aria-current="' +
        (S().tab === t.k ? "page" : "false") + '"><span class="ico" aria-hidden="true">' + ico(t.ico, 22) +
        "</span>" + l[t.k] + "</button>";
    }).join("");
  }

  function renderTree() {
    var l = L();
    var html = '<div class="tree-h"><b>' + esc(l.lec) + "</b>" +
      '<button class="btn p" data-a="newcourse">' + esc(l.nw) + "</button></div>" +
      '<div class="tree">';
    S().courses.forEach(function (c) {
      var on = c.id === S().cc;
      html += '<div class="crs' + (on ? " on" : "") + '">' +
        '<button class="o" data-a="opencourse" data-v="' + c.id + '">' + esc(c.name || l.cu) + "</button>" +
        '<button class="icon-btn" data-a="delcourse" data-v="' + c.id + '" aria-label="' + esc(l.delCourse) + '">' + ico("trash", 19) + "</button>" +
        "</div>";
      if (on) {
        html += '<div class="subtree">';
        c.pages.forEach(function (p) {
          html += '<div class="lec' + (p.id === S().cur ? " on" : "") + '">' +
            '<button class="o" data-a="open" data-v="' + p.id + '">' + esc(p.title || l.untitled) + "</button>" +
            '<button class="icon-btn" data-a="delpage" data-v="' + p.id + '" aria-label="' + esc(l.delPage) + '">' + ico("trash", 19) + "</button>" +
            "</div>";
        });
        html += '<button class="btn" data-a="newpage" style="margin-top:6px">' + esc(l.nl) + "</button></div>";
      }
    });
    html += "</div>";
    $("#treeHost").innerHTML = html;
  }

  /* ----------------------------------------------------------- block view */

  function readText(el) {
    var t = el.innerText != null ? el.innerText : el.textContent;
    return String(t || "").replace(/\u00a0/g, " ").replace(/\r/g, "").replace(/\n+$/, "");
  }

  /* ------------------------------------------------------- rich text model
     Inline formatting is stored as a list of runs ({s, b, i, u, h}), never as
     HTML: the editor serialises what is in the field into that shape, and the
     field is always painted from the shape, so a paste or a reload cannot
     change what the note says. Blocks written before this existed have only
     `text` and render exactly as they did. */

  var RICH_TAGS = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", MARK: "h" };

  function richPlain(rich) {
    var out = "";
    for (var i = 0; rich && i < rich.length; i++) out += rich[i].s || "";
    return out;
  }

  function richHTML(rich) {
    if (!rich || !rich.length) return "";
    return rich.map(function (r) {
      var t = esc(r.s || "");
      if (!t) return "";
      if (r.h) t = "<mark>" + t + "</mark>";
      if (r.u) t = "<u>" + t + "</u>";
      if (r.i) t = "<i>" + t + "</i>";
      if (r.b) t = "<b>" + t + "</b>";
      return t;
    }).join("");
  }

  function applyFmt(kind) {
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    var host = r.commonAncestorContainer;
    if (host && host.nodeType === 3) host = host.parentNode;
    var field = host && host.closest ? host.closest(".tx[contenteditable]") : null;
    if (!field) return;
    if (r.collapsed) return;

    var tag = kind === "b" ? "b" : kind === "i" ? "i" : kind === "u" ? "u" : "mark";
    /* toggle by hand rather than with execCommand: inside a heading the
       browser reports "already bold" from the CSS and execCommand would then
       unbold, which is the wrong answer */
    var holder = host.closest(tag);
    if (holder && field.contains(holder)) {
      var parent = holder.parentNode, frag = document.createDocumentFragment();
      while (holder.firstChild) frag.appendChild(holder.firstChild);
      parent.replaceChild(frag, holder);
      parent.normalize();
    } else {
      var el = document.createElement(tag);
      try {
        el.appendChild(r.extractContents());
        r.insertNode(el);
      } catch (e) { return; }
      sel.removeAllRanges();
      var nr = document.createRange();
      nr.selectNodeContents(el);
      sel.addRange(nr);
    }
    var f = Z.findBlock(field.dataset.b);
    if (f) {
      f.b.text = readText(field);
      f.b.rich = domRich(field);
      if (!richPlain(f.b.rich).length) delete f.b.rich;
      Z.save();
    }
  }

  function domRich(el) {
    var runs = [];
    function push(txt, m) {
      if (!txt) return;
      var last = runs[runs.length - 1];
      if (last && last.b === m.b && last.i === m.i && last.u === m.u && last.h === m.h) {
        last.s += txt;
        return;
      }
      runs.push({ s: txt, b: m.b, i: m.i, u: m.u, h: m.h });
    }
    function walk(node, m) {
      for (var n = node.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) {
          push(n.nodeValue.replace(/\u00a0/g, " "), m);
        } else if (n.nodeType === 1) {
          if (n.tagName === "BR") { push("\n", m); continue; }
          var mm = { b: m.b, i: m.i, u: m.u, h: m.h };
          var tag = RICH_TAGS[n.tagName];
          if (tag) mm[tag] = 1;
          walk(n, mm);
        }
      }
    }
    walk(el, { b: 0, i: 0, u: 0, h: 0 });
    return runs;
  }

  function listText(items) {
    return (items || []).map(function (it) { return it.t || ""; }).join("\n");
  }

  function listV(b, ro) {
    var kind = b.list.kind || "ul";
    var tag = kind === "ol" ? "ol" : "ul";
    var h = '<' + tag + ' class="lst ' + kind + '" data-b="' + b.id + '">';
    (b.list.items || []).forEach(function (it, i) {
      h += '<li class="li' + (it.d ? " done" : "") + '">';
      if (kind === "task") {
        h += '<button class="cb" data-a="tick" data-b="' + b.id + '" data-i="' + i +
          '" role="checkbox" aria-checked="' + (it.d ? "true" : "false") + '"' +
          (ro ? " disabled" : "") + ">" + (it.d ? "✓" : "") + "</button>";
      }
      h += '<div class="tx ltx" dir="auto"';
      if (!ro) h += ' contenteditable="true" spellcheck="true" data-b="' + b.id + '" data-i="' + i + '"';
      h += ">" + esc(it.t || "") + "</div></li>";
    });
    return h + "</" + tag + ">";
  }

  function blockV(b, ro) {
    var l = L();
    var h = '<div class="blk t-' + b.t + (b.t === "h" ? " h" : "") + (b.list ? " has-list" : "") + '">';
    if (b.list) {
      h += listV(b, ro);
    } else {
      h += '<div class="tx" dir="auto" data-ph="' + esc(l.ph[b.t]) + '"';
      if (!ro) h += ' contenteditable="true" spellcheck="true" data-b="' + b.id + '"';
      h += ">" + (b.rich && b.rich.length ? richHTML(b.rich) : esc(b.text)) + "</div>";
    }
    if (!ro) {
      h += '<div class="blk-bar">' +
        '<select data-a="type" data-b="' + b.id + '" aria-label="' + esc(l.addB) + '">' +
        TYPES.map(function (t) {
          return '<option value="' + t + '"' + (t === b.t ? " selected" : "") + ">" + esc(l.ty[t]) + "</option>";
        }).join("") + "</select>" +
        '<span class="spacer"></span>' +
        '<button class="icon-btn star' + (b.star ? " on" : "") + '" data-a="star" data-b="' + b.id +
          '" aria-pressed="' + (b.star ? "true" : "false") + '" title="' + esc(l.star) + '" aria-label="' + esc(l.star) + '">' +
          ico("star", 20, b.star) + "</button>" +
        '<button class="icon-btn" data-a="delblk" data-b="' + b.id + '" aria-label="' + esc(l.del) + '">' + ico("trash", 19) + "</button>" +
        "</div>";
    }
    return h + "</div>";
  }

  /* "# ", "- ", "* ", "1. ", "[ ] " at the start of a block turn it into a
     heading or a list; "**x**" and "*x*" become runs when the closing marker
     is typed. Nothing converts mid-word, because every pattern is anchored at
     the start of the text. */
  function shortcut(b, txt) {
    var m = /^(#{1,3})\s+/.exec(txt);
    if (m) { b.t = "h"; b.text = txt.slice(m[0].length); b.rich = [{ s: b.text, b: 0, i: 0, u: 0, h: 0 }]; return true; }
    m = /^([-*])\s+/.exec(txt);
    if (m) {
      b.list = { kind: "ul", items: [{ t: txt.slice(m[0].length), d: 0 }] };
      b.text = listText(b.list.items);
      return true;
    }
    m = /^(\d+)[.)]\s+/.exec(txt);
    if (m) {
      b.list = { kind: "ol", items: [{ t: txt.slice(m[0].length), d: 0 }] };
      b.text = listText(b.list.items);
      return true;
    }
    m = /^\[\s?\]\s+/.exec(txt);
    if (m) {
      b.list = { kind: "task", items: [{ t: txt.slice(m[0].length), d: 0 }] };
      b.text = listText(b.list.items);
      return true;
    }
    if (/\*\*[^*]+\*\*$/.test(txt)) {
      var head = txt.slice(0, txt.length - 2);
      var at = head.lastIndexOf("**");
      if (at > -1) {
        var pre = head.slice(0, at), mid = head.slice(at + 2);
        b.rich = [];
        if (pre) b.rich.push({ s: pre, b: 0, i: 0, u: 0, h: 0 });
        b.rich.push({ s: mid, b: 1, i: 0, u: 0, h: 0 });
        b.text = pre + mid;
        return true;
      }
    }
    return false;
  }

  /* ---------------------------------------------- editor undo / redo (item 4)
     A snapshot of the page's blocks is taken before a change and coalesced
     while typing continues, so Ctrl+Z steps back a typing run, not a letter.
     It is separate from the app's delete-undo toast. */
  var ED = { stack: [], idx: -1, timer: null };

  function edSnap() {
    var p = Z.page();
    if (!p) return null;
    var a = document.activeElement;
    return {
      blocks: JSON.parse(JSON.stringify(p.blocks || [])),
      cur: (a && a.dataset && a.dataset.b) || null,
      i: (a && a.dataset && a.dataset.i) || null,
      at: Date.now()
    };
  }

  function edSame(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; }
  }

  function edPush(snap) {
    if (!snap) return;
    var top = ED.stack[ED.idx];
    if (top && edSame(top.blocks, snap.blocks)) return;
    ED.stack = ED.stack.slice(0, ED.idx + 1);
    ED.stack.push(snap);
    ED.idx = ED.stack.length - 1;
    if (ED.stack.length > 80) { ED.stack.shift(); ED.idx--; }
  }

  /* before a change: remember the state it is about to leave */
  function edRecord() {
    edPush(edSnap());
    if (ED.timer) clearTimeout(ED.timer);
    ED.timer = setTimeout(edCommit, 750);
  }

  /* once typing stops: remember where it landed, so redo can come back */
  function edCommit() {
    ED.timer = null;
    edPush(edSnap());
  }

  function edApply(snap) {
    var p = Z.page();
    if (!p) return;
    p.blocks = JSON.parse(JSON.stringify(snap.blocks));
    Z.save();
    render();
    setTimeout(function () {
      if (!snap.cur) return;
      var sel = '.ltx[data-b="' + snap.cur + '"]' + (snap.i !== null ? '[data-i="' + snap.i + '"]' : "");
      var el = document.querySelector(sel) || document.querySelector('.tx[data-b="' + snap.cur + '"]');
      if (el) el.focus();
    }, 30);
  }

  function edUndo() {
    if (ED.idx <= 0) return false;
    ED.idx--;
    edApply(ED.stack[ED.idx]);
    return true;
  }

  function edRedo() {
    if (ED.idx >= ED.stack.length - 1) return false;
    ED.idx++;
    edApply(ED.stack[ED.idx]);
    return true;
  }

  /* ------------------------------------------------ word counts (item 6) */

  function countWords(t) {
    var m = String(t || "").trim().match(/[^\s]+/g);
    return m ? m.length : 0;
  }

  function lectureWords() {
    var p = Z.page(), n = 0;
    if (!p) return 0;
    (p.blocks || []).forEach(function (b) {
      if (b.list && b.list.items) b.list.items.forEach(function (it) { n += countWords(it.t); });
      else n += countWords(b.text);
    });
    return n;
  }

  /* Enter on an empty item ends the list; an emptied list turns back into a
     plain block so a note never gets stuck in list mode */
  function endListItem(b, idx) {
    var items = b.list.items || [];
    items.splice(idx, 1);
    if (!items.length) delete b.list;
    b.text = items.length ? listText(items) : "";
    Z.save();
    render();
    setTimeout(function () {
      var sel = b.list
        ? document.querySelector('.ltx[data-b="' + b.id + '"][data-i="' + Math.max(0, idx - 1) + '"]')
        : document.querySelector('.tx[data-b="' + b.id + '"]');
      if (sel) sel.focus();
    }, 40);
  }

  function updateWordCounts() {
    var l0 = L();
    var lec = document.getElementById("wcLec");
    if (lec) lec.textContent = lectureWords() + " " + cnt(lectureWords(), "word", l0.words, l0.words);
    var blk = document.getElementById("wcBlk");
    if (blk) {
      var a = document.activeElement;
      var b = a && a.dataset && a.dataset.b ? Z.findBlock(a.dataset.b) : null;
      var n = 0;
      if (b) {
        if (b.b.list && b.b.list.items) b.b.list.items.forEach(function (it) { n += countWords(it.t); });
        else n += countWords(b.b.text);
      }
      blk.textContent = b ? n + " " + cnt(n, "word", L().words, L().words) : "";
    }
  }

  /* the bar sits above the on-screen keyboard and never covers the caret:
     it is measured against the visual viewport, and the field is nudged only
     when the caret would end up behind it */
  function placeFmtBar() {
    var bar = document.getElementById("fmtbar");
    if (!bar || getComputedStyle(bar).display === "none") return;
    var vv = window.visualViewport;
    var kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    bar.style.bottom = Math.max(58, kb + 8) + "px";
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var r = sel.getRangeAt(0).cloneRange();
    var rects = r.getClientRects();
    var caret = rects.length ? rects[rects.length - 1] : r.getBoundingClientRect();
    if (!caret || !caret.height) return;
    var top = bar.getBoundingClientRect().top;
    if (caret.bottom > top - 10) window.scrollBy(0, Math.ceil(caret.bottom - top + 18));
  }

  function fmtBar() {
    var l = L();
    return '<div class="fmtbar" id="fmtbar" role="toolbar" aria-label="' + esc(l.fmtB) + '">' +
      [["b", l.fmtB, "<b>B</b>"], ["i", l.fmtI, "<i>I</i>"], ["u", l.fmtU, "<u>U</u>"], ["hl", l.fmtH, "A"]]
        .map(function (x) {
          return '<button class="fmbtn' + (x[0] === "hl" ? " fmhl" : "") + '" data-a="fmt" data-v="' + x[0] +
            '" aria-label="' + esc(x[1]) + '" title="' + esc(x[1]) + '">' + x[2] + "</button>";
        }).join("") + '<span class="wc" id="wcBlk"></span></div>';
  }

  function subTabs() {
    var l = L(), s = S().sub;
    return '<div class="subt">' + [["notes", l.nt], ["files", l.fl], ["links", l.lk]].map(function (x) {
      return '<button class="sb" data-a="sub" data-v="' + x[0] + '" aria-current="' +
        (s === x[0] ? "page" : "false") + '">' + esc(x[1]) + "</button>";
    }).join("") + "</div>";
  }

  /* ---------------------------------------------------------------- notes */

  function notesV() {
    var l = L(), c = Z.course();
    if (!c) {
      return '<div class="empty">' + esc(l.noC) +
        '<div class="sheet-actions" style="justify-content:center"><button class="btn p" data-a="newcourse">' +
        esc(l.nw) + "</button></div></div>";
    }
    var head = '<input class="cname" dir="auto" data-a="cname" value="' + esc(c.name) +
      '" placeholder="' + esc(l.cn) + '" aria-label="' + esc(l.cn) + '">';
    var p = Z.page();
    if (!p) {
      return head + '<div class="empty">' + esc(l.noPg) +
        '<div class="sheet-actions" style="justify-content:center"><button class="btn p" data-a="newpage">' +
        esc(l.nl) + "</button></div></div>";
    }
    var body;
    if (S().sub === "files") body = filesV(p);
    else if (S().sub === "links") body = linksV(p);
    else {
      body = p.blocks.map(function (b) { return blockV(b, false); }).join("") +
        '<div class="add"><span class="lbl">' + esc(l.addB) + "</span>" +
        TYPES.map(function (t) {
          return '<button class="chip t-' + t + '" data-a="addblk" data-v="' + t + '">' + esc(l.ty[t]) + "</button>";
        }).join("") + "</div>";
    }
    return head +
      '<input class="title" dir="auto" data-a="title" value="' + esc(p.title) +
      '" placeholder="' + esc(l.ttl) + '" aria-label="' + esc(l.ttl) + '">' +
      (S().sub === "notes" ? '<div class="wc" id="wcLec">' + lectureWords() + " " + cnt(lectureWords(), "word", l.words, l.words) + "</div>" : "") +
      subTabs() + body + (S().sub === "notes" ? fmtBar() : "");
  }

  /* ---------------------------------------------------------------- files */

  function currentItem(list) {
    if (!ui.vw) return null;
    for (var i = 0; i < list.length; i++) if (list[i].id === ui.vw.id) return list[i];
    return null;
  }

  /* ------------------------------------------------ files: docs, images, video */

  function fmtBytes(n) {
    if (!n) return "";
    if (n < 1024) return n + " B";
    if (n < 1048576) return (n / 1024).toFixed(0) + " KB";
    if (n < 1073741824) return (n / 1048576).toFixed(1) + " MB";
    return (n / 1073741824).toFixed(2) + " GB";
  }

  function fmtDur(sec) {
    sec = Math.round(sec || 0);
    if (!sec) return "";
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return h ? h + ":" + p(m) + ":" + p(s) : m + ":" + p(s);
  }

  var VIDEO_RE = /^(video\/)|\.(mp4|webm|mkv|mov|m4v)$/i;

  /* one list, rendered by type */
  function fileKind(f) {
    var t = (f.type || "").toLowerCase();
    var name = f.name || "";
    if (t.indexOf("video/") === 0 || VIDEO_RE.test(name)) return "video";
    if (t.indexOf("pdf") > -1 || /\.pdf$/i.test(name)) return "pdf";
    if (t.indexOf("image/") === 0) return "image";
    if (t.indexOf("text/") === 0 || /\.(txt|md|csv|json)$/i.test(name)) return "text";
    return "other";
  }

  function isVideoFile(file) {
    return VIDEO_RE.test(file.type || "") || VIDEO_RE.test(file.name || "");
  }

  function isPdf(it) {
    return (it.type || "").indexOf("pdf") > -1 || /\.pdf$/i.test(it.name || "");
  }

  function bdi(x) { return '<bdi dir="ltr">' + esc(String(x)) + "</bdi>"; }

  /* Numbers and units must not be reordered by the RTL paragraph around them,
     so every numeric piece is bidi-isolated before it joins the sentence. */
  function fileMeta(f) {
    var bits = [];
    if (f.size) bits.push(bdi(fmtBytes(f.size)));
    if (fileKind(f) === "video" && f.dur) bits.push(bdi(fmtDur(f.dur)));
    if (fileKind(f) === "video" && f.pos > 5) bits.push(esc(L().resume) + " " + bdi(fmtDur(f.pos)));
    return bits.join(" · ");
  }

  function fileRow(f) {
    var l = L(), kind = fileKind(f);
    var pct = kind === "video" && f.dur ? Math.min(100, Math.round((f.pos || 0) / f.dur * 100)) : 0;
    var iconName = kind === "video" ? "play" : kind === "image" ? "image" : "doc";

    return '<div class="item">' +
      '<button class="o2" data-a="openf" data-v="' + f.id + '">' +
      (kind === "video"
        ? '<span class="vthumb" data-poster="' + f.id + '">' + ico("play", 20) + "</span>"
        : '<span class="fthumb">' + ico(iconName, 18) + "</span>") +
      '<span class="fbody"><span class="fname" dir="auto">' + esc(f.name) + "</span>" +
      (fileMeta(f) ? '<span class="meta">' + fileMeta(f) + "</span>" : "") +
      (pct ? '<span class="vbar"><i style="width:' + pct + '%"></i></span>' : "") +
      "</span></button>" +
      '<button class="icon-btn" data-a="delf" data-v="' + f.id + '" aria-label="' + esc(l.del) + '">' + ico("trash", 19) + "</button>" +
      "</div>";
  }

  function filesV(p) {
    var l = L(), fs = p.files || [];
    var cur = ui.vw && ui.vw.k === "f" ? currentItem(fs) : null;
    var h = '<div class="row"><label class="btn p" style="cursor:pointer">' + esc(l.up) +
      '<input type="file" data-a="upload" accept=".pdf,image/*,video/*,.txt,.md,.csv,.json,.docx,.pptx,.mp4,.webm,.mkv,.mov,.m4v" hidden></label></div>' +
      '<p class="sub">' + (ui.msg ? esc(ui.msg) : esc(l.upH)) + "</p>";
    h += fs.length ? fs.map(fileRow).join("") : '<div class="empty">' + esc(l.noF) + "</div>";
    if (cur && !isVideoFile({ type: cur.type, name: cur.name })) h += viewer("f", cur);
    return h;
  }

  /* ------------------------------------------------------------- video bits */

  function findMedia(id) {
    var hit = null;
    Z.allPages().forEach(function (x) {
      (x.p.files || []).forEach(function (f) { if (f.id === id) hit = { f: f, p: x.p, c: x.c }; });
    });
    return hit;
  }

  /* the player opens in a sheet, so it works from the list without a route */
  function videoPlayerSheet(f) {
    var l = L();
    return '<div class="sheet-h"><b class="vt" dir="auto">' + esc(f.name) + "</b>" +
      '<button class="icon-btn" data-a="closeSheet" aria-label="' + esc(l.cls) + '">✕</button></div>' +
      '<div class="player" id="playerBox"><video id="vid" controls playsinline preload="metadata"></video></div>' +
      '<p class="sub" id="vidNote" dir="ltr">' + esc(l.ld) + "</p>";
  }

  function mountVideo(f) {
    var el = document.getElementById("vid");
    if (!el) return;
    var note = document.getElementById("vidNote");
    Z.resolveFileUrl(f).then(function (url) {
      if (!url) { if (note) { note.removeAttribute("dir"); note.textContent = L().fileMissing; } return; }
      el.src = url;
      var start = f.pos || 0;
      el.addEventListener("loadedmetadata", function () {
        if (!f.dur && isFinite(el.duration)) { f.dur = el.duration; Z.save(); }
        if (start > 3 && (!f.dur || start < f.dur - 5)) {
          try { el.currentTime = start; } catch (e) {}
        }
        if (note) note.innerHTML = fileMeta(f) || "";
      });
      var lastSave = 0;
      function remember(force) {
        var t = el.currentTime || 0;
        if (!isFinite(t)) return;
        var now = Date.now();
        if (!force && now - lastSave < 4000) return;
        lastSave = now;
        f.pos = t;
        if (!f.dur && isFinite(el.duration)) f.dur = el.duration;
        Z.save();
      }
      el.addEventListener("timeupdate", function () { remember(false); });
      el.addEventListener("pause", function () { remember(true); });
      el.addEventListener("ended", function () { f.pos = 0; Z.save(); });
      el.addEventListener("error", function () {
        if (note) { note.removeAttribute("dir"); note.textContent = L().vidBad; }
      });
    });
  }

  function mountVideoThumbs() {
    $$(".vthumb[data-poster]").forEach(function (el) {
      if (el.getAttribute("data-loaded")) return;
      el.setAttribute("data-loaded", "1");
      var id = el.getAttribute("data-poster");
      Z.idbGet(id + ":poster").then(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var img = document.createElement("img");
        img.src = url;
        img.alt = "";
        img.addEventListener("load", function () {
          var svg = el.querySelector("svg");
          if (svg) svg.style.display = "none";
        });
        el.appendChild(img);
      }).catch(function () {});
    });
  }

  /* Read duration and a poster frame without ever blocking the list. */
  function probeVideo(blob) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(blob);
      var v = document.createElement("video");
      var done = false;
      var timer = setTimeout(function () { finish({}); }, 9000);
      function finish(data) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { v.removeAttribute("src"); v.load(); } catch (e) {}
        URL.revokeObjectURL(url);
        resolve(data);
      }
      v.preload = "metadata";
      v.muted = true;
      v.playsInline = true;
      v.onerror = function () { finish({}); };
      v.onloadeddata = function () {
        var dur = isFinite(v.duration) ? v.duration : 0;
        try {
          v.currentTime = Math.min(1, (dur || 2) / 2);
          v.onseeked = function () {
            var poster = null;
            try {
              var w = 320;
              var h = Math.round(w * (v.videoHeight || 9) / (v.videoWidth || 16)) || 180;
              var c = document.createElement("canvas");
              c.width = w; c.height = h;
              c.getContext("2d").drawImage(v, 0, 0, w, h);
              poster = c.toDataURL("image/jpeg", 0.6);
            } catch (e) { poster = null; }
            finish({ dur: dur, poster: poster });
          };
        } catch (e) { finish({ dur: dur }); }
      };
      v.src = url;
    });
  }

  /* ------------------------------------------------------------- plain links */

  function findLink(id) {
    var p = Z.page();
    if (!p) return null;
    for (var i = 0; i < (p.links || []).length; i++) if (p.links[i].id === id) return p.links[i];
    return null;
  }

  /* One row: the label, the URL, and a delete control. Tapping the row opens
     the system browser; nothing is framed inside the app. */
  function prettyUrl(u) {
    try {
      var x = new URL(u);
      var out = x.hostname.replace(/^www\./, "") + x.pathname + (x.search || "");
      try { out = decodeURIComponent(out); } catch (e) {}
      return out.slice(0, 120);
    } catch (e) { return u; }
  }

  function linkRow(link) {
    var l = L();
    var host = "";
    try { host = new URL(link.url).hostname.replace(/^www\./, ""); } catch (e) { host = ""; }
    var label = (link.title || "").trim() || host || link.url;
    return '<div class="item">' +
      '<a class="o2 linkrow" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="lname" dir="auto">' + esc(label) + "</span>" +
      "</a>" +
      '<button class="icon-btn" data-a="editlink" data-v="' + link.id + '" aria-label="' + esc(l.edit) + '">' + ico("edit", 19) + "</button>" +
      '<button class="icon-btn" data-a="dell" data-v="' + link.id + '" aria-label="' + esc(l.del) + '">' + ico("trash", 19) + "</button>" +
      "</div>";
  }

  function linksV(p) {
    var l = L(), ls = p.links || [];
    return '<div class="row" style="align-items:stretch">' +
      '<input class="fld" id="lkT" placeholder="' + esc(l.ln) + '" aria-label="' + esc(l.ln) + '">' +
      '<input class="fld" id="lkU" type="url" inputmode="url" dir="ltr" placeholder="' + esc(l.lu) +
        '" aria-label="URL" style="direction:ltr">' +
      '<button class="btn p" data-a="addlink">' + esc(l.addL) + "</button></div>" +
      '<p class="sub">' + (ui.msg ? esc(ui.msg) : esc(l.lkH)) + "</p>" +
      (ls.length ? ls.map(linkRow).join("") : '<div class="empty">' + esc(l.noL) + "</div>");
  }

  /* ---------------------------------------------------------------- exams */

  function examCountdown(dateStr) {
    var l = L();
    if (!dateStr) return "";
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    var d = Math.round((new Date(dateStr + "T00:00:00") - now) / 86400000);
    if (isNaN(d)) return "";
    if (d < 0) return '<span class="cd past">' + esc(l.past) + "</span>";
    if (d === 0) return '<span class="cd soon">' + esc(l.today) + "</span>";
    return '<span class="cd' + (d <= 3 ? " soon" : "") + '">' + bdi(d) + " " +
      esc(cnt(d, "day", l.day, l.days)) + "</span>";
  }

  function examsV() {
    var l = L();
    var list = S().exams.slice().sort(function (a, b) {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });
    var h = "<h1>" + esc(l.ex) + "</h1><p class=\"sub\">" + esc(l.exS) + "</p>";
    if (!list.length) h += '<div class="empty">' + esc(l.examsEmpty) + "</div>";
    h += list.map(function (e) {
      return '<div class="exrow">' +
        '<input class="fld" data-a="exname" data-b="' + e.id + '" value="' + esc(e.name) +
        '" placeholder="' + esc(l.exN) + '" aria-label="' + esc(l.subj) + '">' +
        '<div class="exmeta">' +
        '<input class="fld" type="date" data-a="exdate" data-b="' + e.id + '" value="' + esc(e.date) +
        '" aria-label="' + esc(l.dt) + '" style="direction:ltr">' +
        examCountdown(e.date) +
        '<span class="spacer"></span>' +
        '<button class="icon-btn" data-a="delex" data-b="' + e.id + '" aria-label="' + esc(l.del) + '">' + ico("trash", 19) + "</button>" +
        "</div></div>";
    }).join("");
    h += '<p><button class="btn p" data-a="addex">' + esc(l.addEx) + "</button></p>";
    return h;
  }

  /* --------------------------------------------------------------- review */

  function reviewItems() {
    var items = [];
    Z.allPages().forEach(function (x) {
      x.p.blocks.forEach(function (b) {
        if (b.star && b.text) items.push({ b: b, p: x.p, c: x.c });
      });
    });
    return items;
  }

  function reviewBody() {
    var l = L();
    var q = (ui.q || "").trim().toLowerCase();

    if (q) {
      var found = [];
      Z.allPages().forEach(function (x) {
        x.p.blocks.forEach(function (b) {
          if (b.text && b.text.toLowerCase().indexOf(q) > -1) found.push({ b: b, p: x.p, c: x.c });
        });
        (x.p.links || []).forEach(function (k) {
          if (((k.title || "") + " " + k.url).toLowerCase().indexOf(q) > -1) {
            found.push({
              b: { id: "lnk-" + k.id, t: "p", text: (k.title || k.url) + " — " + k.url, star: 0, done: 0 },
              p: x.p, c: x.c
            });
          }
        });
      });
      if (!found.length) return '<div class="empty">' + esc(l.noResults) + "</div>";
      return found.map(function (i) {
        return '<div class="rv"><div>' + blockV(i.b, true) +
          '<button class="src" data-a="goto" data-v="' + i.p.id + '">' + esc(i.c.name || l.cu) + " › " +
          esc(i.p.title || l.untitled) + "</button></div></div>";
      }).join("");
    }

    var items = reviewItems();
    if (!items.length) return '<div class="empty">' + esc(l.rvE) + "</div>";
    var done = items.filter(function (i) { return i.b.done; }).length;
    var pct = Math.round(done / items.length * 100);
    return "<div>" + esc(l.prog) + " " + bdi(done) + " " + esc(l.of) + " " + bdi(items.length) + "</div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      items.map(function (i) {
        return '<div class="rv' + (i.b.done ? " done" : "") + '">' +
          '<input type="checkbox" data-a="done" data-b="' + i.b.id + '"' + (i.b.done ? " checked" : "") +
          ' aria-label="' + esc(l.prog) + '">' +
          '<div>' + blockV(i.b, true) +
          '<button class="src" data-a="goto" data-v="' + i.p.id + '">' + esc(i.c.name || l.cu) + " › " +
          esc(i.p.title || l.untitled) + "</button></div></div>";
      }).join("");
  }

  function reviewV() {
    var l = L();
    return "<h1>" + esc(l.rv) + "</h1><p class=\"sub\">" + esc(l.rvS) + "</p>" +
      '<input class="fld" id="rq" data-a="rq" type="search" placeholder="' + esc(l.searchPh) +
      '" value="' + esc(ui.q || "") + '" aria-label="' + esc(l.searchPh) + '" style="margin:10px 0">' +
      '<div id="rvBody">' + reviewBody() + "</div>";
  }

  function renderReviewBody() {
    var el = document.getElementById("rvBody");
    if (el) el.innerHTML = reviewBody();
  }

  /* -------------------------------------------------------------- banners */

  function renderBanner() {
    var host = $("#bannerHost");
    if (!host) return;
    var l = L(), parts = [];
    if (Z.saveBroken()) {
      parts.push('<div><b>' + esc(l.saveFail) + '</b><div class="row">' +
        '<button class="btn" data-a="export">' + esc(l.exportT) + "</button></div></div>");
    }
    if (Z.boot.mode === "corrupt" || Z.boot.mode === "empty-after-corrupt") {
      parts.push('<div><b>' + esc(l.corrupt) + "</b><div class=\"row\">" +
        (Z.boot.corruptKey ? '<button class="btn" data-a="dlCorrupt">' + esc(l.downloadCorrupt) + "</button>" : "") +
        '<button class="btn" data-a="dismissBanner">' + esc(l.dismiss) + "</button></div></div>");
    } else if (Z.boot.mode === "restored") {
      parts.push('<div><b>' + esc(l.restored) + '</b><div class="row">' +
        '<button class="btn" data-a="dismissBanner">' + esc(l.dismiss) + "</button></div></div>");
    }
    host.innerHTML = parts.length ? '<div class="banner">' + parts.join("") + "</div>" : "";
  }

  /* ---------------------------------------------------------------- snack */

  var snackTimer = null;
  function snack(text, undoFn) {
    var el = $("#snack"), btn = $("#snackBtn");
    $("#snackText").textContent = text;
    ui.undo = undoFn || null;
    btn.hidden = !undoFn;
    btn.textContent = L().undo;
    el.hidden = false;
    if (snackTimer) clearTimeout(snackTimer);
    snackTimer = setTimeout(function () { el.hidden = true; ui.undo = null; }, 8000);
  }
  function hideSnack() {
    $("#snack").hidden = true;
    ui.undo = null;
    if (snackTimer) { clearTimeout(snackTimer); snackTimer = null; }
  }

  /* --------------------------------------------------------------- render */

  function renderMain() {
    var l = L();
    var m = $("#main");
    m.innerHTML = S().tab === "notes" ? notesV() : S().tab === "exams" ? examsV() : reviewV();
    mountViewer();
    mountVideoThumbs();
    updateWordCounts();
  }

  function render() {
    renderTop();
    renderNav();
    renderTree();
    renderBanner();
    renderMain();
  }

  /* ---------------------------------------------------------- PDF mounting */

  var pdfPromise = null;
  function ensurePdf() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfPromise) return pdfPromise;
    pdfPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "./vendor/pdfjs/pdf.min.js";
      s.onload = function () {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = "./vendor/pdfjs/pdf.worker.min.js";
          resolve(window.pdfjsLib);
        } catch (e) { reject(e); }
      };
      s.onerror = function () { reject(new Error("pdfjs load failed")); };
      document.head.appendChild(s);
    });
    return pdfPromise;
  }

  var PD = null;

  function setLbl(t) { var e = document.getElementById("pdfl"); if (e) e.textContent = t; }

  /* an inset shadow on the cut edge: the only cue that the page continues */
  function markPanCues() {
    var w = document.getElementById("pdfw");
    if (!w) return;
    w.classList.toggle("panx", w.scrollWidth > w.clientWidth + 2);
    w.classList.toggle("pany", w.scrollHeight > w.clientHeight + 2);
  }

  /* the edge page-turn chips: only in fullscreen, disabled at the ends */
  function syncPgBtns() {
    var a = document.getElementById("pgPrevBtn"), b = document.getElementById("pgNextBtn");
    if (!a || !b) return;
    var on = !!(PD && PD.doc);
    a.disabled = !on || PD.pg <= 1;
    b.disabled = !on || PD.pg >= PD.n;
  }

  function syncFitBtn() {
    var b = document.getElementById("fitBtn");
    if (!b) return;
    var fill = !!(PD && PD.mode === "fill");
    b.textContent = fill ? L().fitContain : L().fitFill;
    b.setAttribute("aria-pressed", fill ? "true" : "false");
  }

  function viewer(kind, it) {
    var l = L();
    var head = '<div class="vh"><b class="vt">' + esc(it.name) + "</b>" +
      '<button class="btn" data-a="closev">' + esc(l.cls) + "</button></div>";

    if (isPdf(it)) {
      return '<div class="vw"><div class="rvbar" id="rvbar">' + head +
        '<div class="pdft">' +
        '<button class="btn" data-a="pgprev">' + esc(l.pv) + "</button>" +
        '<span id="pdfl" class="pl" dir="ltr">' + esc(l.ld) + "</span>" +
        '<button class="btn" data-a="pgnext">' + esc(l.nx) + "</button>" +
        '<button class="btn" data-a="zout" aria-label="−">−</button>' +
        '<button class="btn" data-a="zin" aria-label="+">+</button>' +
        '<button class="btn" data-a="zfit">' + esc(l.fit) + "</button>" +
        '<button class="btn" data-a="fitmode" id="fitBtn">' + esc(l.fitFill) + "</button>" +
        '<button class="btn" data-a="annFull" id="annFullBtn">' + esc(l.annFull) + "</button>" +
        '</div></div><div class="pdfwrap" id="pdfwrap">' +
        '<div class="pdfw" id="pdfw"><div class="pdfpage" id="pdfpage">' +
        '<canvas id="pdfc"></canvas><canvas id="annc"></canvas></div></div>' +
        '<button class="rvhandle" id="rvhandle" data-a="chromebar" aria-label="' + esc(l.chromeShow) + '">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>' +
        "</button>" +
        '<div class="pgturn gone" id="pgturn">' +
        '<button class="pgbtn prev" id="pgPrevBtn" data-a="pgprev" aria-label="' + esc(l.pv) + '">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button class="pgbtn next" id="pgNextBtn" data-a="pgnext" aria-label="' + esc(l.nx) + '">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>' +
        "</div>" +
        '<div class="annfab" id="annfab">' +
        '<button class="fabbtn" data-a="annToggle" id="annToggle" aria-expanded="false" aria-label="' + esc(l.annTools) + '">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5V20Z"/><path d="M14.5 6.5l3 3"/></svg>' +
        "</button></div>" +
        '<div id="annbarHost" class="annpanel" hidden></div></div></div>';
    }
    return '<div class="vw">' + head + '<div id="viewerBody"><p class="sub" style="padding:10px 12px">' +
      esc(l.ld) + "</p></div></div>";
  }

  function mountViewer() {
    if (!ui.vw) { PD = null; return; }
    var p = Z.page();
    if (!p) return;
    var it = currentItem(p.files || []);
    if (!it) { ui.vw = null; return; }
    if (isPdf(it)) { mountPdf(it); return; }

    Z.resolveFileUrl(it).then(function (url) {
      var body = document.getElementById("viewerBody");
      if (!body) return;
      if (!url) {
        body.innerHTML = '<p class="sub" style="padding:12px">' + esc(L().fileMissing) + "</p>";
        return;
      }
      var ty = it.type || "";
      if (ty.indexOf("image/") === 0) {
        body.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(it.name) + '">';
      } else if (ty.indexOf("video/") === 0) {
        body.innerHTML = '<video src="' + esc(url) + '" controls playsinline></video>';
      } else if (ty.indexOf("text/") === 0 || /\.(txt|md|csv|json)$/i.test(it.name)) {
        fetch(url).then(function (r) { return r.text(); }).then(function (txt) {
          body.innerHTML = '<pre dir="auto" style="white-space:pre-wrap;padding:12px;margin:0;font-size:.92rem">' +
            esc(txt.slice(0, 200000)) + "</pre>";
        }).catch(function () {
          body.innerHTML = '<p class="sub" style="padding:12px">' + esc(L().fileMissing) + "</p>";
        });
      } else {
        body.innerHTML = '<iframe src="' + esc(url) + '" title="' + esc(it.name) + '"></iframe>';
      }
    });
  }

  function mountPdf(it) {
    var id = it.id;
    if (PD && PD.id === id && PD.doc) { draw(); return; }
    PD = { id: id, name: it.name, doc: null, n: 0, pg: 1, z: 1, tk: 0, url: null,
           mode: it.fill === "fill" ? "fill" : "fit" };
    syncFitBtn();
    syncPgBtns();
    setLbl(L().ld);
    Z.resolveFileUrl(it).then(function (url) {
      if (!url) {
        setLbl(L().fileMissing);
        return;
      }
      PD.url = url;
      return ensurePdf().then(function (lib) {
        /* cmaps and the standard font data ship with the app: without them
           pdf.js substitutes fonts and the glyph metrics come out wrong, which
           is what turns a lecture slide into garbled text. */
        /* pdf.js resolves these against the worker script, not the page, so
           hand it absolute URLs or the fonts 404 silently and every glyph
           falls back to a substitute with the wrong metrics. */
        var vend = new URL("./vendor/pdfjs/", location.href).href;
        return lib.getDocument({
          url: url,
          cMapUrl: vend + "cmaps/",
          cMapPacked: true,
          standardFontDataUrl: vend + "standard_fonts/",
          /* pdf.js skips the bundled standard fonts whenever it is allowed to
             use system ones (useSystemFonts defaults to true in a browser), and
             a system substitute has different metrics and a different glyph
             order. Pin it to the vendored files so a page looks the same on
             every device. */
          useSystemFonts: false,
          disableFontFace: false,
          isEvalSupported: false
        }).promise;
      }).then(function (doc) {
        if (!PD || PD.id !== id) return;
        PD.doc = doc;
        PD.n = doc.numPages;
        draw();
        if (window.SZAnn) window.SZAnn.mount(id, PD.pg);
      });
    }).catch(function () {
      if (PD && PD.id === id) setLbl(L().pgE);
    });
  }

  function draw() {
    if (!PD || !PD.doc) return;
    var cv = document.getElementById("pdfc"), wr = document.getElementById("pdfw");
    if (!cv || !wr) return;
    /* the wrap can change size without a window resize (the reader bar
       reflows, the keyboard opens, a rotation settles late), so watch the
       element itself and repaint when its box actually changes */
    if (window.ResizeObserver && !wr.__ro) {
      wr.__ro = new ResizeObserver(function () {
        var bw = wr.clientWidth, bh = wr.clientHeight;
        if (wr.__bw === bw && wr.__bh === bh) return;
        wr.__bw = bw; wr.__bh = bh;
        if (wr.__t) clearTimeout(wr.__t);
        wr.__t = setTimeout(function () {
          if (PD && PD.doc) draw();
          if (window.SZAnn) window.SZAnn.resize();
        }, 150);
      });
      wr.__ro.observe(wr);
    }
    var tk = ++PD.tk, pn = PD.pg;
    /* Two paints must never share the canvas: pdf.js keeps per-render font
       state, and a second render started while the first is still unwinding
       draws the page twice into the same pixels, which is what turned clean
       text into overlapping glyph soup. Cancel, wait for the old task to
       settle, then paint. */
    var prev = PD.rt ? PD.rt.promise.catch(function () {}) : Promise.resolve();
    if (PD.rt) { try { PD.rt.cancel(); } catch (e) {} PD.rt = null; }
    prev.then(function () {
      if (!PD || tk !== PD.tk) return;
      return PD.doc.getPage(pn);
    }).then(function (pg) {
      if (!pg || !PD || tk !== PD.tk) return;
      var v0 = pg.getViewport({ scale: 1 });
      var reading = document.body.classList.contains("reading");
      var mode = PD.mode === "fill" ? "fill" : "fit";
      var fit;
      if (reading) {
        /* fullscreen has two modes: "fit" shows the whole page with bands
           around it, "fill" covers the screen edge to edge and the page is
           panned with two fingers */
        var availW = Math.max(wr.clientWidth, 200);
        var availH = Math.max(wr.clientHeight, 200);
        fit = mode === "fill"
          ? Math.max(availW / v0.width, availH / v0.height)
          : Math.min((availW - 4) / v0.width, (availH - 4) / v0.height);
      } else {
        fit = Math.max(wr.clientWidth - 4, 220) / v0.width;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var scale = fit * PD.z * dpr;
      /* iOS Safari hands back a blank canvas above a pixel budget, so cap it */
      var MAX_PX = 12000000;
      var px = (v0.width * scale) * (v0.height * scale);
      if (px > MAX_PX) scale = scale * Math.sqrt(MAX_PX / px);
      var vp = pg.getViewport({ scale: scale });
      var sig = pn + ":" + Math.round(vp.width) + "x" + Math.round(vp.height);
      setLbl(pn + " / " + PD.n + " · " + Math.round(PD.z * 100) + "%");
      /* paint into a fresh canvas and swap it in when it is ready: pdf.js
         refuses a second render on a canvas whose previous render has not
         finished unwinding, and that refusal left the visible page blank */
      var fresh = document.createElement("canvas");
      fresh.id = "pdfc";
      fresh.width = Math.floor(vp.width);
      fresh.height = Math.floor(vp.height);
      fresh.style.width = Math.round(vp.width / dpr) + "px";
      fresh.style.height = Math.round(vp.height / dpr) + "px";
      /* the app is an Arabic document (dir="rtl"), and a canvas inherits that
         direction, so pdf.js lays every text run out right-to-left and the
         glyphs land in the wrong order. Pin the canvas to ltr. */
      fresh.dir = "ltr";
      var ctx = fresh.getContext("2d");
      ctx.direction = "ltr";
      PD.done = null;
      var task = pg.render({ canvasContext: ctx, viewport: vp });
      PD.rt = task;
      task.promise.then(function () {
        if (!PD || tk !== PD.tk) return;
        var cur = document.getElementById("pdfc");
        if (cur && cur.parentNode && cur !== fresh) cur.parentNode.replaceChild(fresh, cur);
        PD.done = sig;
        PD.cvs = fresh;
        if (reading && mode === "fill") {
          /* start centred; an RTL scroll container counts offsets the other
             way round, so fall back to the negative value when the positive
             one clamps to zero */
          var maxS = Math.max(0, Math.round(fresh.width / dpr - wr.clientWidth));
          var half = Math.round(maxS / 2);
          wr.scrollLeft = half;
          if (maxS > 2 && Math.abs(wr.scrollLeft) < 1) wr.scrollLeft = -half;
          wr.scrollTop = 0;
        }
        markPanCues();
        if (window.SZAnn) window.SZAnn.resize();
      }).catch(function (e) { PD.err = String(e && e.message || e); });
      if (window.SZAnn) window.SZAnn.resize();
    }).catch(function () {});
  }

  var refitTimer = null;
  window.addEventListener("resize", function () {
    if (refitTimer) clearTimeout(refitTimer);
    refitTimer = setTimeout(function () {
      if (PD && PD.doc) draw();
      if (window.SZAnn) window.SZAnn.resize();
    }, 150);
  });

  function goPage(d) {
    if (!PD || !PD.doc) return;
    var n = PD.pg + d;
    if (n < 1 || n > PD.n) return;
    PD.pg = n;
    var w = document.getElementById("pdfw");
    if (w) w.scrollTop = 0;
    draw();
    syncPgBtns();
    if (window.SZView && window.SZView.showPgTurn) window.SZView.showPgTurn();
    if (window.SZAnn && PD) window.SZAnn.mount(PD.id, n);
  }

  window.SZView = {
    render: render, renderMain: renderMain, renderBanner: renderBanner, renderTop: renderTop,
    snack: snack, hideSnack: hideSnack, readText: readText,
    goPage: goPage, draw: draw, ensurePdf: ensurePdf, syncFitBtn: syncFitBtn, syncPgBtns: syncPgBtns, applyFmt: applyFmt,
    domRich: domRich, richPlain: richPlain, richHTML: richHTML, shortcut: shortcut, listText: listText,
    endListItem: endListItem, edRecord: edRecord, edUndo: edUndo, edRedo: edRedo,
    countWords: countWords, lectureWords: lectureWords, updateWordCounts: updateWordCounts, placeFmtBar: placeFmtBar,
    edDebug: function () { return { idx: ED.idx, len: ED.stack.length }; },
    edCommit: edCommit,
    chrome: function (show) { if (window.SZActions && window.SZActions.chrome) window.SZActions.chrome(show); },
    reviewV: reviewV, reviewBody: reviewBody, renderReviewBody: renderReviewBody,
    get PD() { return PD; },
    set PD(v) { PD = v; },
    isPdf: isPdf, fmtBytes: fmtBytes, mountViewer: mountViewer,
    videoPlayerSheet: videoPlayerSheet, mountVideo: mountVideo,
    mountVideoThumbs: mountVideoThumbs, probeVideo: probeVideo,
    isVideoFile: isVideoFile, fileKind: fileKind, fmtDur: fmtDur,
    findMedia: findMedia
  };
})();
/* ==========================================================================
   Interaction layer: actions, sheets, import/export, service worker, boot.
   ========================================================================== */
(function () {
  "use strict";
  var Z = window.SZ, V = window.SZView;
  var $ = Z.$, esc = Z.esc, L = Z.L, ui = Z.ui;
  var deferredPrompt = null, swReady = false, storageInfo = "";

  function S() { return Z.S; }
  function render() { V.render(); if (ui.sheet === "nav") syncSheetTree(); if (ui.sheet === "settings") paintStorage(); }

  /* ------------------------------------------------------------- undo core */

  function isPristine(c) {
    if (!c || (c.name || "").trim()) return false;
    if (c.pages.length !== 1) return false;
    var p = c.pages[0];
    if ((p.title || "").trim()) return false;
    if ((p.files || []).length || (p.links || []).length) return false;
    return p.blocks.every(function (b) { return !b.text && !b.star; });
  }

  function snapshot() { try { return JSON.stringify(S()); } catch (e) { return null; } }

  function restore(json) {
    if (!json) return;
    Z.S = Z.normalize(JSON.parse(json));
    Z.save(true);
    render();
  }

  function mutate(fn) {
    fn();
    Z.save();
    render();
  }

  function mutateUndo(fn, label) {
    var before = snapshot();
    fn();
    Z.save(true);
    render();
    V.snack(label, function () {
      restore(before);
      V.snack(L().undoRestore);
    });
  }

  /* ----------------------------------------------------------------- sheets */

  function closeSheet() {
    var vid = document.getElementById("vid");
    if (vid) { try { vid.pause(); } catch (e) {} }
    ui.sheet = null;
    ui.vid = null;
    $("#sheetHost").innerHTML = "";
  }

  function openSheet(kind) {
    ui.sheet = kind;
    paintSheet();
  }

  function syncSheetTree() {
    var host = document.getElementById("sheetTree");
    if (host) host.innerHTML = $("#treeHost").innerHTML;
  }

  function paintSheet() {
    var host = $("#sheetHost");
    if (!ui.sheet) { host.innerHTML = ""; return; }
    var l = L(), inner = "";

    if (ui.sheet === "nav") {
      inner = '<div class="sheet-h"><b>' + esc(l.nav) + "</b>" +
        '<button class="icon-btn" data-a="closeSheet" aria-label="' + esc(l.cls) + '">✕</button></div>' +
        '<div class="sheet-sec"><nav class="tabs">' +
        [["notes", l.notes], ["exams", l.exams], ["review", l.review]].map(function (x) {
          return '<button class="tab" data-a="tab" data-v="' + x[0] + '" aria-current="' +
            (S().tab === x[0] ? "page" : "false") + '">' + esc(x[1]) + "</button>";
        }).join("") + "</nav></div>" +
        '<div class="sheet-sec" id="sheetTree"></div>';
    }

    if (ui.sheet === "settings") {
      var sync = window.StudySync ? window.StudySync.status() : { configured: false };
      inner = '<div class="sheet-h"><b>' + esc(l.settings) + "</b>" +
        '<button class="icon-btn" data-a="closeSheet" aria-label="' + esc(l.cls) + '">✕</button></div>' +

        '<div class="sheet-sec">' +
        '<div class="sheet-row"><span class="grow">' + esc(l.langS) +
        '<span class="hint">' + esc(langHint()) + "</span></span></div>" +
        '<div class="seg" role="group" aria-label="' + esc(l.langS) + '">' +
        [["auto", l.auto], ["ar", l.langAr], ["en", l.langEn]].map(function (o) {
          return '<button class="segbtn" data-a="setlang" data-v="' + o[0] + '" aria-pressed="' +
            (S().langMode === o[0] ? "true" : "false") + '">' + esc(o[1]) + "</button>";
        }).join("") + "</div>" +
        '<button class="sheet-row" data-a="theme"><span class="grow">' + esc(l.theme) +
        '<span class="hint">' + esc(themeLabel()) + "</span></span><span aria-hidden=\"true\">◐</span></button>" +
        "</div>" +

        '<div class="sheet-sec">' +
        '<button class="sheet-row" data-a="install"><span class="grow">' + esc(l.install) +
        '<span class="hint">' + esc(deferredPrompt ? l.installH : (isStandalone() ? l.installed : l.installHint)) +
        "</span></span>" + (deferredPrompt ? '<span class="tag">' + esc(l.install) + "</span>" : "") + "</button>" +
        '<div class="sheet-row"><span class="grow">' + esc(l.offlineReady) +
        '<span class="hint">' + esc(swReady ? l.swReady : "—") + "</span></span></div>" +
        "</div>" +

        '<div class="sheet-sec">' +
        '<button class="sheet-row" data-a="export"><span class="grow">' + esc(l.exportT) +
        '<span class="hint">' + esc(l.exportH) + "</span></span><span aria-hidden=\"true\">⤓</span></button>" +
        '<button class="sheet-row" data-a="import"><span class="grow">' + esc(l.importT) +
        '<span class="hint">' + esc(l.importH) + "</span></span><span aria-hidden=\"true\">⤒</span></button>" +
        '<input type="file" id="importFile" accept=".json,application/json" hidden>' +
        '<div class="sheet-row"><span class="grow">' + esc(l.storage) +
        '<span class="hint" id="storageInfo">' + esc(storageInfo || "…") + "</span></span></div>" +
        "</div>" +

        '<div class="sheet-sec">' +
        '<div class="sheet-row"><span class="grow">' + esc(l.syncT) +
        '<span class="hint">' + esc(sync.configured ? l.syncT : l.syncOff) + "</span></span></div>" +
        '<p class="sub" style="margin-top:0">' + esc(l.syncH) + "</p>" +
        "</div>" +

        '<div class="sheet-sec">' +
        '<div class="sheet-row"><span class="grow" style="color:var(--red)">' + esc(l.reset) +
        '<span class="hint">' + esc(l.resetH) + "</span></span></div>" +
        '<div class="sheet-actions"><button class="btn danger" data-a="reset">' + esc(l.reset) + "</button></div>" +
        "</div>";
    }

    if (ui.sheet === "videosheet") {
      var hit = V.findMedia(ui.vid);
      inner = hit ? V.videoPlayerSheet(hit.f)
        : '<div class="sheet-h"><b>' + esc(l.cls) + "</b>" +
          '<button class="icon-btn" data-a="closeSheet" aria-label="' + esc(l.cls) + '">✕</button></div>';
    }

    if (ui.sheet === "linkedit") {
      var target = null;
      (Z.page() && Z.page().links || []).forEach(function (x) { if (x.id === ui.linkEdit) target = x; });
      inner = '<div class="sheet-h"><b>' + esc(l.linkTitle) + "</b>" +
        '<button class="icon-btn" data-a="closeSheet" aria-label="' + esc(l.cls) + '">✕</button></div>' +
        '<div class="sheet-sec">' +
        '<p class="sub" style="margin:0 0 8px;direction:ltr;text-align:start">' +
        esc(target ? target.url : "") + "</p>" +
        '<input class="fld" id="ltitle" value="' + esc(target ? target.title : "") +
        '" placeholder="' + esc(l.ln) + '" aria-label="' + esc(l.linkTitle) + '">' +
        '<div class="sheet-actions">' +
        '<button class="btn p" data-a="savelink">' + esc(l.save) + "</button>" +
        '<button class="btn" data-a="closeSheet">' + esc(l.cancel) + "</button>" +
        "</div></div>";
    }

    if (ui.sheet === "confirm") {
      var cfg = ui.confirm || {};
      inner = '<div class="sheet-h"><b>' + esc(cfg.title || "") + "</b></div>" +
        (cfg.body ? '<p class="sub" style="margin-top:0">' + esc(cfg.body) + "</p>" : "") +
        '<div class="sheet-actions">' +
        '<button class="btn ' + (cfg.danger ? "danger" : "p") + '" data-a="confirmYes">' + esc(cfg.yes || l.replace) + "</button>" +
        '<button class="btn" data-a="closeSheet">' + esc(l.cancel) + "</button></div>";
    }

    host.innerHTML = '<div class="scrim' + (ui.sheet === "confirm" ? " center" : "") +
      '" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true">' + inner + "</div></div>";
    if (ui.sheet === "nav") syncSheetTree();
    if (ui.sheet === "settings") paintStorage();
    if (ui.sheet === "videosheet" && ui.vid) {
      var playing = V.findMedia(ui.vid);
      if (playing) V.mountVideo(playing.f);
    }
  }

  function paintStorage() {
    var el = document.getElementById("storageInfo");
    if (!el) return;
    if (storageInfo) { el.innerHTML = storageInfo; return; }
    if (!navigator.storage || !navigator.storage.estimate) { el.textContent = "—"; return; }
    navigator.storage.estimate().then(function (est) {
      var used = (est.usage || 0) / 1048576;
      var quota = (est.quota || 0) / 1048576;
      storageInfo = '<bdi dir="ltr">' + used.toFixed(1) + " MB</bdi> " + esc(L().storageOf) +
        ' <bdi dir="ltr">' + quota.toFixed(0) + " MB</bdi>";
      var e2 = document.getElementById("storageInfo");
      if (e2) e2.innerHTML = storageInfo;
    }).catch(function () {});
  }

  function askConfirm(title, body, yes, danger, fn) {
    ui.confirm = { title: title, body: body, yes: yes, danger: danger, fn: fn };
    ui.sheet = "confirm";
    paintSheet();
  }

  function themeLabel() {
    var l = L();
    var dark = matchMedia("(prefers-color-scheme: dark)").matches;
    var t = S().theme || "auto";
    if (t === "auto") return l.auto + " · " + (dark ? l.darkW : l.lightW);
    return t === "dark" ? l.darkW : l.lightW;
  }

  /* what the language setting is doing right now: on Auto, name the language
     the device asked for, so the choice is never a mystery */
  function langHint() {
    var l = L();
    var name = S().lang === "ar" ? l.langAr : l.langEn;
    return S().langMode === "auto" ? l.auto + " · " + name : name;
  }

  function isStandalone() {
    return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  }

  /* -------------------------------------------------------- import / export */

  function stamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes());
  }

  /* Inside the Android WebView an <a download> of a blob does nothing, so use
     the system share sheet there and keep the plain download everywhere else. */
  function isAndroidShell() {
    return location.hostname === "appassets.androidplatform.net";
  }

  function deliverBlob(blob, filename, mime) {
    if (isAndroidShell() && window.File && navigator.canShare) {
      var file = null;
      try { file = new File([blob], filename, { type: mime }); } catch (e) { file = null; }
      if (file && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: filename }).catch(function () {});
      }
    }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return null;
  }

  function download(text, filename, mime) {
    deliverBlob(new Blob([text], { type: mime || "application/json" }), filename, mime || "application/json");
  }

  function exportData() {
    var payload = {
      app: "my-study-zone",
      schema: 2,
      exportedAt: new Date().toISOString(),
      note: "Files uploaded in the app are stored separately on the device and are not inside this JSON.",
      data: S()
    };
    download(JSON.stringify(payload, null, 2), "my-study-zone-" + stamp() + ".json");
    V.snack(L().exportOk);
  }

  function importText(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { V.snack(L().importBad); return; }
    var data = parsed && parsed.data ? parsed.data : parsed;
    if (!data || (!data.courses && !data.pages && !data.exams)) { V.snack(L().importBad); return; }
    var incoming = Z.normalize(data);
    askConfirm(L().importT, L().importConfirm, L().replace, false, function () {
      var before = snapshot();
      Z.S = incoming;
      Z.save(true);
      closeSheet();
      render();
      V.snack(L().importOk, function () { restore(before); V.snack(L().undoRestore); });
    });
  }

  /* ---------------------------------------------------------------- actions */

  var ACTIONS = {
    tab: function (v) { S().tab = v; closeSheet(); mutate(function () {}); $("#main").scrollIntoView({ block: "start" }); },
    openNav: function () { openSheet("nav"); },
    settings: function () { openSheet("settings"); },
    closeSheet: function () { closeSheet(); },
    scrim: function (v, t, e) { if (e.target.classList.contains("scrim")) closeSheet(); },

    opencourse: function (v) {
      var c = null;
      S().courses.forEach(function (x) { if (x.id === v) c = x; });
      if (!c) return;
      S().cc = v;
      S().cur = c.pages.length ? c.pages[0].id : null;
      S().tab = "notes";
      ui.vw = null;
      ui.msg = "";
      closeSheet();
      mutate(function () {});
    },
    newcourse: function () {
      /* a fresh install starts with one blank course; reuse it instead of
         piling up empty placeholders */
      if (S().courses.length === 1 && isPristine(S().courses[0])) {
        var only = S().courses[0];
        only.name = "";
        only.pages = [];
        S().cc = only.id;
        S().cur = null;
        S().tab = "notes";
        closeSheet();
        mutate(function () {});
        return;
      }
      var id = Z.uid();
      S().courses.push({ id: id, name: "", pages: [] });
      S().cc = id;
      S().cur = null;
      S().tab = "notes";
      closeSheet();
      mutate(function () {});
    },
    delcourse: function (v) {
      var c = null;
      S().courses.forEach(function (x) { if (x.id === v) c = x; });
      if (!c) return;
      mutateUndo(function () {
        S().courses = S().courses.filter(function (x) { return x.id !== v; });
        if (S().cc === v) {
          var f = S().courses[0];
          S().cc = f ? f.id : null;
          S().cur = f && f.pages.length ? f.pages[0].id : null;
        }
        if (!S().courses.length) {
          var n = Z.normalize(null);
          S().courses = n.courses;
          S().cc = n.cc;
          S().cur = n.cur;
        }
        ui.vw = null;
      }, L().undoDel + ": " + (c.name || L().cu));
    },
    newpage: function () {
      var c = Z.course();
      if (!c) { V.snack(L().addCourseFirst); return; }
      var p = { id: Z.uid(), title: "", blocks: [{ id: Z.uid(), t: "h", text: "", star: 0, done: 0 }], files: [], links: [] };
      c.pages.push(p);
      S().cur = p.id;
      S().tab = "notes";
      S().sub = "notes";
      ui.vw = null;
      closeSheet();
      mutate(function () {});
    },
    open: function (v) {
      S().cur = v;
      S().tab = "notes";
      ui.vw = null;
      ui.msg = "";
      closeSheet();
      mutate(function () {});
    },
    delpage: function (v) {
      var c = Z.course();
      if (!c) return;
      var p = null;
      c.pages.forEach(function (x) { if (x.id === v) p = x; });
      if (!p) return;
      mutateUndo(function () {
        c.pages = c.pages.filter(function (x) { return x.id !== v; });
        if (S().cur === v) S().cur = c.pages.length ? c.pages[0].id : null;
        ui.vw = null;
      }, L().undoDel + ": " + (p.title || L().untitled));
    },

    addblk: function (v) {
      var p = Z.page();
      if (!p) return;
      V.edRecord();
      p.blocks.push({ id: Z.uid(), t: v, text: "", star: 0, done: 0 });
      mutate(function () {});
      var tx = document.querySelectorAll("#main .blk .tx");
      var last = tx[tx.length - 1];
      if (last) last.focus();
    },
    delblk: function (v, t) {
      V.edRecord();
      var p = Z.page(), id = t.dataset.b;
      if (!p) return;
      var b = null;
      p.blocks.forEach(function (x) { if (x.id === id) b = x; });
      if (!b) return;
      mutateUndo(function () {
        p.blocks = p.blocks.filter(function (x) { return x.id !== id; });
      }, L().undoDel);
    },
    star: function (v, t) {
      var f = Z.findBlock(t.dataset.b);
      if (!f) return;
      f.b.star = f.b.star ? 0 : 1;
      mutate(function () {});
    },
    sub: function (v) { S().sub = v; ui.vw = null; ui.msg = ""; mutate(function () {}); },

    openf: function (v) {
      var hit = V.findMedia(v);
      if (hit && V.fileKind(hit.f) === "video") {
        ui.vid = v;
        ui.sheet = "videosheet";
        paintSheet();
        return;
      }
      ui.vw = { k: "f", id: v };
      render();
    },
    editlink: function (v) {
      var link = null;
      (Z.page() && Z.page().links || []).forEach(function (x) { if (x.id === v) link = x; });
      if (!link) return;
      ui.linkEdit = v;
      ui.sheet = "linkedit";
      paintSheet();
      var f = document.getElementById("ltitle");
      if (f) { f.focus(); f.select(); }
    },
    savelink: function () {
      var f = document.getElementById("ltitle");
      var link = null;
      (Z.page() && Z.page().links || []).forEach(function (x) { if (x.id === ui.linkEdit) link = x; });
      if (link && f) {
        link.title = f.value.trim().slice(0, 200);
        Z.save(true);
      }
      closeSheet();
      render();
    },
    chromebar: function () { if (V && V.chrome) V.chrome(true); },
    closev: function () {
      document.body.classList.remove("reading");
      document.body.classList.remove("chrome-hidden");
      ui.vw = null;
      V.PD = null;
      render();
    },
    delf: function (v) {
      var p = Z.page();
      if (!p) return;
      mutateUndo(function () {
        p.files = (p.files || []).filter(function (x) { return x.id !== v; });
        if (ui.vw && ui.vw.id === v) ui.vw = null;
      }, L().undoDel);
    },
    dell: function (v) {
      var p = Z.page();
      if (!p) return;
      mutateUndo(function () {
        p.links = (p.links || []).filter(function (x) { return x.id !== v; });
        if (ui.vw && ui.vw.id === v) ui.vw = null;
      }, L().undoDel);
    },
    addlink: function () {
      var p = Z.page();
      if (!p) return;
      var u = safeU(($("#lkU") && $("#lkU").value || "").trim());
      var t = ($("#lkT") && $("#lkT").value || "").trim();
      if (!u) { ui.msg = L().badU; render(); return; }
      ui.msg = "";
      var item = { id: Z.uid(), title: t, url: u };
      p.links = p.links || [];
      p.links.push(item);
      mutate(function () {});
    },

    pgprev: function () { V.goPage(-1); },
    pgnext: function () { V.goPage(1); },
    zin: function () { if (V.PD && V.PD.doc) { V.PD.z = Math.min(4, V.PD.z * 1.25); V.draw(); } },
    zout: function () { if (V.PD && V.PD.doc) { V.PD.z = Math.max(0.5, V.PD.z / 1.25); V.draw(); } },
    zfit: function () { if (V.PD && V.PD.doc) { V.PD.z = 1; V.draw(); } },
    fitmode: function () {
      if (!V.PD || !V.PD.doc) return;
      V.PD.mode = V.PD.mode === "fill" ? "fit" : "fill";
      var pg = Z.page(), fs = (pg && pg.files) || [], it = null;
      for (var i = 0; i < fs.length; i++) if (fs[i].id === V.PD.id) it = fs[i];
      if (it) {
        var m = V.PD.mode;
        mutate(function () { it.fill = m; });
      }
      V.syncFitBtn();
      V.draw();
    },
    annToggle: function () {
      var panel = document.getElementById("annbarHost");
      var btn = document.getElementById("annToggle");
      if (!panel) return;
      var open = panel.hasAttribute("hidden");
      if (open) panel.removeAttribute("hidden"); else panel.setAttribute("hidden", "");
      if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (window.SZAnn) window.SZAnn.resize();
    },
    fmt: function (v) { V.edRecord(); V.applyFmt(v); },
    tick: function (v, el) {
      V.edRecord();
      var b = el.dataset.b, i = el.dataset.i;
      var f = Z.findBlock(b);
      if (!f || !f.b.list) return;
      var it = f.b.list.items[Number(i)];
      if (!it) return;
      it.d = it.d ? 0 : 1;
      Z.save();
      var btn = document.querySelector('.cb[data-b="' + b + '"][data-i="' + i + '"]');
      if (btn) {
        btn.setAttribute("aria-checked", it.d ? "true" : "false");
        btn.textContent = it.d ? "✓" : "";
        var li = btn.closest(".li");
        if (li) li.classList.toggle("done", !!it.d);
      }
    },
    annTool: function (v) { if (window.SZAnn) window.SZAnn.setTool(v); },
    annColor: function (v) { if (window.SZAnn) window.SZAnn.setColor(v); },
    annWidth: function (v) { if (window.SZAnn) window.SZAnn.setWidth(v); },
    annUndo: function () { if (window.SZAnn) window.SZAnn.undo(); },
    annRedo: function () { if (window.SZAnn) window.SZAnn.redo(); },
    chrome: function (show) {
      var body = document.body;
      if (!body.classList.contains("reading")) {
        body.classList.remove("chrome-hidden");
        body.classList.remove("chrome-gone");
        return;
      }
      var hide = show === undefined ? !body.classList.contains("chrome-hidden") : !show;
      if (hide) {
        body.classList.add("chrome-hidden");
        /* once it has slid away, take it out of the layout so the page really
           owns the screen and can re-fit */
        setTimeout(function () {
          if (body.classList.contains("chrome-hidden")) body.classList.add("chrome-gone");
          if (V && V.draw) V.draw();
          if (window.SZAnn) window.SZAnn.resize();
        }, 230);
      } else {
        body.classList.remove("chrome-gone");
        body.classList.remove("chrome-hidden");
        setTimeout(function () {
          if (V && V.draw) V.draw();
          if (window.SZAnn) window.SZAnn.resize();
        }, 240);
      }
    },
    annFull: function () {
      if (!window.SZAnn) return;
      document.body.classList.toggle("reading");
      /* the page gets the whole screen by default; a double tap brings the
         bar back */
      if (V && V.chrome) V.chrome(false);
      var b = document.getElementById("annFullBtn");
      if (b) b.textContent = document.body.classList.contains("reading") ? L().annExit : L().annFull;
      setTimeout(function () {
        if (V && V.draw) V.draw();
        if (V && V.syncFitBtn) V.syncFitBtn();
        if (V && V.syncPgBtns) V.syncPgBtns();
        if (V && V.showPgTurn) V.showPgTurn();
        shellPaint();
        if (window.SZAnn) window.SZAnn.resize();
      }, 80);
    },

    addex: function () { S().exams.push({ id: Z.uid(), name: "", date: "" }); mutate(function () {}); },
    delex: function (v) {
      mutateUndo(function () {
        S().exams = S().exams.filter(function (x) { return x.id !== v; });
      }, L().undoDel);
    },

    done: function (v, t) {
      var f = Z.findBlock(v);
      if (!f) return;
      f.b.done = t.checked ? 1 : 0;
      mutate(function () {});
    },
    goto: function (v) {
      var hit = null;
      Z.allPages().forEach(function (x) { if (x.p.id === v) hit = x; });
      if (!hit) return;
      S().cc = hit.c.id;
      S().cur = hit.p.id;
      S().tab = "notes";
      S().sub = "notes";
      ui.q = "";
      ui.vw = null;
      closeSheet();
      mutate(function () {});
    },

    undo: function () { if (ui.undo) { var f = ui.undo; ui.undo = null; f(); } V.hideSnack(); },
    dismissSnack: function () { V.hideSnack(); },

    export: function () { exportData(); },
    import: function () { var f = $("#importFile"); if (f) f.click(); },
    dlCorrupt: function () {
      var raw = Z.boot.corruptKey ? localStorage.getItem(Z.boot.corruptKey) : Z.boot.corruptRaw;
      if (raw) download(raw, "my-study-zone-damaged-" + stamp() + ".json");
    },
    dismissBanner: function () { Z.boot.mode = "ok"; V.renderBanner(); },
    reset: function () {
      askConfirm(L().reset, L().resetConfirm, L().reset, true, function () {
        var before = snapshot();
        var fresh = Z.normalize(null);
        Z.S = fresh;
        Z.save(true);
        closeSheet();
        render();
        V.snack(L().undoDel, function () { restore(before); V.snack(L().undoRestore); });
      });
    },
    setlang: function (v) {
      var mode = v === "ar" || v === "en" ? v : "auto";
      S().langMode = mode;
      S().lang = mode === "auto" ? Z.deviceLang() : mode;
      Z.save(true);
      render();
      paintSheet();
    },
    theme: function () {
      var order = ["auto", "light", "dark"];
      var cur = S().theme || "auto";
      var next = order[(order.indexOf(cur) + 1) % 3];
      S().theme = next === "auto" ? null : next;
      applyTheme();
      Z.save(true);
      render();
      paintSheet();
    },
    install: function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; paintSheet(); });
      } else {
        V.snack(isStandalone() ? L().installed : L().installHint);
      }
    },
    confirmYes: function () {
      var fn = ui.confirm && ui.confirm.fn;
      if (fn) fn();
    }
  };

  function safeU(u) {
    if (!u) return "";
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
    try {
      var o = new URL(u);
      return (o.protocol === "https:" || o.protocol === "http:") ? o.href : "";
    } catch (e) { return ""; }
  }

  function applyTheme() {
    var t = S().theme;
    if (t === "dark" || t === "light") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    setTimeout(shellPaint, 0);
  }

  /* The Android shell leaves the system bars transparent and paints the strips
     behind them itself, so it needs the page's own colour at its top and bottom
     edge (otherwise a coloured band shows above and below the reader) and
     whether the theme is dark, for the icon colour. In a browser there is no
     shell and this does nothing. */
  function edgeColor(y) {
    var el = document.elementFromPoint(Math.round(window.innerWidth / 2), y);
    while (el) {
      var c = getComputedStyle(el).backgroundColor || "";
      var m = c.match(/^rgba?\(([^)]+)\)$/);
      if (m) {
        var p = m[1].split(",");
        var a = p.length > 3 ? parseFloat(p[3]) : 1;
        if (a > 0.05) {
          var hex = "#";
          for (var i = 0; i < 3; i++) {
            var v = Math.max(0, Math.min(255, Math.round(parseFloat(p[i])))).toString(16);
            hex += (v.length < 2 ? "0" : "") + v;
          }
          return hex;
        }
      }
      el = el.parentElement;
    }
    return "#ffffff";
  }

  function shellPaint() {
    if (!window.SZShell || !window.SZShell.theme) return;
    var forced = document.documentElement.getAttribute("data-theme");
    var dark = forced ? forced === "dark"
      : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    try {
      window.SZShell.theme(dark, edgeColor(2), edgeColor(window.innerHeight - 2));
    } catch (e) { /* older shells have no bridge */ }
  }
  window.addEventListener("resize", function () { setTimeout(shellPaint, 60); });
  window.addEventListener("orientationchange", function () { setTimeout(shellPaint, 250); });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { setTimeout(shellPaint, 0); });
  }

  /* ------------------------------------------------------------ delegation */

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t) return;
    if (t.tagName === "INPUT" || t.tagName === "SELECT") return;
    var a = t.dataset.a, v = t.dataset.v, id = t.dataset.b;
    var fn = ACTIONS[a];
    if (!fn) return;
    if (a === "scrim") { if (e.target.classList.contains("scrim")) closeSheet(); return; }
    e.preventDefault();
    fn(v, t, e);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ui.sheet) closeSheet();

    if ((e.metaKey || e.ctrlKey) && (e.key === "z" || e.key === "Z")) {
      var a = document.activeElement;
      if (a && a.classList && (a.classList.contains("tx") || a.classList.contains("ltx"))) {
        e.preventDefault();
        if (e.shiftKey) V.edRedo(); else V.edUndo();
        return;
      }
    }

    var t = e.target;
    if (!t || !t.classList || !t.classList.contains("ltx")) return;
    if (e.key !== "Enter" && e.key !== "Backspace") return;
    var f = Z.findBlock(t.dataset.b);
    if (!f || !f.b.list) return;
    var items = f.b.list.items;
    var idx = Number(t.dataset.i) || 0;
    var full = t.textContent || "";

    if (e.key === "Backspace" && full === "") {
      e.preventDefault();
      V.endListItem(f.b, idx);
      return;
    }
    if (e.key !== "Enter" || e.shiftKey) return;
    e.preventDefault();

    var sel = window.getSelection();
    var before = full;
    if (sel && sel.rangeCount) {
      var r = sel.getRangeAt(0);
      var pre = document.createRange();
      pre.selectNodeContents(t);
      pre.setEnd(r.startContainer, r.startOffset);
      before = pre.toString();
    }
    var after = full.slice(before.length);
    if (!before && !after) { V.endListItem(f.b, idx); return; }

    items[idx].t = before;
    items.splice(idx + 1, 0, { t: after, d: 0 });
    f.b.text = V.listText(items);
    Z.save();
    V.render();
    setTimeout(function () {
      var n = document.querySelector('.ltx[data-b="' + f.b.id + '"][data-i="' + (idx + 1) + '"]');
      if (n) {
        n.focus();
        var rr = document.createRange();
        rr.setStart(n, 0);
        rr.collapse(true);
        var ss = window.getSelection();
        ss.removeAllRanges();
        ss.addRange(rr);
      }
    }, 40);
  });

  /* the edge page-turn chips sit over the page, so they get out of the way a
     second after the last touch and come back on the next one */
  (function () {
    var t = null;
    function show() {
      var w = document.getElementById("pgturn");
      if (!w) return;
      w.classList.remove("gone");
      if (t) clearTimeout(t);
      t = setTimeout(function () {
        var x = document.getElementById("pgturn");
        if (x && document.body.classList.contains("reading")) x.classList.add("gone");
      }, 1000);
    }
    window.SZView.showPgTurn = show;
    document.addEventListener("pointerdown", function (e) {
      var w = e.target && e.target.closest ? e.target.closest("#pdfwrap") : null;
      if (w) show();
    }, true);
  })();

  /* double tap anywhere on the page area toggles the reader bar. It is
     detected on the container so it still works with a drawing tool active,
     and a two-finger gesture never counts as a tap. */
  (function () {
    var last = 0, lx = 0, ly = 0, multi = false;
    document.addEventListener("pointerdown", function (e) {
      var w = e.target && e.target.closest ? e.target.closest("#pdfwrap") : null;
      if (!w) return;
      if (e.isPrimary === false) { multi = true; return; }
      var now = Date.now();
      if (now - last < 320 && Math.abs(e.clientX - lx) < 40 && Math.abs(e.clientY - ly) < 40 && !multi) {
        last = 0;
        window.__dbl = (window.__dbl || 0) + 1;
        if (window.SZView && window.SZView.chrome) window.SZView.chrome();
        return;
      }
      last = now; lx = e.clientX; ly = e.clientY; multi = false;
      window.__taps = (window.__taps || 0) + 1;
    }, true);
    document.addEventListener("pointerup", function (e) {
      if (e.pointerType === "touch" && e.isPrimary === false) setTimeout(function () { multi = false; }, 400);
    }, true);
  })();

  /* the formatting bar rides above the keyboard and only exists while a block
     is being edited, so it never covers an idle page */
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && t.classList && (t.classList.contains("tx") || t.classList.contains("ltx")) && t.isContentEditable) {
      document.body.classList.add("editing");
      setTimeout(function () { V.placeFmtBar(); }, 40);
    }
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () { if (V.placeFmtBar) V.placeFmtBar(); });
    window.visualViewport.addEventListener("scroll", function () { if (V.placeFmtBar) V.placeFmtBar(); });
  }

  document.addEventListener("focusout", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("tx")) {
      setTimeout(function () {
        var a = document.activeElement;
        if (!(a && a.classList && a.classList.contains("tx"))) document.body.classList.remove("editing");
      }, 60);
    }
  });

  /* keep the note text plain: pasting never injects markup */
  document.addEventListener("paste", function (e) {
    var t = e.target.closest ? e.target.closest(".tx[contenteditable]") : null;
    if (!t) return;
    e.preventDefault();
    var text = "";
    try { text = (e.clipboardData || window.clipboardData).getData("text/plain") || ""; } catch (err) {}
    if (document.execCommand) {
      document.execCommand("insertText", false, text);
    } else if (e.clipboardData) {
      t.textContent += text;
    }
  });

  /* ------------------------------------------------------------- text input */

  var inputTimer = null;
  document.addEventListener("input", function (e) {
    var t = e.target, a = t.dataset ? t.dataset.a : null, id = t.dataset ? t.dataset.b : null;

    if (t.classList && t.classList.contains("ltx") && id) {
      V.edRecord();
      var lf = Z.findBlock(id);
      if (lf && lf.b.list) {
        var ii = Number(t.dataset.i) || 0;
        lf.b.list.items[ii] = lf.b.list.items[ii] || { t: "", d: 0 };
        lf.b.list.items[ii].t = V.readText(t);
        lf.b.text = listText(lf.b.list.items);
        Z.save();
        V.updateWordCounts();
      }
      return;
    }
    if (t.classList && t.classList.contains("tx") && id) {
      V.edRecord();
      var f = Z.findBlock(id);
      if (f) {
        var txt = V.readText(t);
        /* typing shortcuts: only a prefix at the very start, and only once the
           space or the closing marker has been typed */
        var conv = V.shortcut(f.b, txt);
        if (conv) { Z.save(); V.render(); return; }
        f.b.text = txt;
        f.b.rich = V.domRich(t);
        if (!V.richPlain(f.b.rich).length) delete f.b.rich;
        Z.save();
        V.updateWordCounts();
      }
      return;
    }
    if (a === "cname") {
      var c = Z.course();
      if (!c) return;
      c.name = t.value;
      Z.save();
      var o = document.querySelector(".crs.on > .o");
      if (o) o.textContent = c.name || L().cu;
      var ctx = document.getElementById("ctxText");
      if (ctx) ctx.innerHTML = "<b>" + esc(c.name || L().cu) + "</b>";
      return;
    }
    if (a === "title") {
      var p = Z.page();
      if (!p) return;
      p.title = t.value;
      Z.save();
      var o2 = document.querySelector(".lec.on > .o");
      if (o2) o2.textContent = p.title || L().untitled;
      return;
    }
    if (a === "exname" || a === "exdate") {
      S().exams.forEach(function (x) {
        if (x.id !== id) return;
        if (a === "exname") x.name = t.value;
        else x.date = t.value;
      });
      Z.save();
      if (a === "exdate") render();
      return;
    }
    if (a === "rq") {
      ui.q = t.value;
      if (inputTimer) clearTimeout(inputTimer);
      inputTimer = setTimeout(function () { V.renderReviewBody(); }, 160);
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target, a = t.dataset ? t.dataset.a : null, id = t.dataset ? t.dataset.b : null;
    if (a === "upload") { upload(t); return; }
    if (a === "type" && id) {
      var f = Z.findBlock(id);
      if (f) { f.b.t = t.value; mutate(function () {}); }
      return;
    }
    if (a === "done") { ACTIONS.done(id, t); return; }
    if (t.id === "importFile") {
      var file = t.files && t.files[0];
      if (!file) return;
      var r = new FileReader();
      r.onload = function () { importText(String(r.result || "")); };
      r.onerror = function () { V.snack(L().importBad); };
      r.readAsText(file);
      t.value = "";
    }
  });

  /* ------------------------------------------------------------- video import */

  function importVideo(input) {
    var file = input.files && input.files[0];
    var p = Z.page();
    if (!file || !p) return;
    input.value = "";
    if (!V.isVideoFile(file)) { ui.msg = L().vidBad; render(); return; }
    var pageId = p.id;
    var BIG = 150 * 1024 * 1024;

    function proceed() {
      ui.msg = L().vidSaving;
      render();
      var id = Z.uid();
      Z.idbPut(id, file).then(function () {
        var target = null;
        Z.allPages().forEach(function (x) { if (x.p.id === pageId) target = x.p; });
        if (!target) return;
        target.files = target.files || [];
        target.files.push({
          id: id, name: file.name, url: "idb:" + id, type: file.type || "",
          size: file.size, dur: 0, pos: 0, poster: 0
        });
        ui.msg = "";
        Z.save(true);
        render();

        /* metadata and poster arrive later; the list never waits for them */
        V.probeVideo(file).then(function (info) {
          var rec = null;
          Z.allPages().forEach(function (x) {
            (x.p.files || []).forEach(function (v) { if (v.id === id) rec = v; });
          });
          if (!rec) return;
          if (info && info.dur) rec.dur = info.dur;
          Z.save();
          if (info && info.poster) {
            fetch(info.poster)
              .then(function (r) { return r.blob(); })
              .then(function (blob) { return Z.idbPut(id + ":poster", blob); })
              .then(function () {
                rec.poster = 1;
                Z.save(true);
                if (ui.sheet !== "videosheet") render();
              })
              .catch(function () { render(); });
          } else {
            render();
          }
        });
      }).catch(function () {
        ui.msg = L().vidQuota;
        render();
      });
    }

    function ask() {
      if (!navigator.storage || !navigator.storage.estimate) {
        if (file.size > BIG) {
          askConfirm(L().importVideo,
            L().vidBig.replace("%s", V.fmtBytes(file.size)).replace("%s", "?"),
            L().save, false, proceed);
        } else proceed();
        return;
      }
      navigator.storage.estimate().then(function (est) {
        var free = (est.quota || 0) - (est.usage || 0);
        var tight = free > 0 && file.size > free * 0.5;
        if (file.size > BIG || tight) {
          askConfirm(L().importVideo,
            L().vidBig.replace("%s", V.fmtBytes(file.size)).replace("%s", V.fmtBytes(free)),
            L().save, false, proceed);
        } else {
          proceed();
        }
      }).catch(proceed);
    }

    ask();
  }

  /* ---------------------------------------------------------------- upload */

  function upload(input) {
    var file = input.files && input.files[0];
    var p = Z.page();
    if (!file || !p) return;
    if (V.isVideoFile(file)) { importVideo(input); return; }
    if (file.size > Z.MAX_FILE_BYTES) { ui.msg = L().upBig; render(); return; }
    ui.msg = L().upl;
    render();
    var id = Z.uid(), pageId = p.id;
    Z.idbPut(id, file).then(function () {
      var target = null;
      Z.allPages().forEach(function (x) { if (x.p.id === pageId) target = x.p; });
      if (!target) return;
      var rec = { id: id, name: file.name, url: "idb:" + id, type: file.type || "", size: file.size };
      target.files = target.files || [];
      target.files.push(rec);
      ui.msg = "";
      ui.vw = { k: "f", id: id };
      Z.save(true);
      render();
    }).catch(function (e) {
      ui.msg = L().upE + ((e && (e.message || e.name)) || "");
      render();
    });
  }

  /* ------------------------------------------------------- service worker */

  function requestPersistentStorage() {
    try {
      if (!navigator.storage || !navigator.storage.persist) return;
      navigator.storage.persisted().then(function (already) {
        if (!already) navigator.storage.persist().catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(function (reg) {
      swReady = true;
      if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
    }).catch(function () { swReady = false; });
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (ui.sheet === "settings") paintSheet();
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    V.snack(L().installed);
    if (ui.sheet === "settings") paintSheet();
  });

  /* ---------------------------------------------------------- usage ping */

  /*
     Anonymous launch ping: one fire-and-forget GET per app launch, so the
     maintainer can count the people who open the app, not the downloads.

     What leaves the device: a random id made once and kept on this device, the
     version name, and the platform (android / web). Nothing else - no account,
     no device or build identifier, nothing from the study data.

     To switch it off again, empty USAGE_PING_URL and the app sends nothing
     and stores nothing: it goes back to being as offline as it was.

     The PWA and the Android shell share this one constant, because the APK
     ships this exact file (tools/sync-assets.sh copies it into assets/www).
  */
  var USAGE_PING_URL = "https://script.google.com/macros/s/AKfycbxi7kvgpdVLmu-A2Bazeg3Lz4_iy0DqKKVixS1edEAj4U9fs4DQGyYptzmkYIc3S6w/exec"; /* live collector */
  var APP_VERSION = "2.4";               /* the ping's v; keep in step with versionName in android/app/build.gradle.kts */
  var USAGE_ID_KEY = Z.KEY + "-usage-id"; /* kept apart from the study data, so it is never exported */

  /* The random install id. Created on first run, then reused, so one device
     counts as one user. Not derived from the device, the account or anything
     personal - it is 16 random bytes in hex. With no usable crypto there is no
     id and no ping, rather than a guessable one. */
  function usageId() {
    var id = null;
    try { id = localStorage.getItem(USAGE_ID_KEY); } catch (e) { id = null; }
    if (id && /^[0-9a-f]{32}$/.test(id)) return id;
    id = "";
    try {
      var buf = new Uint8Array(16);
      window.crypto.getRandomValues(buf);
      for (var i = 0; i < buf.length; i++) id += ("0" + buf[i].toString(16)).slice(-2);
    } catch (e) { return ""; }
    try { localStorage.setItem(USAGE_ID_KEY, id); } catch (e) { /* private mode: this launch only */ }
    return id;
  }

  function usagePing() {
    if (!USAGE_PING_URL || !window.fetch) return;
    var id = usageId();
    if (!id) return;
    var url = USAGE_PING_URL + (USAGE_PING_URL.indexOf("?") < 0 ? "?" : "&")
      + "id=" + id
      + "&v=" + encodeURIComponent(APP_VERSION)
      + "&p=" + (window.SZShell ? "android" : "web");
    try {
      /* one attempt, not awaited, never retried: offline, a dead host, a
         blocked request or a slow network all end the same way - nothing
         happens, no message, and the app carries on exactly as before */
      window.fetch(url, { mode: "no-cors", cache: "no-store", keepalive: true })
        .catch(function () { });
    } catch (e) { }
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    applyTheme();
    render();
    Z.hideSplash();
    registerSW();
    requestPersistentStorage();
    Z.gcFiles();
    /* queued behind the first frame, so a slow network can never hold up the
       splash or the first render */
    setTimeout(usagePing, 0);
    if (Z.boot.mode === "corrupt" || Z.boot.mode === "empty-after-corrupt" || Z.boot.mode === "restored") {
      V.renderBanner();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* Let a native shell (the Android WebView wrapper) ask the page to close an
     open sheet before the system back gesture leaves the app. Returns true when
     the page handled the back press. Harmless in a plain browser. */
  window.SZBack = function () {
    /* back leaves fullscreen first, before it closes the reader or the app */
    if (window.SZAnn && window.SZAnn.isFullscreen()) {
      window.SZAnn.exitFullscreen();
      document.body.classList.remove("chrome-hidden");
      var b = document.getElementById("annFullBtn");
      if (b) b.textContent = L().annFull;
      setTimeout(function () { if (V && V.draw) V.draw(); }, 60);
      return true;
    }
    if (ui.sheet) { closeSheet(); return true; }
    if (ui.vw) { ui.vw = null; V.PD = null; render(); return true; }
    return false;
  };

  Z.deliverBlob = deliverBlob;
  window.SZActions = ACTIONS;
})();
