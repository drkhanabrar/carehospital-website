/* ==========================================================================
   CARE — website assistant "Care Saathi" (💬 bottom-left)        v2 · 18 Nov 2026
   --------------------------------------------------------------------------
   A friendly virtual assistant for visitors of the hospital website.

   WHAT IT KNOWS (read from the website itself — nothing is typed twice)
     • doctors          assets/data/doctors.js   (profile, education, milestones,
                        expertise, treatments, timings, languages, reviews, FAQ)
     • research & dev.  assets/data/products.js  (CARE's own products, status, features, FAQ)
     • departments, procedures, facilities, why CARE, reviews, address, timings
                        (index.html — read once, also from the other pages)
     • answers the hospital approved from earlier visitors' questions (CARE server, see below)

   WHAT IT DOES
     • understands questions in English, हिन्दी, اردو (also Hinglish / Marathi words)
       and answers in the language chosen on the website (Hindi / Urdu translations
       come from the website's own dictionary);
     • remembers what you talked about ("what are HER timings?") and this visitor
       (name, language) on this browser only;
     • books an appointment in the chat (department → doctor → day → time → name →
       mobile) and sends it on WhatsApp — or straight into CARE when the hospital's
       CARE server allows website bookings;
     • 👍 / 👎 on every answer. With the CARE server connected, questions it could
       not answer are collected (phone numbers / e-mails removed) for the hospital to
       write an answer once — approved answers are then used for every visitor.
       That is how it learns, safely: nothing medical is "learnt" without a person.

   It is a VIRTUAL assistant and says so; it never gives a diagnosis, medicine or dose.

   OPTIONAL — the CARE server (smarter AI answers + learning + direct booking):
     <script src="js/care-assistant.js" data-server="https://emr.carehospital.in" defer></script>
     and CARE Workstation → Settings → 📱 Patient app → 🌐 Website assistant: ON.
     Without it everything above still works, from the website's own data.
   ========================================================================== */
(function () {
    "use strict";
    // 🧹 14 Dec (Dr Khan: "so many glitches … very bad impression"): the header and send buttons draw their own icons (ci-no) —
    // they never depend on the page's emoji → icon conversion (which showed "◁)", "XX" and "➤➤" when the two files did not match)
    var SPK_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    var SPK_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';
    var SVG_X = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    var SVG_SEND = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10.1 15 12 3.4 13.9z" fill="currentColor"/></svg>';

    var SCRIPT = document.currentScript || (function () { var s = document.getElementsByTagName("script"); for (var i = s.length - 1; i >= 0; i--) if (/care-assistant\.js/.test(s[i].src)) return s[i]; return null; })();
    var SERVER = ((SCRIPT && SCRIPT.getAttribute("data-server")) || window.CARE_ASSISTANT_SERVER || "").replace(/\/+$/, "");
    var SID = "w" + Math.random().toString(36).slice(2, 10);   // 🤖 15 Dec: one chat = one conversation in CARE's review list (no personal data)
    // 🎬 3.27.0 (item 144): procedure video cards added in CARE (window.CARE_PROCEDURES, from assets/data/patient-app.js).
    // Runs NOW (before the page's DOMContentLoaded) so the video player, search and translation see the new cards like the built-in ones.
    (function () {
        var P = window.CARE_PROCEDURES; if (!P || typeof P !== "object") return;
        var grid = document.querySelector(".procedure-grid"); if (!grid) return;
        var D = window.CARE_I18N = window.CARE_I18N || {};
        var addTr = function (en, l, v) { if (!en || !v || en === v) return; D[l] = D[l] || {}; var k = String(en).replace(/\s+/g, " ").trim(); if (!Object.prototype.hasOwnProperty.call(D[l], k)) D[l][k] = String(v); };
        (P.hide || []).forEach(function (t) { var cs = grid.querySelectorAll(".procedure-card"); for (var i = 0; i < cs.length; i++) if (cs[i].getAttribute("data-title") === t && cs[i].parentNode) cs[i].parentNode.removeChild(cs[i]); });
        var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
        (P.items || []).forEach(function (x) {
            if (!x || !x.title || !/^videos\/care-[a-z0-9-]{1,60}\.(mp4|webm)$/.test(x.video || "") || !/^images\/posters\/care-[a-z0-9-]{1,60}\.(jpg|webp)$/.test(x.poster || "")) return;
            var meta = [x.dur ? x.dur : ""].concat(x.meta || []).filter(Boolean), feat = (x.feat || []).filter(Boolean);
            var c = el("div", "procedure-card");
            c.setAttribute("data-video", x.video); c.setAttribute("data-poster", x.poster); c.setAttribute("data-title", x.title);
            c.setAttribute("data-category", x.cat || ""); c.setAttribute("data-subtitle", x.desc || x.short || "");
            c.setAttribute("data-meta", meta.join("|")); c.setAttribute("data-features", feat.join("|")); c.setAttribute("data-care", "1");
            var th = el("div", "video-thumb"), im = el("img"); im.src = x.poster; im.alt = x.title; im.loading = "lazy"; im.decoding = "async"; th.appendChild(im);
            var pb = el("div", "play-btn"); pb.appendChild(el("i", "fa-solid fa-play")); th.appendChild(pb); c.appendChild(th);
            var inf = el("div", "procedure-info");
            inf.appendChild(el("span", "procedure-tag", x.cat || "")); inf.appendChild(el("h3", null, x.title));
            if (x.short) inf.appendChild(el("p", "procedure-short", x.short));
            if (meta.length) { var m = el("div", "procedure-meta"); meta.slice(0, 2).forEach(function (t, i) { m.appendChild(el("span", null, (i === 0 && x.dur ? "⏱ " : "") + t)); }); inf.appendChild(m); }
            if (feat.length) { var f = el("div", "procedure-features"); feat.forEach(function (t) { var sp = el("span"); sp.appendChild(el("i", "fa-solid fa-circle-check")); sp.appendChild(document.createTextNode(" " + t)); f.appendChild(sp); }); inf.appendChild(f); }
            if (x.desc) inf.appendChild(el("p", null, x.desc));
            var b = el("button", "doctor-btn watch-procedure", "Watch Procedure →"); b.type = "button"; inf.appendChild(b);
            c.appendChild(inf); grid.appendChild(c);
            var tr = x.tr || {};
            ["hi", "mr", "ur"].forEach(function (l) { var t = tr[l]; if (!t) return; addTr(x.title, l, t.title); addTr(x.short, l, t.short); addTr(x.desc, l, t.desc); addTr(x.cat, l, t.cat); (x.feat || []).forEach(function (en, i) { addTr(en, l, (t.feat || [])[i]); }); });
        });
    })();
    // 📣 3.27.0 (item 142): the hospital's notice (the same text as on the TV and in Care-Connect) as a slim strip under the menu
    (function () {
        var N = window.CARE_NOTICE; if (!N || !N.text || (N.until && N.until < Date.now())) return;
        var key = "care-notice-" + (N.id || ""); try { if (localStorage.getItem(key)) return; } catch (e) { /* private mode */ }
        function show() {
            if (document.getElementById("careNotice")) return;
            var bar = document.createElement("div"); bar.id = "careNotice"; bar.setAttribute("role", "status"); bar.setAttribute("data-no-translate", "");
            bar.style.cssText = "position:fixed;left:0;right:0;z-index:998;background:#0f766e;color:#fff;font:600 14px/1.4 system-ui,sans-serif;padding:7px 44px 7px 14px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.15)";
            var tx = document.createElement("span"); bar.appendChild(tx);
            var a = null; if (/^https:\/\//.test(N.link || "")) { a = document.createElement("a"); a.href = N.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = " ↗"; a.style.color = "#fff"; bar.appendChild(a); }
            var x = document.createElement("button"); x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "Close");
            x.style.cssText = "position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px";
            x.onclick = function () { bar.remove(); try { localStorage.setItem(key, "1"); } catch (e) { /* */ } };
            bar.appendChild(x);
            var setText = function () { var l = (window.CARE && window.CARE.i18n && window.CARE.i18n.get && window.CARE.i18n.get()) || document.documentElement.lang || "en"; l = String(l).slice(0, 2); tx.textContent = "📣 " + ((N.tr && N.tr[l]) || N.text); bar.dir = l === "ur" ? "rtl" : "ltr"; };
            var place = function () { var h = document.querySelector(".header"); bar.style.top = (h ? Math.max(0, h.getBoundingClientRect().bottom) : 0) + "px"; };
            setText(); document.body.appendChild(bar); place();
            window.addEventListener("scroll", place, { passive: true }); window.addEventListener("resize", place);
            document.addEventListener("care:languagechange", function () { setTimeout(setText, 0); });
        }
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(show, 600); }); else setTimeout(show, 600);
    })();
    function refreshServer() { if (!SERVER && window.CARE_ASSISTANT_SERVER) SERVER = String(window.CARE_ASSISTANT_SERVER).replace(/\/+$/, ""); }
    var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/js\/care-assistant\.js.*$/, "") : "";
    var PHONE = "+919370111449", PHONE_SHOW = "+91 93701 11449", WA = "919370111449";
    // the hospital's official pages (21 Dec 2026) — Care Saathi gives them when asked, and with the contact details
    var SOCIAL = [["Instagram", "@carehospital_in", "https://www.instagram.com/carehospital_in/"], ["Facebook", "facebook.com/carehospital.in", "https://www.facebook.com/carehospital.in/"], ["YouTube", "@CareHospital_in", "https://www.youtube.com/@CareHospital_in"], ["X", "@Carehospitalin", "https://x.com/Carehospitalin"], ["Website", "carehospital.in", "https://carehospital.in/"]];
    var FOLLOW = { en: "Follow us:", hi: "हमें फ़ॉलो करें:", mr: "आम्हाला फॉलो करा:", ur: "ہمیں فالو کریں:" };
    function socialHtml() { return "<p><b>" + esc(FOLLOW[LANG] || FOLLOW.en) + "</b></p><p>" + SOCIAL.map(function (x) { return '<a href="' + x[2] + '" target="_blank" rel="noopener" dir="ltr">' + esc(x[0]) + " — " + esc(x[1]) + "</a>"; }).join("<br>") + "</p>"; }
    var NAME = { en: "CARE Help Desk", hi: "CARE हेल्प डेस्क", mr: "CARE हेल्प डेस्क", ur: "CARE ہیلپ ڈیسک" };   // next update: a standard, hospital-grade name (CARE → Settings → 🤖 AI assistants can change it)

    // ------------------------------------------------------------------ small helpers
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var txt = function (el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; };
    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var store = {
        get: function (k, d) { try { var v = localStorage.getItem("care-asst-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
        set: function (k, v) { try { localStorage.setItem("care-asst-" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
    };
    // 🙋 2026-12: who is using this browser? On public / shared PCs different people come, so the remembered name
    // (and mobile) is forgotten after 12 hours without use, and the visitor can say "I'm not X — I'm Y" or "forget me".
    var VISIT_TTL = 12 * 3600 * 1000;
    function visitor() { var v = store.get("visitor", null); if (!v || !v.name) return null; if (!v.at || Date.now() - v.at > VISIT_TTL) { forgetVisitor(); return null; } return v; }
    function setVisitor(name, mobile) { var v = { name: String(name || "").trim().slice(0, 60), at: Date.now() }; if (mobile) v.mobile = mobile; store.set("visitor", v); }
    function forgetVisitor() { try { localStorage.removeItem("care-asst-visitor"); } catch (e) { /* */ } }
    function siteLang() { try { var l = window.CARE && window.CARE.i18n && window.CARE.i18n.get(); if (l === "hi" || l === "mr" || l === "ur") return l; } catch (e) { /* */ } return "en"; }
    var LANG = "en";   // the language of the current answer
    // the website's own dictionary translates data (doctor degrees, departments …) — unknown words stay as they are
    function tr(s) { if (LANG === "en" || s == null) return s; try { return window.CARE.i18n.t(String(s)) ; } catch (e) { return s; } }
    function loadScript(src) { return new Promise(function (ok) { var s = document.createElement("script"); s.src = BASE + src; s.onload = function () { ok(true); }; s.onerror = function () { ok(false); }; document.head.appendChild(s); }); }

    // ------------------------------------------------------------------ the words of the assistant (EN / HI / UR)
    var W = {
        en: {
            sub: "Virtual assistant · replies in seconds", type: "Ask me anything about the hospital…", send: "Send", call: "Call", wa: "WhatsApp", typing: "typing",
            hello: ["Hello! 👋 You've reached the {n}, CARE Hospital's virtual assistant. Ask me about our doctors, departments, treatments, timings — or I can book your appointment right here.", "Namaste! 🙏 This is the {n}, CARE Hospital's virtual assistant. How can I help you today — a doctor, a treatment, our timings, or an appointment?"],
            back: "Welcome back, {v}! 😊 How can I help you today?",
            chips: ["👨‍⚕️ Our doctors", "🏥 Departments", "🕒 Timings", "📍 Location", "📅 Book appointment", "📲 Patient app", "🔬 Research & Development"],
            thanks: ["You're most welcome! 😊 Anything else I can help with?", "Happy to help! Take care. 🙏 Anything else?"],
            bye: ["Take care! Wishing you good health. 🙏 You can open me any time.", "Goodbye! Stay healthy. 😊"],
            who: "I'm the {n} — the virtual assistant of CARE ENT Clinic & Maternity Home, Chikhli. I know our doctors, departments, treatments, timings and research — and I can book appointments. For medical advice, our doctors are the right people. 🙂",
            emergency: "🚑 This sounds urgent. Please don't wait for a chat — call us now on {p}, or call 108 / 112, or go to the nearest emergency department.",
            medical: "I'm not able to give medical advice, medicines or doses — our doctor needs to see you for that. I can book a consultation for you right now. Shall I?",
            records: "Your own reports, prescriptions and tokens are in the Care-Connect patient app (or ask the reception on {p}). I can only see the hospital's public information.",
            unsure: ["Hmm, I'm not fully sure about that one. 🤔 Our reception will know for sure — call or WhatsApp {p}.", "Good question! I don't have that detail with me. Please call or WhatsApp {p} — they'll help you right away."],
            didYouMean: "Did you mean one of these?",
            doctorsIntro: ["We have {k} specialists at CARE:", "Here are our doctors:"],
            yrs: "years of experience", patientsTreated: "patients treated", speaks: "Speaks", viewProfile: "View full profile",
            eduTitle: "Education & milestones of {d}:", expTitle: "{d} is especially experienced in:", treatTitle: "Treatments with {d}:", timeTitle: "{d}'s OPD timings:", revTitle: "What patients say about {d}:",
            deptIntro: "CARE has these departments:", deptDoctors: "Doctor(s)", servicesTitle: "Services", procIntro: "Our advanced procedures:", facIntro: "Facilities at CARE:",
            rndIntro: "Yes! 🔬 Besides patient care, CARE builds its own healthcare software & devices (Research & Development):", rndMore: "Ask me about any one of them for details.",
            status: { available: "Available", development: "In development", planned: "Planned" },
            hoursIntro: "🕒 Our timings:", addrIntro: "📍 We're at:", mapOpen: "🗺 Open in Google Maps", contactIntro: "📞 Phone & WhatsApp:", emailIntro: "✉ Email:",
            fees: "Consultation fees can change with the type of visit, so please confirm with the reception on {p} — they'll tell you exactly. 🙂",
            noReviews: "We show only real reviews from our patients. You can read what patients say about CARE on Google, or share your own experience.", revGoogle: "⭐ Read our reviews on Google", revWrite: "✍ Write a review",
            whyIntro: "Why patients choose CARE:", reviewsIntro: "A few words from our patients:",
            askBook: "Would you like me to book an appointment?", yesBook: "📅 Yes, book it", moreQ: "❓ Another question",
            // booking
            bStart: "Sure! Let's book your appointment. 📅 Which department do you need?", bDoctor: "Which doctor would you like to see?", bDay: "Which day suits you? (We're closed on Sunday except emergencies.)",
            bTime: "What time works for you on {d}?", bName: "May I have the patient's full name?", bMobile: "And a 10-digit mobile number to confirm the appointment?", bProblem: "In a few words, what is the problem? (or tap Skip)",
            bSkip: "Skip", bSummary: "Please check:", bSend: "✅ Confirm on WhatsApp", bBook: "✅ Confirm booking", bEdit: "✏️ Change", bCancel: "Cancel",
            bSunday: "Sunday is emergency-only, so please pick another day. 🙂", bNoSlots: "No more slots that day — please choose another day.", bBadMobile: "That doesn't look like a 10-digit mobile number. Could you type it again?", bBadName: "Please type the full name (at least 3 letters).",
            bDoneWa: "📝 Your request is ready — it is NOT booked yet. WhatsApp is opening: please press Send there. The reception will call or message you to confirm the time. (In a hurry? Call +91 93701 11449.)", bDone: "Done! 🎉 Your appointment is booked for {d} at {t} with {doc}. Please come 15 minutes early.",
            bDept: "Department", bDoc: "Doctor", bDate: "Date", bTimeL: "Time", bNameL: "Name", bMobL: "Mobile", bProbL: "Problem", today: "Today", tomorrow: "Tomorrow", pickDate: "📅 Another date",
            appIntro: "📲 Our free patient app <b>Care-Connect</b>: your prescriptions, lab reports, appointments, live OPD token, medicine reminders and online consultation — in English, Hindi, Marathi and Urdu.", appDl: "⬇ Download for Android", appHow: "How to install / iPhone", appCode: "You'll need your patient code (printed on your prescription) the first time.",
            langNote: "🌐 You can talk to me in your own language — English, हिन्दी, मराठी or اردو (Hinglish words are fine too). Tap a language or just type:",
            feedbackThanks: "Thank you for the feedback! 🙏", feedbackBad: "Sorry about that. I've noted it so the hospital can improve my answer. You can also call {p}.",
            note: "Virtual assistant · general information only, not medical advice. Please don't share personal health details here."
        },
        hi: {
            sub: "वर्चुअल सहायक · तुरंत जवाब", type: "अस्पताल के बारे में कुछ भी पूछें…", send: "भेजें", call: "कॉल", wa: "व्हाट्सऐप", typing: "लिख रही है",
            hello: ["नमस्ते! 🙏 मैं {n} से बोल रही हूँ — CARE हॉस्पिटल की वर्चुअल सहायक। हमारे डॉक्टर, विभाग, इलाज, समय के बारे में पूछिए — या मैं यहीं आपका अपॉइंटमेंट बुक कर दूँ।", "नमस्ते! 😊 मैं {n} से बोल रही हूँ, CARE हॉस्पिटल की वर्चुअल सहायक। आज आपकी क्या मदद करूँ — डॉक्टर, इलाज, समय या अपॉइंटमेंट?"],
            back: "फिर से स्वागत है, {v}! 😊 आज क्या मदद करूँ?",
            chips: ["👨‍⚕️ हमारे डॉक्टर", "🏥 विभाग", "🕒 समय", "📍 पता", "📅 अपॉइंटमेंट बुक करें", "📲 मरीज़ ऐप", "🔬 रिसर्च और डेवलपमेंट"],
            thanks: ["आपका स्वागत है! 😊 और कुछ मदद करूँ?", "खुशी हुई मदद करके! 🙏 और कुछ?"],
            bye: ["अपना ख़याल रखिए! 🙏 जब चाहें मुझसे फिर पूछ लीजिए।", "धन्यवाद! स्वस्थ रहिए। 😊"],
            who: "मैं {n} से बोल रही हूँ — CARE ENT क्लिनिक और मैटरनिटी होम, चिखली का वर्चुअल सहायक। मुझे हमारे डॉक्टर, विभाग, इलाज, समय और रिसर्च की जानकारी है — और मैं अपॉइंटमेंट बुक कर सकती हूँ। दवा-इलाज की सलाह के लिए हमारे डॉक्टर ही सही हैं। 🙂",
            emergency: "🚑 यह इमरजेंसी लगती है। चैट का इंतज़ार न करें — अभी {p} पर कॉल करें, या 108 / 112 पर कॉल करें, या नज़दीकी इमरजेंसी में जाएँ।",
            medical: "मैं डॉक्टरी सलाह, दवा या डोज़ नहीं बता सकती — इसके लिए डॉक्टर को आपको देखना ज़रूरी है। मैं अभी आपका अपॉइंटमेंट बुक कर दूँ?",
            records: "आपकी रिपोर्ट, पर्चे और टोकन Care-Connect मरीज़ ऐप में हैं (या रिसेप्शन {p} से पूछें)। मुझे केवल अस्पताल की सार्वजनिक जानकारी दिखती है।",
            unsure: ["हम्म, इस बारे में मुझे पक्का नहीं पता। 🤔 रिसेप्शन सही बताएगा — {p} पर कॉल या व्हाट्सऐप करें।", "अच्छा सवाल! यह जानकारी अभी मेरे पास नहीं है। कृपया {p} पर कॉल या व्हाट्सऐप करें।"],
            didYouMean: "क्या आप इनमें से कुछ पूछ रहे थे?",
            doctorsIntro: ["CARE में हमारे {k} विशेषज्ञ हैं:", "हमारे डॉक्टर:"],
            yrs: "साल का अनुभव", patientsTreated: "मरीज़ों का इलाज", speaks: "भाषाएँ", viewProfile: "पूरी प्रोफ़ाइल देखें",
            eduTitle: "{d} की पढ़ाई और उपलब्धियाँ:", expTitle: "{d} का ख़ास अनुभव:", treatTitle: "{d} के साथ इलाज:", timeTitle: "{d} का ओपीडी समय:", revTitle: "{d} के बारे में मरीज़ क्या कहते हैं:",
            deptIntro: "CARE के विभाग:", deptDoctors: "डॉक्टर", servicesTitle: "सेवाएँ", procIntro: "हमारे आधुनिक प्रोसीजर:", facIntro: "CARE की सुविधाएँ:",
            rndIntro: "जी हाँ! 🔬 मरीज़ों की देखभाल के साथ CARE अपने खुद के हेल्थकेयर सॉफ़्टवेयर और डिवाइस भी बनाता है (रिसर्च और डेवलपमेंट):", rndMore: "किसी के बारे में विस्तार से पूछिए।",
            status: { available: "उपलब्ध", development: "विकास में", planned: "योजना में" },
            hoursIntro: "🕒 हमारा समय:", addrIntro: "📍 हमारा पता:", mapOpen: "🗺 गूगल मैप्स में खोलें", contactIntro: "📞 फ़ोन और व्हाट्सऐप:", emailIntro: "✉ ईमेल:",
            fees: "कंसल्टेशन फ़ीस विज़िट के प्रकार के अनुसार बदल सकती है, कृपया रिसेप्शन {p} से पुष्टि करें — वे सही बताएँगे। 🙂",
            noReviews: "हम केवल मरीज़ों की असली समीक्षाएँ दिखाते हैं। गूगल पर पढ़िए कि मरीज़ CARE के बारे में क्या कहते हैं, या अपना अनुभव लिखिए।", revGoogle: "⭐ गूगल पर हमारी समीक्षाएँ पढ़ें", revWrite: "✍ समीक्षा लिखें",
            whyIntro: "मरीज़ CARE क्यों चुनते हैं:", reviewsIntro: "हमारे मरीज़ों के कुछ शब्द:",
            askBook: "क्या मैं आपका अपॉइंटमेंट बुक कर दूँ?", yesBook: "📅 हाँ, बुक करें", moreQ: "❓ और सवाल",
            bStart: "ज़रूर! चलिए अपॉइंटमेंट बुक करते हैं। 📅 किस विभाग में दिखाना है?", bDoctor: "किस डॉक्टर को दिखाना चाहेंगे?", bDay: "कौन सा दिन ठीक रहेगा? (रविवार को सिर्फ़ इमरजेंसी।)",
            bTime: "{d} को कौन सा समय ठीक रहेगा?", bName: "मरीज़ का पूरा नाम बताइए?", bMobile: "अपॉइंटमेंट की पुष्टि के लिए 10 अंकों का मोबाइल नंबर?", bProblem: "कुछ शब्दों में तकलीफ़ बताइए (या छोड़ें दबाएँ)",
            bSkip: "छोड़ें", bSummary: "कृपया जाँच लें:", bSend: "✅ व्हाट्सऐप पर पक्का करें", bBook: "✅ बुकिंग पक्की करें", bEdit: "✏️ बदलें", bCancel: "रद्द करें",
            bSunday: "रविवार को सिर्फ़ इमरजेंसी होती है, कृपया दूसरा दिन चुनें। 🙂", bNoSlots: "उस दिन और समय नहीं बचा — कृपया दूसरा दिन चुनें।", bBadMobile: "यह 10 अंकों का मोबाइल नंबर नहीं लगता। फिर से लिखेंगे?", bBadName: "कृपया पूरा नाम लिखें (कम से कम 3 अक्षर)।",
            bDoneWa: "📝 आपकी रिक्वेस्ट तैयार है — अभी अपॉइंटमेंट पक्का नहीं हुआ है। WhatsApp खुल रहा है: वहाँ Send दबाएँ। रिसेप्शन आपको कॉल या मैसेज करके समय पक्का करेगा। (जल्दी है? +91 93701 11449 पर कॉल करें।)", bDone: "हो गया! 🎉 आपका अपॉइंटमेंट {d} को {t} बजे {doc} के साथ बुक है। कृपया 15 मिनट पहले आएँ।",
            bDept: "विभाग", bDoc: "डॉक्टर", bDate: "तारीख", bTimeL: "समय", bNameL: "नाम", bMobL: "मोबाइल", bProbL: "तकलीफ़", today: "आज", tomorrow: "कल", pickDate: "📅 दूसरी तारीख",
            appIntro: "📲 हमारा मुफ़्त मरीज़ ऐप <b>Care-Connect</b>: आपके पर्चे, लैब रिपोर्ट, अपॉइंटमेंट, लाइव ओपीडी टोकन, दवा की याद और ऑनलाइन परामर्श — English, हिन्दी, मराठी और اردو में।", appDl: "⬇ Android के लिए डाउनलोड करें", appHow: "इंस्टॉल कैसे करें / iPhone", appCode: "पहली बार आपको अपना Care-Connect कोड चाहिए होगा (पर्चे पर छपा है)।",
            langNote: "🌐 आप मुझसे अपनी भाषा में बात कर सकते हैं — हिन्दी, मराठी, English या اردو (Hinglish शब्द भी चलेंगे)। भाषा चुनें या सीधे लिखें:",
            feedbackThanks: "आपकी राय के लिए धन्यवाद! 🙏", feedbackBad: "माफ़ कीजिए। मैंने नोट कर लिया है ताकि अस्पताल मेरा जवाब बेहतर कर सके। आप {p} पर कॉल भी कर सकते हैं।",
            note: "वर्चुअल सहायक · सिर्फ़ आम जानकारी, डॉक्टरी सलाह नहीं। यहाँ अपनी निजी स्वास्थ्य जानकारी न लिखें।"
        },
        mr: {
            sub: "व्हर्च्युअल सहाय्यक · लगेच उत्तर", type: "हॉस्पिटलबद्दल काहीही विचारा…", send: "पाठवा", call: "कॉल", wa: "व्हॉट्सॲप", typing: "लिहीत आहे",
            hello: ["नमस्कार! 🙏 मी {n} मधून बोलत आहे — CARE हॉस्पिटलची व्हर्च्युअल सहाय्यक. आमचे डॉक्टर, विभाग, उपचार, वेळा याबद्दल विचारा — किंवा मी इथेच तुमची अपॉइंटमेंट बुक करू शकते.", "नमस्कार! 🙏 मी {n} मधून बोलत आहे. आज काय मदत करू — डॉक्टर, उपचार, आमच्या वेळा की अपॉइंटमेंट?"],
            back: "पुन्हा स्वागत, {v}! 😊 आज काय मदत करू?",
            chips: ["👨‍⚕️ आमचे डॉक्टर", "🏥 विभाग", "🕒 वेळा", "📍 पत्ता", "📅 अपॉइंटमेंट बुक करा", "📲 रुग्ण ॲप", "🔬 संशोधन आणि विकास"],
            thanks: ["तुमचे स्वागत आहे! 😊 आणखी काही मदत करू?", "मदत करून आनंद झाला! 🙏 आणखी काही?"],
            bye: ["काळजी घ्या! 🙏 कधीही मला पुन्हा विचारा.", "धन्यवाद! निरोगी राहा. 😊"],
            who: "मी {n} मधून बोलत आहे — CARE ENT क्लिनिक आणि मॅटर्निटी होम, चिखलीची व्हर्च्युअल सहाय्यक. मला आमचे डॉक्टर, विभाग, उपचार, वेळा आणि संशोधन माहिती आहे — आणि मी अपॉइंटमेंट बुक करू शकते. वैद्यकीय सल्ल्यासाठी आमचे डॉक्टरच योग्य. 🙂",
            emergency: "🚑 हे तातडीचे वाटते. चॅटची वाट पाहू नका — आत्ताच {p} वर कॉल करा, किंवा 108 / 112 वर कॉल करा, किंवा जवळच्या इमर्जन्सी विभागात जा.",
            medical: "मी वैद्यकीय सल्ला, औषध किंवा डोस सांगू शकत नाही — त्यासाठी डॉक्टरांनी तुम्हाला तपासणे आवश्यक आहे. मी आत्ताच तुमचा सल्ला बुक करू का?",
            records: "तुमचे रिपोर्ट, प्रिस्क्रिप्शन आणि टोकन Care-Connect रुग्ण ॲपमध्ये आहेत (किंवा रिसेप्शन {p} वर विचारा). मला फक्त हॉस्पिटलची सार्वजनिक माहिती दिसते.",
            unsure: ["हम्म, याबद्दल मला नक्की माहिती नाही. 🤔 रिसेप्शन नक्की सांगेल — {p} वर कॉल किंवा व्हॉट्सॲप करा.", "चांगला प्रश्न! ही माहिती सध्या माझ्याकडे नाही. कृपया {p} वर कॉल किंवा व्हॉट्सॲप करा — ते लगेच मदत करतील."],
            didYouMean: "तुम्हाला यापैकी काही विचारायचे होते का?",
            doctorsIntro: ["CARE मध्ये आमचे {k} तज्ज्ञ आहेत:", "आमचे डॉक्टर:"],
            yrs: "वर्षांचा अनुभव", patientsTreated: "रुग्णांवर उपचार", speaks: "भाषा", viewProfile: "संपूर्ण प्रोफाइल पाहा",
            eduTitle: "{d} यांचे शिक्षण आणि यश:", expTitle: "{d} यांचा विशेष अनुभव:", treatTitle: "{d} यांच्याकडील उपचार:", timeTitle: "{d} यांच्या ओपीडी वेळा:", revTitle: "{d} यांच्याबद्दल रुग्ण काय म्हणतात:",
            deptIntro: "CARE चे विभाग:", deptDoctors: "डॉक्टर", servicesTitle: "सेवा", procIntro: "आमच्या आधुनिक प्रोसिजर:", facIntro: "CARE मधील सुविधा:",
            rndIntro: "हो! 🔬 रुग्णसेवेसोबतच CARE स्वतःचे आरोग्य सॉफ्टवेअर आणि उपकरणेही बनवते (संशोधन आणि विकास):", rndMore: "कोणत्याही एकाबद्दल माहितीसाठी विचारा.",
            status: { available: "उपलब्ध", development: "विकसित होत आहे", planned: "नियोजित" },
            hoursIntro: "🕒 आमच्या वेळा:", addrIntro: "📍 आमचा पत्ता:", mapOpen: "🗺 गूगल मॅप्समध्ये उघडा", contactIntro: "📞 फोन आणि व्हॉट्सॲप:", emailIntro: "✉ ईमेल:",
            fees: "सल्ला शुल्क भेटीच्या प्रकारानुसार बदलू शकते, कृपया रिसेप्शन {p} वर खात्री करा — ते नेमके सांगतील. 🙂",
            noReviews: "आम्ही फक्त आमच्या रुग्णांचे खरे रिव्ह्यू दाखवतो. CARE बद्दल रुग्ण Google वर काय म्हणतात ते वाचा, किंवा तुमचा अनुभव सांगा.", revGoogle: "⭐ Google वर आमचे रिव्ह्यू वाचा", revWrite: "✍ रिव्ह्यू लिहा",
            whyIntro: "रुग्ण CARE का निवडतात:", reviewsIntro: "आमच्या रुग्णांचे काही शब्द:",
            askBook: "मी तुमची अपॉइंटमेंट बुक करू का?", yesBook: "📅 हो, बुक करा", moreQ: "❓ आणखी प्रश्न",
            bStart: "नक्की! चला अपॉइंटमेंट बुक करूया. 📅 कोणत्या विभागात दाखवायचे आहे?", bDoctor: "कोणत्या डॉक्टरांना दाखवायचे आहे?", bDay: "कोणता दिवस सोयीचा आहे? (रविवारी फक्त इमर्जन्सी.)",
            bTime: "{d} रोजी कोणती वेळ सोयीची?", bName: "रुग्णाचे पूर्ण नाव सांगा?", bMobile: "अपॉइंटमेंटच्या पुष्टीसाठी 10 अंकी मोबाइल नंबर?", bProblem: "थोडक्यात, काय त्रास आहे? (किंवा Skip दाबा)",
            bSkip: "वगळा", bSummary: "कृपया तपासा:", bSend: "✅ व्हॉट्सॲपवर पक्के करा", bBook: "✅ बुकिंग पक्के करा", bEdit: "✏️ बदला", bCancel: "रद्द करा",
            bSunday: "रविवारी फक्त इमर्जन्सी असते, कृपया दुसरा दिवस निवडा. 🙂", bNoSlots: "त्या दिवशी आणखी वेळ शिल्लक नाही — कृपया दुसरा दिवस निवडा.", bBadMobile: "हा 10 अंकी मोबाइल नंबर वाटत नाही. पुन्हा टाइप कराल का?", bBadName: "कृपया पूर्ण नाव टाइप करा (किमान 3 अक्षरे).",
            bDoneWa: "📝 तुमची विनंती तयार आहे — अजून अपॉइंटमेंट पक्की झालेली नाही. WhatsApp उघडत आहे: तिथे Send दाबा. रिसेप्शन तुम्हाला कॉल किंवा मेसेज करून वेळ पक्की करेल. (घाई आहे? +91 93701 11449 वर कॉल करा.)", bDone: "झाले! 🎉 तुमची अपॉइंटमेंट {d} रोजी {t} वाजता {doc} यांच्याकडे बुक झाली. कृपया 15 मिनिटे आधी या.",
            bDept: "विभाग", bDoc: "डॉक्टर", bDate: "तारीख", bTimeL: "वेळ", bNameL: "नाव", bMobL: "मोबाइल", bProbL: "त्रास", today: "आज", tomorrow: "उद्या", pickDate: "📅 दुसरी तारीख",
            appIntro: "📲 आमचे मोफत रुग्ण ॲप <b>Care-Connect</b>: तुमची प्रिस्क्रिप्शन, लॅब रिपोर्ट, अपॉइंटमेंट, लाइव्ह ओपीडी टोकन, औषधांची आठवण आणि ऑनलाइन सल्ला — English, हिन्दी, मराठी आणि اردو मध्ये.", appDl: "⬇ Android साठी डाउनलोड करा", appHow: "इन्स्टॉल कसे करावे / iPhone", appCode: "पहिल्यांदा तुम्हाला तुमचा रुग्ण कोड लागेल (प्रिस्क्रिप्शनवर छापलेला).",
            langNote: "🌐 तुम्ही माझ्याशी तुमच्या भाषेत बोलू शकता — मराठी, हिन्दी, English किंवा اردو. भाषा निवडा किंवा थेट टाइप करा:",
            feedbackThanks: "तुमच्या अभिप्रायाबद्दल धन्यवाद! 🙏", feedbackBad: "क्षमस्व. मी हे नोंदवले आहे जेणेकरून हॉस्पिटल माझे उत्तर सुधारू शकेल. तुम्ही {p} वर कॉलही करू शकता.",
            note: "व्हर्च्युअल सहाय्यक · फक्त सामान्य माहिती, वैद्यकीय सल्ला नाही. कृपया इथे तुमची वैयक्तिक आरोग्य माहिती लिहू नका."
        },
        ur: {
            sub: "ورچوئل مددگار · فوری جواب", type: "اسپتال کے بارے میں کچھ بھی پوچھیں…", send: "بھیجیں", call: "کال", wa: "واٹس ایپ", typing: "لکھ رہی ہے",
            hello: ["السلام علیکم! 👋 میں {n} سے بول رہی ہوں — CARE ہسپتال کا ورچوئل مددگار۔ ہمارے ڈاکٹر، شعبے، علاج، اوقات کے بارے میں پوچھیں — یا میں یہیں آپ کی اپائنٹمنٹ بک کر دوں۔", "آداب! 😊 میں {n} سے بول رہی ہوں، CARE ہسپتال کا ورچوئل مددگار۔ آج کیا مدد کروں — ڈاکٹر، علاج، اوقات یا اپائنٹمنٹ؟"],
            back: "دوبارہ خوش آمدید، {v}! 😊 آج کیا مدد کروں؟",
            chips: ["👨‍⚕️ ہمارے ڈاکٹر", "🏥 شعبے", "🕒 اوقات", "📍 پتہ", "📅 اپائنٹمنٹ بک کریں", "📲 مریض ایپ", "🔬 ریسرچ اور ڈیولپمنٹ"],
            thanks: ["آپ کا شکریہ! 😊 اور کچھ مدد کروں؟", "مدد کر کے خوشی ہوئی! 🙏 اور کچھ؟"],
            bye: ["اپنا خیال رکھیں! 🙏 جب چاہیں مجھ سے پھر پوچھ لیں۔", "خدا حافظ! صحت مند رہیں۔ 😊"],
            who: "میں {n} سے بول رہی ہوں — CARE ENT کلینک اینڈ میٹرنٹی ہوم، چکھلی کا ورچوئل مددگار۔ مجھے ہمارے ڈاکٹر، شعبوں، علاج، اوقات اور ریسرچ کی معلومات ہیں — اور میں اپائنٹمنٹ بک کر سکتی ہوں۔ طبی مشورے کے لیے ہمارے ڈاکٹر ہی صحیح ہیں۔ 🙂",
            emergency: "🚑 یہ ایمرجنسی لگتی ہے۔ چیٹ کا انتظار نہ کریں — ابھی {p} پر کال کریں، یا 108 / 112 پر کال کریں، یا قریبی ایمرجنسی میں جائیں۔",
            medical: "میں ڈاکٹری مشورہ، دوا یا خوراک نہیں بتا سکتی — اس کے لیے ڈاکٹر کا آپ کو دیکھنا ضروری ہے۔ کیا میں ابھی آپ کا مشورہ بک کر دوں؟",
            records: "آپ کی رپورٹ، نسخے اور ٹوکن Care-Connect مریض ایپ میں ہیں (یا ریسیپشن {p} سے پوچھیں)۔ مجھے صرف ہسپتال کی عوامی معلومات دکھتی ہیں۔",
            unsure: ["ہمم، اس بارے میں مجھے یقین نہیں۔ 🤔 ریسیپشن صحیح بتائے گا — {p} پر کال یا واٹس ایپ کریں۔", "اچھا سوال! یہ معلومات ابھی میرے پاس نہیں۔ براہ کرم {p} پر کال یا واٹس ایپ کریں۔"],
            didYouMean: "کیا آپ ان میں سے کچھ پوچھ رہے تھے؟",
            doctorsIntro: ["CARE میں ہمارے {k} ماہرین ہیں:", "ہمارے ڈاکٹر:"],
            yrs: "سال کا تجربہ", patientsTreated: "مریضوں کا علاج", speaks: "زبانیں", viewProfile: "پوری پروفائل دیکھیں",
            eduTitle: "{d} کی تعلیم اور کامیابیاں:", expTitle: "{d} کا خاص تجربہ:", treatTitle: "{d} کے ساتھ علاج:", timeTitle: "{d} کے او پی ڈی اوقات:", revTitle: "{d} کے بارے میں مریض کیا کہتے ہیں:",
            deptIntro: "CARE کے شعبے:", deptDoctors: "ڈاکٹر", servicesTitle: "خدمات", procIntro: "ہمارے جدید پروسیجر:", facIntro: "CARE کی سہولیات:",
            rndIntro: "جی ہاں! 🔬 مریضوں کی دیکھ بھال کے ساتھ CARE اپنے ہیلتھ کیئر سافٹ ویئر اور آلات بھی بناتا ہے (ریسرچ اور ڈیولپمنٹ):", rndMore: "کسی کے بارے میں تفصیل سے پوچھیں۔",
            status: { available: "دستیاب", development: "تیاری میں", planned: "منصوبے میں" },
            hoursIntro: "🕒 ہمارے اوقات:", addrIntro: "📍 ہمارا پتہ:", mapOpen: "🗺 گوگل میپس میں کھولیں", contactIntro: "📞 فون اور واٹس ایپ:", emailIntro: "✉ ای میل:",
            fees: "مشورہ فیس ملاقات کی قسم کے مطابق بدل سکتی ہے، براہ کرم ریسیپشن {p} سے تصدیق کریں۔ 🙂",
            noReviews: "ہم صرف مریضوں کے اصلی ریویو دکھاتے ہیں۔ گوگل پر پڑھیں کہ مریض CARE کے بارے میں کیا کہتے ہیں، یا اپنا تجربہ لکھیں۔", revGoogle: "⭐ گوگل پر ہمارے ریویو پڑھیں", revWrite: "✍ ریویو لکھیں",
            whyIntro: "مریض CARE کیوں چنتے ہیں:", reviewsIntro: "ہمارے مریضوں کے چند الفاظ:",
            askBook: "کیا میں آپ کی اپائنٹمنٹ بک کر دوں؟", yesBook: "📅 ہاں، بک کریں", moreQ: "❓ اور سوال",
            bStart: "ضرور! آئیے اپائنٹمنٹ بک کرتے ہیں۔ 📅 کس شعبے میں دکھانا ہے؟", bDoctor: "کس ڈاکٹر کو دکھانا چاہیں گے؟", bDay: "کون سا دن ٹھیک رہے گا؟ (اتوار کو صرف ایمرجنسی۔)",
            bTime: "{d} کو کون سا وقت ٹھیک رہے گا؟", bName: "مریض کا پورا نام بتائیں؟", bMobile: "اپائنٹمنٹ کی تصدیق کے لیے 10 ہندسوں کا موبائل نمبر؟", bProblem: "چند الفاظ میں تکلیف بتائیں (یا چھوڑیں دبائیں)",
            bSkip: "چھوڑیں", bSummary: "براہ کرم چیک کریں:", bSend: "✅ واٹس ایپ پر پکا کریں", bBook: "✅ بکنگ پکی کریں", bEdit: "✏️ بدلیں", bCancel: "منسوخ",
            bSunday: "اتوار کو صرف ایمرجنسی ہوتی ہے، براہ کرم دوسرا دن چنیں۔ 🙂", bNoSlots: "اس دن مزید وقت نہیں — براہ کرم دوسرا دن چنیں۔", bBadMobile: "یہ 10 ہندسوں کا موبائل نمبر نہیں لگتا۔ دوبارہ لکھیں گے؟", bBadName: "براہ کرم پورا نام لکھیں (کم از کم 3 حروف)۔",
            bDoneWa: "📝 آپ کی درخواست تیار ہے — ابھی اپائنٹمنٹ پکی نہیں ہوئی۔ WhatsApp کھل رہا ہے: وہاں Send دبائیں۔ ریسیپشن آپ کو کال یا میسج کر کے وقت پکا کرے گا۔ (جلدی ہے؟ +91 93701 11449 پر کال کریں۔)", bDone: "ہو گیا! 🎉 آپ کی اپائنٹمنٹ {d} کو {t} بجے {doc} کے ساتھ بک ہے۔ براہ کرم 15 منٹ پہلے آئیں۔",
            bDept: "شعبہ", bDoc: "ڈاکٹر", bDate: "تاریخ", bTimeL: "وقت", bNameL: "نام", bMobL: "موبائل", bProbL: "تکلیف", today: "آج", tomorrow: "کل", pickDate: "📅 دوسری تاریخ",
            appIntro: "📲 ہماری مفت مریض ایپ <b>Care-Connect</b>: آپ کے نسخے، لیب رپورٹس، اپائنٹمنٹ، لائیو او پی ڈی ٹوکن، دوا کی یاد دہانی اور آن لائن مشورہ — English، हिन्दी، मराठी اور اردو میں۔", appDl: "⬇ Android کے لیے ڈاؤن لوڈ کریں", appHow: "انسٹال کیسے کریں / iPhone", appCode: "پہلی بار آپ کو اپنا Care-Connect کوڈ چاہیے ہوگا (نسخے پر چھپا ہے)۔",
            langNote: "🌐 آپ مجھ سے اپنی زبان میں بات کر سکتے ہیں — اردو، हिन्दी، मराठी یا English (Hinglish الفاظ بھی چلیں گے)۔ زبان چنیں یا سیدھا لکھیں:",
            feedbackThanks: "آپ کی رائے کا شکریہ! 🙏", feedbackBad: "معذرت۔ میں نے نوٹ کر لیا ہے تاکہ ہسپتال میرا جواب بہتر کر سکے۔ آپ {p} پر کال بھی کر سکتے ہیں۔",
            note: "ورچوئل مددگار · صرف عمومی معلومات، ڈاکٹری مشورہ نہیں۔ یہاں اپنی ذاتی صحت کی معلومات نہ لکھیں۔"
        }
    };
    function TA(k) { var v = (W[LANG] && W[LANG][k]) || W.en[k]; return Array.isArray(v) ? v.slice() : [v]; }
    function T(k, vars) {
        var v = (W[LANG] && W[LANG][k] != null) ? W[LANG][k] : W.en[k];
        if (Array.isArray(v)) v = pick(v);
        if (typeof v !== "string") return v;
        vars = vars || {};
        return v.replace(/\{(\w)\}|\{(\w+)\}/g, function (m, a, b) { var key = a || b; return key === "p" ? PHONE_SHOW : key === "n" ? NAME[LANG] : (vars[key] != null ? vars[key] : m); });
    }

    // ------------------------------------------------------------------ understanding the question
    // words in Hindi / Urdu / Marathi / Hinglish → the English idea the knowledge uses
    var LEX = [
        [/डॉक्टर|डॉ\.?|डाक्टर|ڈاکٹر|doctr|daktar/g, " doctor "],
        [/कान|کان|kaan/g, " ear "], [/नाक|ناک|naak/g, " nose "], [/गला|गले|گلا|gala/g, " throat "], [/सुनाई|बहरा|سنائی|बहिरे|ऐकू/g, " hearing "],
        [/चक्कर|چکر|chakkar/g, " vertigo "], [/टॉन्सिल|ٹانسل/g, " tonsil "], [/साइनस|سائنس/g, " sinus "], [/एलर्जी|الرجی/g, " allergy "], [/थायराइड|تھائرائیڈ/g, " thyroid "],
        [/गर्भ|प्रेगनेंसी|प्रेग्नेंसी|حمل|गरोदर|pregnan/g, " pregnancy maternity "], [/डिलीवरी|प्रसूति|ڈیلیوری|زچگی|बाळंत/g, " delivery maternity "], [/स्त्री रोग|महिला रोग|गायनी|گائنی|زنانہ/g, " gynaecology "],
        [/मासिक|पीरियड|ماہواری|पाळी/g, " period gynaecology "], [/बांझ|निःसंतान|बच्चा नहीं|بانجھ|infertil/g, " infertility "], [/त्वचा|स्किन|جلد|skin/g, " skin "], [/बाल|ہیئر|بال|केस/g, " hair "],
        [/हिजामा|حجامہ|cupping/g, " hijama "], [/यूनानी|یونانی/g, " unani "], [/जाँच|जांच|लैब|ٹیسٹ|لیب|तपासणी/g, " test laboratory "], [/खून|ख़ून|blood|خون|रक्त/g, " blood "],
        [/समय|टाइम|कब|खुला|बंद|وقت|اوقات|کب|वेळ|उघड/g, " timing "], [/रविवार|اتوار|sunday/g, " sunday timing "], [/पता|कहाँ|कहां|लोकेशन|पत्ता|پتہ|کہاں|location|kaha/g, " address "],
        [/फ़ोन|फोन|नंबर|संपर्क|فون|نمبر|رابطہ|contact/g, " contact "], [/फ़ीस|फीस|शुल्क|चार्ज|पैसे|फी|فیس|charges|kharcha|खर्च/g, " fee "],
        [/बुक|अपॉइंटमेंट|अपॉइंटमेंट|दिखाना|मिलना|बुकिंग|اپائنٹمنٹ|بک|appoint|apoint|booking/g, " book appointment "],
        [/शिक्षा|पढ़ाई|डिग्री|योग्यता|تعلیم|ڈگری|शिक्षण|qualif|degree/g, " education qualification "], [/अनुभव|تجربہ|experien/g, " experience "],
        [/उपलब्धि|माइलस्टोन|अवार्ड|पुरस्कार|کامیابی|ایوارڈ|milestone|achiev|award/g, " milestone achievement "],
        [/रिसर्च|अनुसंधान|डेवलपमेंट|सॉफ्टवेयर|सॉफ़्टवेयर|ریسرچ|سافٹ ویئر|research|r ?& ?d|product|software/g, " research development product "],
        [/ऐप|एप|ایپ|ऍप|\bapk\b|mobile app|patient app|care-?connect|play ?store/g, " patientapp "],
        [/सुविधा|سہولت|سہولیات|सोय|facilit/g, " facility "], [/दवा|दवाई|फार्मेसी|میڈیکل|دوا|फार्मसी|pharmac|medical store/g, " pharmacy "], [/पार्किंग|پارکنگ/g, " parking "],
        [/भर्ती|एडमिट|داخلہ|admit/g, " admission bed "], [/इमरजेंसी|आपातकाल|ایمرجنسی|emergen/g, " emergency "], [/एंडोस्कोपी|اینڈوسکوپی/g, " endoscopy "], [/ऑडियोमेट्री|श्रवण/g, " audiometry hearing "],
        [/बच्च|बालक|बच्चे|बच्चों|بچ|मुल|child|kid/g, " child children "], [/रिव्यू|राय|समीक्षा|ریویو|رائے|review|feedback|testimon/g, " review "],
        [/भाषा|زبان|language/g, " language "], [/धन्यवाद|शुक्रिया|شکریہ|thank|dhanyavad|shukriya|आभार/g, " thanks "], [/नमस्ते|नमस्कार|हैलो|हाय|السلام|آداب|ہیلو|namaste|hello|\bhi\b|\bhey\b/g, " hello "],
        [/अलविदा|बाय|خدا حافظ|bye|goodbye/g, " bye "], [/कौन हो|तुम कौन|आप कौन|کون ہو|who are you/g, " who "]
    ];
    var STOP = (" a an the is are am was were be to of in on at for and or with my me i you your our we us do does did can could would should please tell know about any some what which who whom whose when where why how this that these those it its from by as hai hain kya kaun kab kahan kaise ka ki ke ko se me mein aur bhi ho tha thi " + "है हैं था थी थे मुझे मुझको मेरा मेरी मेरे मैं आप आपका आपकी करना करनी करने करें करूँ चाहिए चाहता चाहती हो होगा क्या कैसे कब कहाँ कौन का की के को से में और भी तो यह वह जी आहे आहेत मला माझे माझा माझी मी तुम्ही करायचे करायची करायला हवे हवी काय कसे कधी कुठे कोण ला ना ہے ہیں تھا تھی مجھے میرا میری میں آپ کرنا کرنی کریں چاہیے کیا کیسے کب کہاں کون کا کی کے کو سے اور بھی تو یہ وہ جی ").split(" ");   // next update: Hindi / Marathi / Urdu filler words too
    var STOPSET = {}; STOP.forEach(function (w) { if (w) STOPSET[w] = 1; });
    function norm(q) {
        var s = " " + String(q || "").toLowerCase() + " ";
        LEX.forEach(function (r) { s = s.replace(r[0], r[1]); });
        return s.replace(/[^\wऀ-ॿ؀-ۿ\s]/g, " ").replace(/\s+/g, " ").trim();
    }
    function stem(w) { return w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "") : w; }
    function tokens(q) { return norm(q).split(" ").filter(function (w) { return w && !STOPSET[w] && w.length > 1; }).map(stem); }

    // ------------------------------------------------------------------ the knowledge (built once from the website)
    var KB = { doctors: [], depts: [], procs: [], facil: [], why: [], reviews: [], products: [], faqs: [], learned: [], address: "", hours: [], emails: [], passages: [], df: {}, avg: 1, ready: false };
    function addPassage(p) { p.tok = tokens([p.title, p.title, p.text, (p.keys || []).join(" ")].join(" ")); KB.passages.push(p); }
    function cards(root, sel) {
        var out = []; if (!root) return out;
        var n = root.querySelectorAll(sel);
        for (var i = 0; i < n.length; i++) {
            var c = n[i];
            var title = c.getAttribute("data-title") || txt(c.querySelector("h3, h4"));
            if (!title) continue;
            var desc = c.getAttribute("data-subtitle") || txt(c.querySelector("p"));
            var li = []; var lis = c.querySelectorAll("li"); for (var j = 0; j < lis.length; j++) li.push(txt(lis[j]));
            var extra = [c.getAttribute("data-category"), c.getAttribute("data-meta"), c.getAttribute("data-features")].filter(Boolean).join(" · ").replace(/\|/g, " · ");
            out.push({ title: title, text: desc, items: li, extra: extra });
        }
        return out;
    }
    function fromDoc(doc) {
        KB.depts = cards(doc.querySelector("#departments"), ".department-card");
        KB.procs = cards(doc.querySelector("#treatments"), ".procedure-card");
        KB.facil = cards(doc, ".onsite-card, .facility-card");
        KB.why = cards(doc.querySelector("#about"), ".feature-card");
        var items = doc.querySelectorAll(".findus-item");
        for (var k = 0; k < items.length; k++) {
            var lab = txt(items[k].querySelector(".findus-label")).toLowerCase();
            if (/address/.test(lab)) KB.address = txt(items[k].querySelector("p"));
            if (/email/.test(lab)) { var a = items[k].querySelectorAll("a"); for (var m = 0; m < a.length; m++) KB.emails.push(txt(a[m])); }
            if (/hours/.test(lab)) { var rows = items[k].querySelectorAll("tr"); for (var r = 0; r < rows.length; r++) { var td = rows[r].querySelectorAll("td, th"); if (td.length >= 2) KB.hours.push([txt(td[0]), txt(td[1])]); } }
        }
    }
    function buildKB() {
        refreshServer();
        if (KB.ready) return Promise.resolve();
        var jobs = [];
        if (!window.CARE_DOCTORS) jobs.push(loadScript("assets/data/doctors.js"));
        if (!window.CARE_PRODUCTS) jobs.push(loadScript("assets/data/products.js"));
        if (!window.CARE_APP) jobs.push(loadScript("assets/data/patient-app.js"));
        if (!window.CARE_REVIEWS) jobs.push(loadScript("assets/data/reviews.js"));
        // the home page in English (the visitor may be on another page, or the page may be shown in Hindi / Urdu)
        jobs.push(fetch(BASE + "index.html", { credentials: "omit" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (h) { if (h) fromDoc(new DOMParser().parseFromString(h, "text/html")); }).catch(function () { /* file:// */ }));
        return Promise.all(jobs).then(function () {
            if (!KB.depts.length) fromDoc(document);
            if (!KB.address) KB.address = "Care ENT Clinic & Maternity Home, Police Station Road, Chikhli, Buldhana District, Maharashtra – 443201";
            if (!KB.hours.length) KB.hours = [["Monday – Saturday", "11:30 AM – 9:00 PM"], ["Sunday", "Emergency only"], ["Emergency care", "24/7"]];
            var D = window.CARE_DOCTORS || {};
            Object.keys(D).forEach(function (id) {
                var d = D[id]; d.id = d.id || id;
                d._first = String(d.name || "").replace(/^Dr\.?\s*/i, "").split(" ")[0].toLowerCase();
                KB.doctors.push(d);
                addPassage({ type: "doctor", doc: d, title: d.name, text: [d.designation, d.specialty, d.shortDescription, d.about].join(" "), keys: ["doctor", d._first].concat(d.expertise || []) });
                addPassage({ type: "doc-edu", doc: d, title: d.name + " education", text: (d.education || []).map(function (e) { return [e.degree, e.institute, e.year, e.description].join(" "); }).join(" ") + " " + (d.highlights || []).map(function (h) { return h.number + " " + h.title + " " + h.text; }).join(" "), keys: ["education", "qualification", "milestone", "achievement", "experience", d._first] });
                addPassage({ type: "doc-exp", doc: d, title: d.name + " treatments", text: (d.expertise || []).join(" ") + " " + (d.treatments || []).map(function (t) { return t.title + " " + t.description + " " + (t.procedures || []).join(" "); }).join(" "), keys: ["treatment", d._first] });
                (d.faq || []).forEach(function (f) { KB.faqs.push({ q: f.question, a: f.answer, doc: d }); addPassage({ type: "faq", title: f.question, text: f.answer, faq: { q: f.question, a: f.answer, doc: d } }); });
            });
            var P = window.CARE_PRODUCTS || {}, order = window.CARE_PRODUCT_ORDER || Object.keys(P);
            order.forEach(function (id) {
                var p = P[id]; if (!p) return; KB.products.push(p);
                addPassage({ type: "product", prod: p, title: p.name, text: [p.tagline, p.category, p.summary].concat((p.features || []).map(function (f) { return f.title + " " + f.text; })).join(" "), keys: ["research", "development", "product"] });
                (p.faq || []).forEach(function (f) { addPassage({ type: "faq", title: f.q, text: f.a, faq: { q: f.q, a: f.a, prod: p } }); });
            });
            KB.depts.forEach(function (d) { addPassage({ type: "dept", item: d, title: d.title, text: d.text + " " + d.items.join(" "), keys: ["department"] }); });
            KB.procs.forEach(function (d) { addPassage({ type: "proc", item: d, title: d.title, text: d.text + " " + d.extra, keys: ["procedure", "treatment"] }); });
            KB.facil.forEach(function (d) { addPassage({ type: "facil", item: d, title: d.title, text: d.text + " " + d.items.join(" "), keys: ["facility"] }); });
            KB.why.forEach(function (d) { addPassage({ type: "why", item: d, title: d.title, text: d.text, keys: ["why"] }); });
            KB.ready = true; reindex();
            return loadLearned();
        });
    }
    function reindex() {
        var df = {}, total = 0;
        KB.passages.forEach(function (p) { total += p.tok.length; var seen = {}; p.tok.forEach(function (w) { if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } }); });
        KB.df = df; KB.avg = total / Math.max(1, KB.passages.length);
    }
    // BM25: which passages of the website fit the question best
    function search(q, limit) {
        var qt = tokens(q); if (!qt.length) return [];
        var N = KB.passages.length, out = [];
        KB.passages.forEach(function (p) {
            var s = 0, tf = {}; p.tok.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
            qt.forEach(function (w) {
                var f = tf[w] || 0;
                if (!f) { for (var k in tf) if (k.length > 4 && w.length > 4 && (k.indexOf(w) === 0 || w.indexOf(k) === 0)) { f = tf[k] * 0.6; break; } }
                if (!f) return;
                var idf = Math.log(1 + (N - (KB.df[w] || 0) + 0.5) / ((KB.df[w] || 0) + 0.5));
                s += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * p.tok.length / KB.avg));
            });
            if (s > 0) out.push({ p: p, s: s });
        });
        var rnd = /\b(research|development|product|software|scope|histopath|calculator|workstation|camera)\b/.test(norm(q));
        if (!rnd) out.forEach(function (o) { if (o.p.type === "product" || o.p.faq && o.p.faq.prod) o.s *= o.p.type === "faq" ? 0.2 : 0.45; });
        out.sort(function (a, b) { return b.s - a.s; });
        return out.slice(0, limit || 5);
    }

    // ------------------------------------------------------------------ what the visitor means
    var CTX = { doctor: null, dept: null, topic: "" };
    function has(n, re) { return re.test(n); }
    function byName(n) {
        for (var i = 0; i < KB.doctors.length; i++) { var d = KB.doctors[i]; if (new RegExp("\\b" + d._first + "\\b").test(n) || /अबरार|ابرار/.test(n) && d._first === "abrar" || /ज़ैनब|जैनब|झैनब|زینب/.test(n) && d._first === "zainab") return d; }
        if (/\b(he|him|his|she|her|unke|unka|unki)\b/.test(n) || /उनका|उनकी|उनके|ان کا|ان کی|ان کے/.test(n)) return CTX.doctor;
        return null;
    }
    function findDoctor(n) {
        var nm = byName(n); if (nm) return nm;
        if (/\b(ent|ear|nose|throat|hearing|vertigo|tonsil|sinus)\b/.test(n)) return KB.doctors.filter(function (d) { return /\bENT\b/i.test(d.specialty + " " + d.designation); })[0] || null;
        if (/\b(gyn\w*|obstetric\w*|pregnancy|maternity|delivery|infertility|period|lady|female|woman|women)\b/.test(n)) return KB.doctors.filter(function (d) { return /gyn|obst|women/i.test(d.specialty + d.designation); })[0] || null;
        if (/\b(skin|hair|hijama|unani|dermatolog\w*)\b/.test(n)) return KB.doctors.filter(function (d) { return /skin|unani|derma|gyn|women/i.test(JSON.stringify(d.expertise || []) + d.designation); })[0] || null;
        if (/\b(he|him|his|she|her|unke|unka|unki|उनका|उनकी|उनके|ان)\b/.test(n) || /उनका|उनकी|उनके|ان کا|ان کی|ان کے/.test(n)) return CTX.doctor;
        return null;
    }
    var PCOMMON = { endoscope: 1, otoscope: 1, ent: 1, scope: 1, ai: 1, pro: 1, care: 1, camera: 1, hospital: 1, the: 1 };
    function findProduct(n) {
        if (/\bwi ?fi\b/.test(n)) return KB.products.filter(function (p) { return /wi-?fi/i.test(p.name); })[0] || null;
        var best = null, bs = 0;
        KB.products.forEach(function (p) {
            var w = p.name.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (x) { return x.length >= 4 && !PCOMMON[x]; });
            var s = w.filter(function (x) { return new RegExp("\\b" + x.slice(0, 6)).test(n); }).length;
            if (s > bs) { bs = s; best = p; }
        });
        if (!best && /\bscope ai\b|\bent scope\b/.test(n)) best = KB.products[0];
        return best;
    }
    function intent(q) {
        var n = norm(q);
        if (/chest pain|can t breathe|cannot breathe|breathless|unconscious|faint|seizure|fits|heavy bleeding|bleeding a lot|poison|suicid|सीने में दर्द|सांस नहीं|बेहोश|ज़हर|सینے میں درد|سانس نہیں|بے ہوش/.test(n + " " + q.toLowerCase())) return { k: "emergency" };
        if (/\b(not feeling well|feeling (sick|unwell|bad|ill|low|weak)|i am (sick|unwell|ill)|i'?m (sick|unwell|ill)|not well|in pain|having pain|feel (sick|unwell|bad|ill|weak))\b/.test(q.toLowerCase()) || /परेशान|तबीयत|तबियत|बीमार|तकलीफ़|तकलीफ|दर्द|त्रास|बर[ंे]\s*(?:वाटत\s*)?नाही|आजारी|दुखत|پریشان|طبیعت|بیمار|تکلیف|درد/.test(q)) return { k: "unwell" };
        if (/\b(my|meri|mera|मेरी|मेरा|میری|میرا)\b.*\b(report|prescription|token|bill)\b|रिपोर्ट आई|report ready/.test(n)) return { k: "records" };
        if (/(which|what) (medicine|tablet|dose)|should i take|medicine for|tablet for|dose of|दवा बताओ|कौन सी दवा|کون سی دوا|ilaj batao|इलाज बताओ/.test(n + " " + q.toLowerCase())) return { k: "medical" };
        if (/^\s*(hello|good (morning|evening|afternoon))\s*$/.test(n) || /^hello\b/.test(n) && n.split(" ").length <= 3) return { k: "hello" };
        if (/\bthanks\b/.test(n) && n.split(" ").length <= 5) return { k: "thanks" };
        if (/\bbye\b/.test(n) && n.split(" ").length <= 4) return { k: "bye" };
        if (/\bwho\b/.test(n) && /(you|bot|assistant)|\bwho\b$/.test(n)) return { k: "who" };
        if (/\bbook\b|\bappointment\b|\bslot\b|\bconsult (doctor|now)\b/.test(n) && !/how (to|do)|kaise/.test(n)) return { k: "book", doc: byName(n) };
        var d = byName(n) || (/\b(doctor|specialist|consult|gyn\w*ologist|obstetrician|dermatologist)\b/.test(n) ? findDoctor(n) : null);
        var GENERIC = { procedure: 1, surgery: 1, surgerie: 1, operation: 1, department: 1, service: 1, facility: 1, facilitie: 1, treatment: 1, specialty: 1, specialtie: 1, offer: 1, available: 1, hospital: 1, clinic: 1, care: 1, list: 1, all: 1, have: 1, provide: 1, there: 1, any: 1 };
        var specific = tokens(q).filter(function (w) { return !GENERIC[w]; }).length > 0;
        if (/\b(education|qualification|milestone|achievement|degree|studied|college)\b/.test(n)) return { k: "doc-edu", doc: d || CTX.doctor };
        if (d && /\btiming|available|sit|opd|days?\b/.test(n)) return { k: "doc-time", doc: d };
        if (d && /\breview|rating\b/.test(n)) return { k: "doc-rev", doc: d };
        if (d && /\btreat|expert|special|speciali|procedure|do\b/.test(n)) return { k: "doc-exp", doc: d };
        if (/\bexperience\b/.test(n) && (d || CTX.doctor)) return { k: "doc-edu", doc: d || CTX.doctor };
        if (/\bpatientapp\b/.test(n) || /\b(download|install)\b/.test(n) && /\b(app|application)\b/.test(n) || /^\s*app\s*$/.test(n)) return { k: "app" };
        if (/\b(research|development|product|software)\b/.test(n)) { var hit = findProduct(n); return hit ? { k: "product", prod: hit } : { k: "rnd" }; }
        if (/\b(doctor|doctors|specialist|staff)\b/.test(n) && !d) return { k: "doctors" };
        if (d && n.split(" ").length <= 4) return { k: "doctor", doc: d };
        if (/\bdepartment|specialt|service\b/.test(n) && !specific) return { k: "depts" };
        if (/\bprocedure|surger|operation\b/.test(n) && !specific) return { k: "procs" };
        if (/\b(facility|facilities)\b/.test(n) && !specific) return { k: "facil" };
        if (/\btiming|sunday|open|close\b/.test(n)) return { k: "hours" };
        if (/\baddress|direction|reach|map|chikhli|located|location\b/.test(n) || /\bwhere\b/.test(n) && !d) return { k: "address" };
        if (/\b(instagram|insta|facebook|fb|youtube|twitter|x page|social|follow|channel|reels?)\b/.test(n) || /इंस्टा|इन्स्टा|फेसबुक|फ़ेसबुक|यूट्यूब|युट्यूब|फॉलो|انسٹا|فیس بک|یوٹیوب|فالو/.test(String(q || ""))) return { k: "social" };
        if (/\bcontact|whatsapp|email|mobile\b/.test(n)) return { k: "contact" };
        if (/\b(fee|fees|price|prices|cost|costs|rate|rates|charge|charges)\b/.test(n)) return { k: "fees" };
        if (/\bwhy\b.*\b(care|choose)|\bbest\b/.test(n)) return { k: "why" };
        if (/\breview|rating\b/.test(n)) return { k: "reviews" };
        var hp = findProduct(n); if (hp) return { k: "product", prod: hp };
        if (d) return { k: "doctor", doc: d };
        return { k: "search" };
    }

    // ------------------------------------------------------------------ answers
    function ul(a) { return "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
    function docLink(d) { return '<a href="' + BASE + "doctor.html?id=" + encodeURIComponent(d.id) + '">' + esc(tr(d.name)) + "</a>"; }
    function docCard(d) {
        return "<p>" + docLink(d) + " — <b>" + esc(tr(d.designation || d.specialty)) + "</b></p>" +
            "<p>" + esc(tr(d.shortDescription || "")) + "</p>" +
            "<p>🎓 " + esc(d.experience || "") + " " + esc(T("yrs")) + (d.patients ? " · 👥 " + esc(d.patients) + " " + esc(T("patientsTreated")) : "") + (d.languages ? " · 🗣 " + esc(T("speaks")) + ": " + esc((d.languages || []).map(tr).join(", ")) : "") + "</p>";
    }
    var A = {
        hello: function () { var v = visitor(); if (v) v.at = Date.now(), store.set("visitor", v); return { html: "<p>" + esc(v && v.name ? T("back", { v: v.name.split(" ")[0] }) : T("hello")) + "</p>", chips: (v && v.name ? [W2("notYou", { v: v.name.split(" ")[0] })] : []).concat(TA("chips")) }; },
        thanks: function () { return { html: "<p>" + esc(T("thanks")) + "</p>", chips: TA("chips").slice(0, 4) }; },
        bye: function () { return { html: "<p>" + esc(T("bye")) + "</p>" }; },
        who: function () { return { html: "<p>" + esc(T("who")) + "</p>", chips: TA("chips") }; },
        emergency: function () { return { html: '<p class="ca-urgent"><b>' + esc(T("emergency")) + '</b></p><p><a class="ca-btn" href="tel:' + PHONE + '">📞 ' + esc(T("call")) + " " + PHONE_SHOW + "</a></p>", urgent: true }; },
        medical: function () { return { html: "<p>" + esc(T("medical")) + "</p>", chips: [T("yesBook"), T("moreQ")] }; },
        unwell: function () { return { html: "<p>" + esc(W2("unwell")) + "</p>", chips: [T("yesBook"), "📞 " + PHONE_SHOW], kind: "unwell" }; },
        records: function () { return { html: "<p>" + esc(T("records")) + "</p>" }; },
        doctors: function () { return { html: "<p>" + esc(T("doctorsIntro", { k: KB.doctors.length })) + "</p>" + KB.doctors.map(docCard).join("<hr>"), chips: KB.doctors.map(function (d) { return "🎓 " + tr(d.name); }).concat([T("yesBook")]) }; },
        doctor: function (it) { var d = it.doc; CTX.doctor = d; return { html: docCard(d), chips: [LANG === "en" ? "🎓 Education & milestones" : LANG === "hi" ? "🎓 पढ़ाई और उपलब्धियाँ" : LANG === "mr" ? "🎓 शिक्षण आणि यश" : "🎓 تعلیم اور کامیابیاں", LANG === "en" ? "🩺 Treatments" : LANG === "hi" ? "🩺 इलाज" : LANG === "mr" ? "🩺 उपचार" : "🩺 علاج", LANG === "en" ? "🕒 Timings" : LANG === "hi" ? "🕒 समय" : LANG === "mr" ? "🕒 वेळा" : "🕒 اوقات", T("yesBook")], ctxDoc: d }; },
        "doc-edu": function (it) {
            var d = it.doc; if (!d) return A.doctors(); CTX.doctor = d;
            var edu = (d.education || []).map(function (e) { return "<b>" + esc(tr(e.degree)) + "</b>" + (e.institute ? " — " + esc(tr(e.institute)) : "") + (e.year ? " <small>(" + esc(tr(e.year)) + ")</small>" : ""); });
            var hl = (d.highlights || []).map(function (h) { return "⭐ <b>" + esc(tr(h.number)) + "</b> " + esc(tr(h.title)) + " — " + esc(tr(h.text)); });
            return { html: "<p><b>" + esc(T("eduTitle", { d: tr(d.name) })) + "</b></p>" + ul(edu) + ul(hl), chips: [LANG === "en" ? "🩺 Treatments" : LANG === "hi" ? "🩺 इलाज" : LANG === "mr" ? "🩺 उपचार" : "🩺 علاج", T("yesBook")] };
        },
        "doc-exp": function (it) {
            var d = it.doc; CTX.doctor = d;
            var tr2 = (d.treatments || []).map(function (t) { return "<b>" + esc(tr(t.title)) + "</b> — " + esc(tr(t.description)) + ((t.procedures || []).length ? "<br><small>" + (t.procedures || []).map(function (p) { return esc(tr(p)); }).join(" · ") + "</small>" : ""); });
            return { html: "<p><b>" + esc(T("expTitle", { d: tr(d.name) })) + "</b> " + (d.expertise || []).map(function (x) { return esc(tr(x)); }).join(", ") + "</p><p><b>" + esc(T("treatTitle", { d: tr(d.name) })) + "</b></p>" + ul(tr2), chips: [T("yesBook")] };
        },
        "doc-time": function (it) { var d = it.doc; CTX.doctor = d; return { html: "<p><b>" + esc(T("timeTitle", { d: tr(d.name) })) + "</b></p>" + ul((d.schedule || []).map(function (s) { return esc(tr(s.day)) + ": " + esc(tr(s.time)); })), chips: [T("yesBook")] }; },
        "doc-rev": function (it) { var d = it.doc; CTX.doctor = d; var L = realReviews(d.id); if (!L.length) return A.reviews(); return { html: "<p><b>" + esc(T("revTitle", { d: tr(d.name) })) + "</b></p>" + ul(L.slice(0, 4).map(function (t) { return "“" + esc(t.text) + "” — <i>" + esc(t.name) + "</i> " + "★".repeat(Math.max(1, Math.min(5, +t.rating || 5))); })) + reviewLinks(), chips: [T("yesBook")] }; },
        depts: function () { return { html: "<p><b>" + esc(T("deptIntro")) + "</b></p>" + ul(KB.depts.map(function (d) { return "<b>" + esc(tr(d.title)) + "</b> — " + esc(tr(d.text)); })), chips: KB.depts.slice(0, 5).map(function (d) { return tr(d.title); }) }; },
        dept: function (it) {
            var d = it.item, docs = deptDoctors(d.title);
            CTX.dept = d; if (docs[0]) CTX.doctor = docs[0];
            return { html: "<p><b>" + esc(tr(d.title)) + "</b></p><p>" + esc(tr(d.text)) + "</p>" + (d.items.length ? "<p><b>" + esc(T("servicesTitle")) + ":</b> " + d.items.map(function (x) { return esc(tr(x)); }).join(" · ") + "</p>" : "") + (docs.length ? "<p><b>" + esc(T("deptDoctors")) + ":</b> " + docs.map(docLink).join(", ") + "</p>" : ""), chips: [T("yesBook")] };
        },
        procs: function () { return { html: "<p><b>" + esc(T("procIntro")) + "</b></p>" + ul(KB.procs.map(function (d) { return "<b>" + esc(tr(d.title)) + "</b> — " + esc(tr(d.text)); })), chips: [T("yesBook")] }; },
        proc: function (it) { var d = it.item; return { html: "<p><b>" + esc(tr(d.title)) + "</b></p><p>" + esc(tr(d.text)) + "</p>" + (d.extra ? "<p><small>" + esc(d.extra) + "</small></p>" : ""), chips: [T("yesBook")] }; },
        facil: function () { return { html: "<p><b>" + esc(T("facIntro")) + "</b></p>" + ul(KB.facil.map(function (d) { return "<b>" + esc(tr(d.title)) + "</b>" + (d.text ? " — " + esc(tr(d.text)) : ""); })) }; },
        why: function () { return { html: "<p><b>" + esc(T("whyIntro")) + "</b></p>" + ul(KB.why.map(function (d) { return "<b>" + esc(tr(d.title)) + "</b> — " + esc(tr(d.text)); })), chips: [T("yesBook")] }; },
        reviews: function () { var r = realReviews(); if (!r.length) return { html: "<p>" + esc(T("noReviews")) + "</p>" + reviewLinks() }; return { html: "<p><b>" + esc(T("reviewsIntro")) + "</b></p>" + ul(r.slice(0, 5).map(function (x) { return "“" + esc(x.text) + "” — <i>" + esc(x.name) + "</i>"; })) + reviewLinks() }; },
        rnd: function () { return { html: "<p>" + esc(T("rndIntro")) + "</p>" + ul(KB.products.map(function (p) { return '<a href="' + BASE + "product.html?id=" + encodeURIComponent(p.id) + '"><b>' + esc(tr(p.name)) + "</b></a> — " + esc(tr(p.tagline)) + ' <span class="ca-tag">' + esc((T("status") || {})[p.status] || p.status) + "</span>"; })) + "<p>" + esc(T("rndMore")) + "</p>", chips: KB.products.slice(0, 4).map(function (p) { return "🔬 " + p.name; }) }; },
        product: function (it) {
            var p = it.prod;
            return { html: '<p><a href="' + BASE + "product.html?id=" + encodeURIComponent(p.id) + '"><b>' + esc(tr(p.name)) + "</b></a> — " + esc(tr(p.tagline)) + ' <span class="ca-tag">' + esc((T("status") || {})[p.status] || p.status) + "</span></p><p>" + esc(tr(p.summary || "")) + "</p>" + ul((p.highlights || p.features || []).slice(0, 5).map(function (h) { return "<b>" + esc(tr(h.title)) + "</b> — " + esc(tr(h.text)); })) + ((p.platforms || []).length ? "<p><small>" + esc(p.platforms.join(" · ")) + "</small></p>" : "") };
        },
        hours: function () { return { html: "<p><b>" + esc(T("hoursIntro")) + "</b></p>" + ul(KB.hours.map(function (h) { return esc(tr(h[0])) + ": <b>" + esc(tr(h[1])) + "</b>"; })), chips: [T("yesBook")] }; },
        address: function () { return { html: "<p><b>" + esc(T("addrIntro")) + "</b> " + esc(tr(KB.address)) + '</p><p><a class="ca-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=20.3496273%2C76.2549318">' + esc(T("mapOpen")) + "</a></p>" }; },
        contact: function () { return { html: "<p><b>" + esc(T("contactIntro")) + '</b> <a href="tel:' + PHONE + '">' + PHONE_SHOW + "</a></p>" + (KB.emails.length ? "<p><b>" + esc(T("emailIntro")) + "</b> " + KB.emails.map(function (e) { return '<a href="mailto:' + esc(e) + '">' + esc(e) + "</a>"; }).join(", ") + "</p>" : "") + socialHtml() }; },
        social: function () { return { html: socialHtml(), kind: "social" }; },
        fees: function () { return { html: "<p>" + esc(T("fees")) + "</p>", chips: [T("yesBook")] }; },
        faq: function (it) { var f = it.faq; return { html: "<p><b>" + esc(tr(f.q)) + "</b></p><p>" + esc(tr(f.a)) + "</p>" + (f.doc ? "<p><small>— " + docLink(f.doc) + "</small></p>" : "") }; },
        app: function () {
            var P = window.CARE_APP || { apk: "downloads/Care-Connect.apk" };
            return { html: "<p>" + T("appIntro") + '</p><p><a class="ca-btn" href="' + esc(BASE + P.apk) + '" download="Care-Connect.apk">' + esc(T("appDl")) + "</a></p><p><small>" + esc(T("appCode")) + ' <a href="' + BASE + 'app.html">' + esc(T("appHow")) + "</a></small></p>" };
        },
        learned: function (it) { var a = it.tr && LANG !== it.lang && it.tr[LANG] ? it.tr[LANG] : it.a; return { html: "<p>" + esc(a).replace(/\n/g, "<br>") + "</p>" }; }
    };
    // 💬 2026-12: answers read like a CHAT with a person, not an official notice — a natural opener, the facts in plain
    // sentences, and one friendly follow-up question. r.say is the short spoken version (no lists, no symbols).
    var CHAT = {
        en: { ok: ["Sure! 😊", "Of course!", "Happy to help! 🙂", "Yes, sure!"], and: " and ", more: ["Anything else I can help with? 🙂", "Is there anything else you'd like to know?", "What else can I do for you?"],
              docs: "We have {k} doctors here — {list}.", docsQ: "Would you like to know more about one of them, or shall I book a visit for you?",
              doc: "{n} looks after {r}{x}.", docX: ", with {e} years of experience", docQ: "Would you like to know about the education, treatments or timings — or shall I book a visit?",
              hours: "Our timings are: {rows}.", hoursQ: "Shall I book a time for you?", addr: "We're at {a}.", addrQ: "Need directions? Just tap the map button. 🙂",
              phone: "You can call or WhatsApp us on {p}.", phoneQ: "Or I can book the appointment right here, if you like.", list: "Here's what we offer:", listQ: "Which one would you like to know more about?", alsoBook: "I can book an appointment for you too." },
        hi: { ok: ["ज़रूर! 😊", "बिल्कुल!", "हाँ जी, बताती हूँ।", "जी, ज़रूर!"], and: " और ", more: ["और कुछ मदद करूँ? 🙂", "कुछ और जानना है?", "और बताइए, क्या मदद करूँ?"],
              docs: "हमारे यहाँ {k} डॉक्टर हैं — {list}।", docsQ: "किसी एक के बारे में और जानना है, या मैं आपकी अपॉइंटमेंट बुक कर दूँ?",
              doc: "{n} — {r}{x}।", docX: ", {e} साल का अनुभव है", docQ: "पढ़ाई, इलाज या समय के बारे में जानना है — या अपॉइंटमेंट बुक कर दूँ?",
              hours: "हमारा समय ऐसा है: {rows}।", hoursQ: "क्या मैं आपके लिए समय बुक कर दूँ?", addr: "हम यहाँ हैं: {a}।", addrQ: "रास्ता चाहिए? बस मैप वाला बटन दबाइए। 🙂",
              phone: "आप हमें {p} पर कॉल या WhatsApp कर सकते हैं।", phoneQ: "चाहें तो मैं यहीं अपॉइंटमेंट बुक कर दूँ।", list: "हमारे यहाँ ये सब है:", listQ: "किसके बारे में और जानना चाहेंगे?", alsoBook: "मैं आपकी अपॉइंटमेंट भी बुक कर सकती हूँ।" },
        mr: { ok: ["नक्की! 😊", "हो, सांगते.", "अर्थातच! 🙂", "हो, नक्की!"], and: " आणि ", more: ["आणखी काही मदत करू? 🙂", "आणखी काही जाणून घ्यायचे आहे का?", "सांगा, आणखी काय मदत करू?"],
              docs: "आमच्याकडे {k} डॉक्टर आहेत — {list}.", docsQ: "कोणाबद्दल आणखी जाणून घ्यायचे आहे का, की मी तुमची अपॉइंटमेंट बुक करू?",
              doc: "{n} — {r}{x}.", docX: ", त्यांना {e} वर्षांचा अनुभव आहे", docQ: "शिक्षण, उपचार किंवा वेळा जाणून घ्यायच्या आहेत का — की अपॉइंटमेंट बुक करू?",
              hours: "आमच्या वेळा अशा आहेत: {rows}.", hoursQ: "तुमच्यासाठी वेळ बुक करू का?", addr: "आम्ही इथे आहोत: {a}.", addrQ: "रस्ता हवा आहे? फक्त मॅपचे बटण दाबा. 🙂",
              phone: "तुम्ही आम्हाला {p} वर कॉल किंवा WhatsApp करू शकता.", phoneQ: "हवे तर मी इथेच अपॉइंटमेंट बुक करते.", list: "आमच्याकडे हे सगळे आहे:", listQ: "कशाबद्दल आणखी जाणून घ्यायचे आहे?", alsoBook: "मी तुमची अपॉइंटमेंटही बुक करू शकते." },
        ur: { ok: ["ضرور! 😊", "جی بالکل!", "جی، بتاتی ہوں۔", "جی ضرور!"], and: " اور ", more: ["اور کچھ مدد کروں؟ 🙂", "کچھ اور جاننا ہے؟", "بتائیے، اور کیا مدد کروں؟"],
              docs: "ہمارے یہاں {k} ڈاکٹر ہیں — {list}۔", docsQ: "کسی ایک کے بارے میں مزید جاننا ہے، یا میں آپ کی اپائنٹمنٹ بک کر دوں؟",
              doc: "{n} — {r}{x}۔", docX: "، {e} سال کا تجربہ ہے", docQ: "تعلیم، علاج یا اوقات کے بارے میں جاننا ہے — یا اپائنٹمنٹ بک کر دوں؟",
              hours: "ہمارے اوقات یہ ہیں: {rows}۔", hoursQ: "کیا میں آپ کے لیے وقت بک کر دوں؟", addr: "ہم یہاں ہیں: {a}۔", addrQ: "راستہ چاہیے؟ بس نقشے والا بٹن دبائیں۔ 🙂",
              phone: "آپ ہمیں {p} پر کال یا WhatsApp کر سکتے ہیں۔", phoneQ: "چاہیں تو میں یہیں اپائنٹمنٹ بک کر دوں۔", list: "ہمارے یہاں یہ سب ہے:", listQ: "کس کے بارے میں مزید جاننا چاہیں گے؟", alsoBook: "میں آپ کی اپائنٹمنٹ بھی بک کر سکتی ہوں۔" }
    };
    function C(k, v) { var o = (CHAT[LANG] || CHAT.en)[k]; if (o === undefined) o = CHAT.en[k]; if (Object.prototype.toString.call(o) === "[object Array]") o = o[Math.floor(Math.random() * o.length)]; return String(o).replace(/\{(\w+)\}/g, function (m, x) { return v && v[x] != null ? v[x] : ""; }); }
    function joinList(a) { if (a.length <= 1) return a.join(""); return a.slice(0, -1).join(", ") + C("and") + a[a.length - 1]; }
    function plain(html) { var d = document.createElement("div"); d.innerHTML = html || ""; return (d.textContent || "").replace(/\s+/g, " ").trim(); }
    var NO_CHAT = { handbook: 1, live: 1, cp: 1, unwell: 1, hello: 1, thanks: 1, bye: 1, who: 1, emergency: 1, medical: 1, records: 1, none: 1, learned: 1, fees: 1, app: 1 };
    // a long text (e.g. the address, two lines on the page) is translated piece by piece when it is not in the dictionary as a whole
    function trLong(x) {
        x = String(x || ""); var w = tr(x); if (w !== x || LANG === "en") return w;
        var seg = x.split(/,\s*/), out = [], i = 0;
        while (i < seg.length) {
            var hit = false;
            for (var j = seg.length; j > i; j--) {
                var c = seg.slice(i, j).join(", "), t = tr(c), t2 = tr(c + ",");
                if (t !== c) { out.push(t); i = j; hit = true; break; }
                if (t2 !== c + ",") { out.push(t2.replace(/[,،]\s*$/, "")); i = j; hit = true; break; }
            }
            if (!hit) { out.push(seg[i]); i++; }
        }
        return out.join(LANG === "ur" ? "، " : ", ");
    }
    function chatify(r) {
        if (!r || !r.html || NO_CHAT[r.kind] || r.bk) { if (r && r.html && !r.say) r.say = plain(r.html); return r; }
        var k = r.kind, html = null, say = null, ok = C("ok");
        if (k === "doctors" && KB.doctors.length) {
            var names = KB.doctors.map(function (d) { return tr(d.name) + " (" + tr(d.designation || d.specialty || "") + ")"; });
            var links = KB.doctors.map(function (d) { return docLink(d) + " <small>(" + esc(tr(d.designation || d.specialty || "")) + ")</small>"; });
            html = "<p>" + esc(ok) + " " + esc(C("docs", { k: KB.doctors.length, list: "§" })).replace("§", joinList(links)) + "</p><p>" + esc(C("docsQ")) + "</p>";
            say = ok + " " + C("docs", { k: KB.doctors.length, list: joinList(names) }) + " " + C("docsQ");
        } else if (k === "doctor" && CTX.doctor) {
            var d = CTX.doctor, x = d.experience ? C("docX", { e: String(d.experience).replace(/\D+$/, "") }) : "";
            var line = C("doc", { n: "§", r: tr(d.designation || d.specialty || ""), x: x });
            html = "<p>" + esc(ok) + " " + esc(line).replace("§", docLink(d)) + "</p>" + (d.shortDescription ? "<p>" + esc(tr(d.shortDescription)) + "</p>" : "") + "<p>" + esc(C("docQ")) + "</p>";
            say = ok + " " + line.replace("§", tr(d.name)) + " " + C("docQ");
        } else if (k === "hours" && KB.hours.length) {
            var rows = KB.hours.map(function (h) { return tr(h[0]) + ": " + tr(h[1]); });
            html = "<p>" + esc(ok) + " " + esc(C("hours", { rows: rows.join("; ") })) + "</p><p>" + esc(C("hoursQ")) + "</p>";
            say = ok + " " + C("hours", { rows: rows.join(". ") }) + " " + C("hoursQ");
        } else if (k === "address" && KB.address) {
            html = "<p>" + esc(ok) + " " + esc(C("addr", { a: trLong(KB.address) })) + '</p><p><a class="ca-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=20.3496273%2C76.2549318">' + esc(T("mapOpen")) + "</a></p><p>" + esc(C("addrQ")) + "</p>";
            say = ok + " " + C("addr", { a: trLong(KB.address) }) + " " + C("addrQ");
        } else if (k === "contact") {
            html = "<p>" + esc(ok) + " " + esc(C("phone", { p: "§" })).replace("§", '<a href="tel:' + PHONE + '">' + PHONE_SHOW + "</a>") + "</p>" + r.html.replace(/^<p>.*?<\/p>/, "") + "<p>" + esc(C("phoneQ")) + "</p>";
            say = ok + " " + C("phone", { p: PHONE_SHOW }) + " " + C("phoneQ");
        }
        if (html) { r.html = html; r.say = say; return r; }
        // everything else: keep the facts, but talk around them like a person
        var hasList = /<ul>/.test(r.html), first = plain((r.html.match(/<p>[\s\S]*?<\/p>/) || [""])[0]);
        var tail = /book|बुक|بک/.test(String((r.chips || []).join(" "))) ? C("alsoBook") + " " + C("more") : C("more");
        r.html = "<p>" + esc(ok) + "</p>" + r.html + "<p>" + esc(tail) + "</p>";
        var names = []; (r.html.match(/<li>[\s\S]*?<\/li>/g) || []).slice(0, 7).forEach(function (li) { var b = li.match(/<b>([\s\S]*?)<\/b>/); var n = plain(b ? b[1] : li).split(/ — | - /)[0]; if (n) names.push(n); });
        r.say = ok + " " + (hasList ? first + " " + joinList(names) + ". " + C("listQ") : plain(r.html).replace(ok, "").replace(tail, "").slice(0, 400) + " " + tail);
        return r;
    }
    // only real reviews (assets/data/reviews.js) — never made-up ones
    function realReviews(docId) { var R = window.CARE_REVIEWS || {}; return (R.items || []).filter(function (r) { return r && r.text && r.name && (!docId || r.doctor === docId); }); }
    function reviewLinks() { var R = window.CARE_REVIEWS || {}, g = R.googleUrl || "", w = R.writeUrl || g; return g ? '<p><a class="ca-btn" target="_blank" rel="noopener" href="' + esc(g) + '">' + esc(T("revGoogle")) + "</a> " + (w ? '<a target="_blank" rel="noopener" href="' + esc(w) + '">' + esc(T("revWrite")) + "</a>" : "") + "</p>" : ""; }
    function deptDoctors(title) {
        var t = String(title).toLowerCase();
        return KB.doctors.filter(function (d) {
            var s = (d.designation + " " + d.specialty + " " + (d.expertise || []).join(" ")).toLowerCase();
            if (/\bent\b|\bear\b/.test(t)) return /\bent\b/.test(s);
            if (/matern|gyn|women|obst/.test(t)) return /gyn|obst|women/.test(s);
            if (/skin|hair|unani|derma|hijama/.test(t)) return /skin|unani|derma|hijama|hair|gyn|women/.test(s);
            return true;
        });
    }
    // the best local answer for a question
    function localAnswer(q) { var r0 = localAnswer0(q); return r0 && r0.html && r0.conf >= 0.5 ? chatify(r0) : r0; }
    function localAnswer0(q) {
        var it = intent(q);
        if (it.k === "book") return { book: true, doc: it.doc };
        // 🧑‍💼 the front-desk handbook: a clear match wins for app / fees / own records / general questions
        var H = bestHandbook(q), nq = tokens(q).length;
        if (H && H.s >= 0.6 && H.hit >= Math.min(2, nq) && /^(search|app|fees|records|who)$/.test(it.k)) return hbAnswer(H.item);
        if (it.k !== "search" && A[it.k] && (it.k === "doctors" || it.k.indexOf("doc") !== 0 || it.doc) && (it.k !== "product" || it.prod)) { var r = A[it.k](it); r.conf = 1; r.kind = it.k; return r; }
        // the visitor's question compared with approved answers of the hospital and the website's text
        var L = bestLearned(q);
        if (L && L.s > 0.6) { var lr = A.learned(L.item); lr.conf = 0.9; lr.kind = "learned"; return lr; }
        if (H && H.s >= 0.5 && H.hit >= 1 && it.k === "search") return hbAnswer(H.item);
        var hits = search(q, 4);
        if (!hits.length) return { conf: 0, kind: "none" };
        var top = hits[0], p = top.p, r2;
        if (p.type === "dept") r2 = A.dept({ item: p.item });
        else if (p.type === "proc") r2 = A.proc({ item: p.item });
        else if (p.type === "facil") r2 = { html: "<p><b>" + esc(tr(p.item.title)) + "</b></p><p>" + esc(tr(p.item.text)) + "</p>" + (p.item.items.length ? ul(p.item.items.map(function (x) { return esc(tr(x)); })) : "") };
        else if (p.type === "why") r2 = { html: "<p><b>" + esc(tr(p.item.title)) + "</b> — " + esc(tr(p.item.text)) + "</p>" };
        else if (p.type === "doctor") r2 = A.doctor({ doc: p.doc });
        else if (p.type === "doc-edu") r2 = A["doc-edu"]({ doc: p.doc });
        else if (p.type === "doc-exp") r2 = A["doc-exp"]({ doc: p.doc });
        else if (p.type === "product") r2 = A.product({ prod: p.prod });
        else if (p.type === "faq") r2 = A.faq({ faq: p.faq });
        else r2 = { html: "<p>" + esc(tr(p.text)) + "</p>" };
        r2.conf = Math.min(1, top.s / 6); r2.kind = p.type;
        if (hits.length > 1 && r2.conf < 0.55) r2.chips = hits.slice(1, 4).map(function (h) { return tr(h.p.title.replace(/ (education|treatments)$/, "")); });
        r2.ctxText = hits.map(function (h) { return h.p.title + ": " + String(h.p.text).slice(0, 500); });
        return r2;
    }

    // ------------------------------------------------------------------ learning: answers the hospital approved (CARE server)
    function loadLearned() {
        if (!SERVER || !window.fetch) return Promise.resolve();
        return fetch(SERVER + "/api/pt/siteai.kb", { credentials: "omit", mode: "cors" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            if (j && Array.isArray(j.items)) KB.learned = j.items.filter(function (x) { return x && x.q && x.a; }).map(function (x) { return { q: String(x.q), a: String(x.a), lang: x.lang || "en", tr: x.tr && typeof x.tr === "object" ? x.tr : null, tok: tokens(x.q + " " + (x.keys || "")) }; });
            if (j && Array.isArray(j.popular) && j.popular.length) KB.popular = j.popular.slice(0, 4);
            if (j && j.names && typeof j.names === "object") { ["en", "hi", "mr", "ur"].forEach(function (l) { if (j.names[l]) NAME[l] = String(j.names[l]).slice(0, 40); }); try { var tt = root && $(".ca-title", root); if (tt) tt.textContent = NAME[LANG]; } catch (e) { /* later */ } }
            if (j && Array.isArray(j.handbook)) KB.handbook = j.handbook.filter(function (x) { return x && x.id && x.a; }).map(function (x) { var set = {}; tokens(String(x.t || "")).forEach(function (w) { set[w] = 1; }); return { id: x.id, g: x.g, a: x.a, set: set }; });
            if (j && j.icons && window.CareIcons) window.CareIcons.setStyle(j.icons);   // 🎨 the hospital's icon style (CARE → Settings → 🎨 Look → Icons)
            SERVER_FEATURES = j && j.features || {};
            if (j && j.voice && typeof j.voice === "object") VOICE.tune = j.voice;   // 🗣️ speed / pitch chosen by the hospital (AI centre → Voice & talk)
        }).catch(function () { /* the hospital's server is not reachable — the website answers alone */ });
    }
    var SERVER_FEATURES = {};
    function bestLearned(q) {
        var qt = tokens(q); if (!qt.length || !KB.learned.length) return null;
        var best = null;
        KB.learned.forEach(function (it) {
            if (it.lang && it.lang !== LANG && it.lang !== "any") return;
            var hit = 0; qt.forEach(function (w) { if (it.tok.indexOf(w) >= 0) hit++; });
            var s = hit / Math.max(qt.length, it.tok.length * 0.7);
            if (!best || s > best.s) best = { s: s, item: it };
        });
        return best;
    }
    function tellServer(kind, body) {
        if (!SERVER || !window.fetch) return;
        try { fetch(SERVER + "/api/pt/siteai." + kind, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", mode: "cors" }).catch(function () { /* optional */ }); } catch (e) { /* optional */ }
    }
    // phone numbers, e-mails and long numbers never leave the visitor's browser
    function scrub(s) { return String(s || "").replace(/\+?\d[\d\s-]{7,}\d/g, "[number]").replace(/\S+@\S+\.\S+/g, "[email]").slice(0, 500); }

    // ------------------------------------------------------------------ AI answers from the CARE server (optional)
    var history = [];
    function askServer(q, ctxText) {
        return new Promise(function (resolve) {
            if (!SERVER || !window.fetch) return resolve(null);
            var done = false, timer = setTimeout(function () { if (!done) { done = true; resolve(null); } }, 10000);
            fetch(SERVER + "/api/pt/siteai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, sid: SID, talk: TALK.on || VOICE.on || VOICE.once, history: history.slice(-6), lang: LANG, context: (ctxText || []).slice(0, 6) }), credentials: "omit", mode: "cors" })
                .then(function (r) { return r.json(); })
                .then(function (j) { if (done) return; done = true; clearTimeout(timer); resolve(j && j.ok && j.answer ? j.answer : null); })
                .catch(function () { if (done) return; done = true; clearTimeout(timer); resolve(null); });
        });
    }
    function mdHtml(a) {
        var lines = String(a).split("\n"), out = "", inList = false;
        var fmt = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); };
        for (var i = 0; i < lines.length; i++) {
            var m = lines[i].match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
            if (m) { if (!inList) { out += "<ul>"; inList = true; } out += "<li>" + fmt(m[1]) + "</li>"; continue; }
            if (inList) { out += "</ul>"; inList = false; }
            if (lines[i].trim()) out += "<p>" + fmt(lines[i].replace(/^#+\s*/, "")) + "</p>";
        }
        return out + (inList ? "</ul>" : "");
    }

    // ------------------------------------------------------------------ 📅 booking in the chat
    var BK = null;   // { step, dept, doctor, date, time, name, mobile, problem }
    var SLOTS = (function () { var s = [], h = 11, m = 30; while (h < 21 || (h === 21 && m === 0)) { s.push((h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m); m += 15; if (m >= 60) { m = 0; h++; } } return s; })();
    function isoDay(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function niceDate(iso) { var d = new Date(iso + "T12:00:00"); try { return d.toLocaleDateString(LANG === "hi" ? "hi-IN" : LANG === "ur" ? "ur-IN" : LANG === "mr" ? "mr-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return iso; } }
    function niceTime(hm) { var p = hm.split(":"), h = +p[0], ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + p[1] + " " + ap; }
    function freeSlots(iso) {
        var now = new Date(), today = isoDay(now);
        return SLOTS.filter(function (s) { if (iso !== today) return true; var p = s.split(":"); return (+p[0]) * 60 + (+p[1]) > now.getHours() * 60 + now.getMinutes() + 30; });
    }
    function parseDay(q) {
        var n = q.toLowerCase(), d = new Date();
        if (/today|aaj|आज|آج/.test(n)) return isoDay(d);
        if (/day after|parso|परसों|پرسوں/.test(n)) { d.setDate(d.getDate() + 2); return isoDay(d); }
        if (/tomorrow|kal|कल|کل|उद्या/.test(n)) { d.setDate(d.getDate() + 1); return isoDay(d); }
        var m = n.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
        m = n.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/);
        if (m) { var y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : d.getFullYear(); var x = new Date(y, +m[2] - 1, +m[1]); if (x < new Date(new Date().toDateString())) x.setFullYear(x.getFullYear() + 1); return isoDay(x); }
        var days = [/sun|रवि|اتوار/, /mon|सोम|پیر/, /tue|मंगल|منگل/, /wed|बुध|بدھ/, /thu|गुरु|جمعرات/, /fri|शुक्र|جمعہ/, /sat|शनि|ہفتہ/];
        for (var i = 0; i < 7; i++) if (days[i].test(n)) { var t = new Date(); var add = (i - t.getDay() + 7) % 7 || 7; t.setDate(t.getDate() + add); return isoDay(t); }
        return "";
    }
    function parseTime(q) {
        var n = q.toLowerCase(), m = n.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|baje|बजे|بجے)?/);
        if (!m) return "";
        var h = +m[1], min = m[2] ? +m[2] : 0;
        if ((m[3] === "pm" || /shaam|शाम|شام|raat|रात|dopahar|दोपहर/.test(n)) && h < 12) h += 12;
        if (!m[3] && h >= 1 && h <= 9) h += 12;   // "5" in an OPD means 5 PM
        min = Math.round(min / 15) * 15; if (min === 60) { min = 0; h++; }
        var s = (h < 10 ? "0" : "") + h + ":" + (min < 10 ? "0" : "") + min;
        if (BK && BK._srv && BK._srv.slots) { var exact = (m[2] ? +m[2] : 0); var s2 = (h < 10 ? "0" : "") + h + ":" + (exact < 10 ? "0" : "") + exact; if (BK._srv.slots.indexOf(s2) >= 0) return s2; if (BK._srv.slots.indexOf(s) >= 0) return s; var near = BK._srv.slots.filter(function (x) { return +x.split(":")[0] === h; })[0]; return near || ""; }
        return SLOTS.indexOf(s) >= 0 ? s : "";
    }
    function deptList() { return KB.depts.length ? KB.depts.map(function (d) { return d.title; }) : ["ENT — Ear, Nose & Throat", "Maternity Care", "Gynaecology", "Skin, Hair & Unani Care", "General Consultation"]; }
    function startBooking(doc) {
        var v = visitor() || {};
        BK = { step: "dept", name: v.name || "", mobile: "", _savedMobile: v.mobile || "", _savedName: v.name || "" };
        if (doc) { BK.doctor = doc.name; BK.dept = deptList().filter(function (t) { return deptDoctors(t).indexOf(doc) >= 0; })[0] || doc.specialty; BK.step = "day"; return askDay(); }
        return { html: "<p>" + esc(T("bStart")) + "</p>", chips: deptList().map(tr), bk: true };
    }
    function askDoctor() { var ds = deptDoctors(BK.dept); if (ds.length === 1) { BK.doctor = ds[0].name; BK.step = "day"; return askDay(); } return { html: "<p>" + esc(T("bDoctor")) + "</p>", chips: (ds.length ? ds : KB.doctors).map(function (d) { return tr(d.name); }), bk: true }; }
    function askDay() {
        BK.step = "day";
        var c = [], d = new Date(), labels = [T("today"), T("tomorrow")];
        for (var i = 0; c.length < 5 && i < 9; i++) { var x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() === 0) continue; if (i === 0 && !freeSlots(isoDay(x)).length) continue; c.push(i < 2 ? labels[i] : niceDate(isoDay(x)).split(",")[0] + " " + x.getDate()); }
        BK._dayChips = c;
        return { html: "<p>" + esc(T("bDay")) + "</p>", chips: c.concat([T("pickDate")]), bk: true };
    }
    function askTime() {
        BK.step = "time";
        if (SERVER && SERVER_FEATURES.book && !BK._srv) {
            // the hospital's real free times for that doctor (CARE Appointments)
            return fetch(SERVER + "/api/pt/siteai.slots?date=" + encodeURIComponent(BK.date) + "&doctor=" + encodeURIComponent(BK.doctor), { credentials: "omit", mode: "cors" })
                .then(function (r) { return r.json(); })
                .then(function (j) { BK._srv = { date: BK.date, slots: j && j.ok && !j.closed ? j.slots : [] }; return askTime(); })
                .catch(function () { BK._srv = { date: BK.date, slots: null }; return askTime(); });
        }
        var s = BK._srv && BK._srv.date === BK.date && BK._srv.slots ? BK._srv.slots : freeSlots(BK.date); if (!s.length) { BK.step = "day"; var r = askDay(); r.html = "<p>" + esc(T("bNoSlots")) + "</p>" + r.html; return r; }
        // a few well-spread suggestions: first free, then every hour
        var sug = [], lastH = -1; s.forEach(function (x, i) { var hh = +x.split(":")[0]; if (sug.length < 7 && (i === 0 || hh !== lastH)) { sug.push(x); lastH = hh; } });
        return { html: "<p>" + esc(T("bTime", { d: niceDate(BK.date) })) + "</p>", chips: sug.map(niceTime), bk: true };
    }
    function summary() {
        BK.step = "confirm";
        var rows = [[T("bDept"), tr(BK.dept)], [T("bDoc"), tr(BK.doctor)], [T("bDate"), ddmmyyyy(BK.date) + " (" + niceDate(BK.date) + ")"], [T("bTimeL"), niceTime(BK.time)], [T("bNameL"), BK.name], [T("bMobL"), BK.mobile]];
        var L2 = B2("L"), sexT = { Male: B2("sexC")[0], Female: B2("sexC")[1], Other: B2("sexC")[2] };
        [[L2[0], BK.age], [L2[1], sexT[BK.sex] || ""], [L2[2], BK.address], [L2[3], BK.problem], [L2[4], BK.since], [L2[5], BK.history === "None" ? B2("none") : BK.history], [L2[6], BK.allergies === "None" ? B2("none") : BK.allergies], [L2[7], BK.meds === "None" ? B2("none") : BK.meds]].forEach(function (x) { if (x[1]) rows.push(x); });
        var direct = SERVER && SERVER_FEATURES.book;
        return { html: "<p><b>" + esc(T("bSummary")) + "</b></p><table class=\"ca-sum\">" + rows.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td><b>" + esc(r[1]) + "</b></td></tr>"; }).join("") + "</table>", chips: [direct ? T("bBook") : T("bSend"), T("bEdit"), T("bCancel")], bk: true };
    }
    // 18 Dec (Dr Khan: "after pressing बुकिंग पक्की करें / बदलें / रद्द करें it only repeats the message"): a tapped button arrives
    // without its ✅ / ✏️, and a Hindi tap could be read as Marathi — so a button matches its words in ANY language, with or without the symbol
    function bareBtn(x) { return String(x || "").replace(/^[^\w\u0900-\u097F\u0600-\u06FF]+/, "").replace(/\s+/g, " ").trim().toLowerCase(); }
    function isBtn(n, key) { var b = bareBtn(n); for (var l in W) { if (W[l] && W[l][key] != null && bareBtn(W[l][key]) === b) return true; } return false; }
    function bookingStep(q) {
        var n = q.toLowerCase().trim();
        if (isBtn(n, "bCancel") || n === String(T("bCancel")).toLowerCase() || /^(cancel|stop|रद्द|منسوخ|nahi|नहीं)$/.test(n)) { BK = null; return { html: "<p>" + esc(T("thanks")) + "</p>", chips: TA("chips").slice(0, 4) }; }
        if (BK.step === "dept") {
            var list = deptList(), hit = list.filter(function (t) { return tr(t).toLowerCase() === n || t.toLowerCase() === n; })[0];
            if (!hit) { var nn = norm(q); hit = list.filter(function (t) { var tt = t.toLowerCase(); return /ent|ear|nose|throat|hearing/.test(nn) && /ent/.test(tt) || /pregnan|matern|delivery/.test(nn) && /matern/.test(tt) || /gyn|period|infert/.test(nn) && /gyn/.test(tt) || /skin|hair|hijama|unani/.test(nn) && /skin/.test(tt) || /general|fever|bukhar|बुखार/.test(nn) && /general/.test(tt); })[0]; }
            if (!hit) return { html: "<p>" + esc(T("bStart")) + "</p>", chips: list.map(tr), bk: true };
            BK.dept = hit; BK.step = "doctor"; return askDoctor();
        }
        if (BK.step === "doctor") {
            var d = KB.doctors.filter(function (x) { return n.indexOf(x._first) >= 0 || tr(x.name).toLowerCase() === n || x.name.toLowerCase() === n; })[0];
            if (!d) return askDoctor();
            BK.doctor = d.name; return askDay();
        }
        if (BK.step === "day") {
            var iso = "";
            if (BK._dayChips) { var idx = BK._dayChips.map(function (x) { return String(x).toLowerCase(); }).indexOf(n); if (idx >= 0) { var x2 = new Date(), k = 0; for (var i = 0; i < 12; i++) { var y = new Date(x2); y.setDate(x2.getDate() + i); if (y.getDay() === 0 || (i === 0 && !freeSlots(isoDay(y)).length)) continue; if (k === idx) { iso = isoDay(y); break; } k++; } } }
            if (n === String(T("pickDate")).toLowerCase()) return { html: '<p>' + esc(T("bDay")) + '</p><p><input type="date" class="ca-date" min="' + isoDay(new Date()) + '"></p>', bk: true, datePick: true };
            iso = iso || parseDay(q);
            if (!iso) return askDay();
            if (new Date(iso + "T12:00:00").getDay() === 0) { var r = askDay(); r.html = "<p>" + esc(T("bSunday")) + "</p>" + r.html; return r; }
            if (iso < isoDay(new Date())) return askDay();
            BK.date = iso; BK._srv = null; return askTime();
        }
        if (BK.step === "time") {
            var t = parseTime(q) || SLOTS.filter(function (s) { return niceTime(s).toLowerCase() === n; })[0];
            var free = BK._srv && BK._srv.date === BK.date && BK._srv.slots ? BK._srv.slots : freeSlots(BK.date);
            if (!t || free.indexOf(t) < 0) return askTime();
            BK.time = t; BK.step = "name";
            return BK.name ? { html: "<p>" + esc(T("bName")) + "</p>", chips: [BK.name], bk: true } : { html: "<p>" + esc(T("bName")) + "</p>", bk: true };
        }
        if (BK.step === "name") {
            var nm = q.trim().replace(/\s+/g, " ").replace(/^(my name is|name is|मेरा नाम|میرا نام)\s*/i, "");
            if (nm.replace(/[^A-Za-zऀ-ॿ؀-ۿ]/g, "").length < 3) return { html: "<p>" + esc(T("bBadName")) + "</p>", bk: true };
            BK.name = nm.slice(0, 60); BK.step = "mobile";
            // the saved mobile is offered ONLY to the same person (same name) — never to the next visitor on a shared PC
            var same = BK._savedMobile && BK._savedName && BK._savedName.toLowerCase() === BK.name.toLowerCase();
            return same ? { html: "<p>" + esc(T("bMobile")) + "</p>", chips: [BK._savedMobile], bk: true } : { html: "<p>" + esc(T("bMobile")) + "</p>", bk: true };
        }
        if (BK.step === "mobile") {
            var mob = q.replace(/\D/g, "").replace(/^(91|0)(\d{10})$/, "$2");
            if (!/^[6-9]\d{9}$/.test(mob)) return { html: "<p>" + esc(T("bBadMobile")) + "</p>", bk: true };
            BK.mobile = mob; BK.step = "age";
            return { html: "<p>" + esc(B2("age")) + "</p>", bk: true };
        }
        // 🗂️ next update: the front-desk intake — ready on the doctor's pad on the visit day
        var skip = isBtn(n, "bSkip") || n === String(T("bSkip")).toLowerCase(), none = n === String(B2("none")).toLowerCase() || /^(none|no|nil|nothing|kuch nahi|कुछ नहीं|नहीं|काही नाही|नाही|کچھ نہیں|نہیں)$/.test(n);
        if (BK.step === "age") {
            var ag = (q.match(/\d{1,3}/) || [])[0];
            if (ag == null || +ag > 120) return { html: "<p>" + esc(B2("badAge")) + "</p>", bk: true };
            BK.age = String(+ag); BK.step = "sex"; return { html: "<p>" + esc(B2("sex")) + "</p>", chips: B2("sexC"), bk: true };
        }
        if (BK.step === "sex") {
            var sc = B2("sexC"), si = sc.map(function (x) { return x.toLowerCase(); }).indexOf(n);
            var sx = si === 0 || /^(m|male|man|boy|पुरुष|लड़का|मुलगा|مرد|لڑکا)$/.test(n) ? "Male" : si === 1 || /^(f|female|woman|girl|lady|महिला|स्त्री|लड़की|मुलगी|عورت|لڑکی)$/.test(n) ? "Female" : si === 2 || /^(other|अन्य|इतर|دیگر)$/.test(n) ? "Other" : "";
            if (!sx) return { html: "<p>" + esc(B2("sex")) + "</p>", chips: sc, bk: true };
            BK.sex = sx; BK.step = "addr"; return { html: "<p>" + esc(B2("addr")) + "</p>", chips: [T("bSkip")], bk: true };
        }
        if (BK.step === "addr") { BK.address = skip ? "" : q.trim().slice(0, 120); BK.step = "problem"; return { html: "<p>" + esc(B2("prob")) + "</p>", chips: BK.problem ? [BK.problem, T("bSkip")] : [T("bSkip")], bk: true }; }
        if (BK.step === "problem") {
            BK.problem = skip ? "" : q.trim().slice(0, 300); if (!BK.problem) { BK.step = "hist"; return { html: "<p>" + esc(B2("hist")) + "</p>", chips: [B2("none"), T("bSkip")], bk: true }; }
            BK.step = "since";
            var nextQ = { html: "<p>" + esc(B2("since")) + "</p>", chips: [T("bSkip")], bk: true };
            // 🩺 15 Dec (EkaAgents 3): how soon should the doctor see this? (the hospital's 5-level check — same as WhatsApp and Care-Connect)
            if (!SERVER) return nextQ;
            var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
            return fetch(SERVER + "/api/pt/siteai.triage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: BK.problem, ageYears: parseFloat(BK.age) || undefined, lang: LANG, sid: SID }), credentials: "omit", mode: "cors", signal: ctl ? ctl.signal : undefined })
                .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
                .then(function (x) {
                    clearTimeout(tm);
                    if (!x || !x.ok || !x.level) return nextQ;
                    BK.urgency = x.key;
                    var box = "<div class=\"ca-urg\" style=\"border-left:5px solid " + esc(x.color || "#0f766e") + ";padding:8px 10px;margin:4px 0 8px;background:rgba(255,255,255,.6);border-radius:8px\"><b>" + esc(x.label) + "</b><br>" + esc(x.advice) + "</div>";
                    if (x.level === 1) { BK = null; return { html: box, chips: TA("chips").slice(0, 3), kind: "emergency" }; }
                    // the day and time are already chosen here → instead of "I can show you today's times": reception sees the urgency
                    var URGN = { en: "Reception will see this and may call you to come earlier.", hi: "रिसेप्शन यह देखेगा और आपको पहले आने के लिए कॉल कर सकता है।", mr: "रिसेप्शन हे पाहील आणि तुम्हाला लवकर येण्यासाठी कॉल करू शकेल.", ur: "ریسپشن یہ دیکھے گا اور آپ کو پہلے آنے کے لیے کال کر سکتا ہے۔" };
                    if (x.level <= 3) box = box.replace(esc(x.advice), esc(URGN[LANG] || URGN.en));
                    if (x.level <= 3 || x.level === 5) nextQ.html = box + nextQ.html;
                    return nextQ;
                });
        }
        if (BK.step === "since") { BK.since = skip ? "" : q.trim().slice(0, 60); BK.step = "hist"; return { html: "<p>" + esc(B2("hist")) + "</p>", chips: [B2("none"), T("bSkip")], bk: true }; }
        if (BK.step === "hist") { BK.history = skip || none ? (none ? "None" : "") : q.trim().slice(0, 300); BK.step = "allergy"; return { html: "<p>" + esc(B2("allergy")) + "</p>", chips: [B2("none"), T("bSkip")], bk: true }; }
        if (BK.step === "allergy") { BK.allergies = skip || none ? (none ? "None" : "") : q.trim().slice(0, 200); BK.step = "meds"; return { html: "<p>" + esc(B2("meds")) + "</p>", chips: [B2("none"), T("bSkip")], bk: true }; }
        if (BK.step === "meds") { BK.meds = skip || none ? (none ? "None" : "") : q.trim().slice(0, 300); return summary(); }
        if (BK.step === "confirm") {
            if (isBtn(n, "bEdit") || n === String(T("bEdit")).toLowerCase()) { BK.step = "dept"; return { html: "<p>" + esc(T("bStart")) + "</p>", chips: deptList().map(tr), bk: true }; }
            if (isBtn(n, "bSend") || isBtn(n, "bBook") || n === String(T("bSend")).toLowerCase() || n === String(T("bBook")).toLowerCase() || /^(yes|ok|haan|हाँ|हां|جی|ہاں|confirm)/.test(n)) return finishBooking();
            return summary();
        }
        return null;
    }

    // ================================================================== 🧑‍💼 next update: CARE SAATHI AS THE HOSPITAL'S FRONT DESK
    // Dr Khan: "she should be able to do all the works a receptionist or front desk of a hospital is supposed to do"
    //  • the front-desk handbook (CARE → Settings → 🧑‍💼 Care Saathi): instant answers in 4 languages
    //  • booking = a full front-desk intake (age, sex, address, complaints, since when, past illness, allergies, medicines) →
    //    on the visit day it is already in the doctor's Pre-check / prescription pad
    //  • complaints → hospital management (with a number) · call-back / change / cancel requests → reception
    //  • live OPD today (doctor in today, token now, waiting, next free time) · offers the Care-Connect app (once a week at most)
    var BK2 = {
        en: { age: "How old is the patient? (age in years)", sex: "Male or female?", sexC: ["Male", "Female", "Other"], addr: "Your village / town and area? (for the hospital file)", prob: "What is the main problem? Tell me in your own words (e.g. ear pain, fever, check-up in pregnancy).", since: "Since when is this problem? (e.g. 3 days, 2 weeks)", hist: "Any old illness or operation? (e.g. diabetes, BP, thyroid, asthma, surgery) — or tap None", allergy: "Any allergy to a medicine or food? — or tap None", meds: "Any medicines you take regularly? — or tap None", none: "None", note: "📝 I'll pass these details to the doctor — they will be ready on your visit day. 🙂", L: ["Age", "Sex", "Address", "Problem", "Since", "Past illness", "Allergies", "Medicines"], badAge: "Please type the age in years (for a baby under 1 year, type 0).",
              cName: "May I have your name, please?", cMob: "And your 10-digit mobile number, so they can call you back?", cWhat: "Please tell me in a few words what happened — I'll pass it on exactly.", cDone: "Thank you, {n}. 🙏 Your complaint is registered with the hospital management — number {t}. They will look into it and call you on {m}. I'm sorry for the trouble.", fDone: "Thank you so much, {n}! 🙏 I've passed it to the hospital management (number {t}).", cbWhat: "What is it about? (a word or two — or tap Skip)", cbDone: "Done! 🙂 I've asked the reception to call you on {m}. If it is urgent, please call {p}.", rsDone: "Noted! 🙂 The reception will call you on {m} to {w} your appointment.", rsW: { reschedule: "change", cancel: "cancel" }, fail: "Sorry, I couldn't send it just now. 🙏 Please call {p} — they'll help you right away.",
              liveNo: "I can't see today's OPD just now — please call {p}.", liveIn: "{d} — OPD today {h}.", liveTok: " Token now: {k}.", liveWait: " Waiting: {w}.", liveNext: " Next free time: {x}.", liveOff: "{d} has no OPD today.", liveQ: "Shall I book a time for you?",
              ccOffer: "💡 By the way — our free Care-Connect app shows your token live, keeps your reports and prescriptions on the phone and reminds you of medicines. Shall I tell you how to install it?", ccYes: "📲 Yes, how to install", ccNo: "Not now", ccC: ["📲 How to install the app", "🍏 iPhone", "✨ App features", "🔑 How to sign in"] },
        hi: { age: "मरीज़ की उम्र कितनी है? (साल में)", sex: "पुरुष या महिला?", sexC: ["पुरुष", "महिला", "अन्य"], addr: "आपका गाँव / शहर और इलाका? (अस्पताल की फ़ाइल के लिए)", prob: "मुख्य तकलीफ़ क्या है? अपने शब्दों में बताइए (जैसे कान में दर्द, बुख़ार, गर्भावस्था की जाँच)।", since: "यह तकलीफ़ कब से है? (जैसे 3 दिन, 2 हफ़्ते)", hist: "कोई पुरानी बीमारी या ऑपरेशन? (जैसे शुगर, बीपी, थायरॉइड, दमा, ऑपरेशन) — या “कुछ नहीं” दबाएँ", allergy: "किसी दवा या खाने से एलर्जी? — या “कुछ नहीं” दबाएँ", meds: "कोई दवा रोज़ लेते हैं? — या “कुछ नहीं” दबाएँ", none: "कुछ नहीं", note: "📝 ये सब जानकारी मैं डॉक्टर तक पहुँचा दूँगी — आपकी विज़िट के दिन तैयार रहेगी। 🙂", L: ["उम्र", "लिंग", "पता", "तकलीफ़", "कब से", "पुरानी बीमारी", "एलर्जी", "दवाएँ"], badAge: "कृपया उम्र सालों में लिखें (1 साल से छोटे बच्चे के लिए 0 लिखें)।",
              cName: "आपका नाम बताइए?", cMob: "और आपका 10 अंकों का मोबाइल नंबर, ताकि वे आपको कॉल कर सकें?", cWhat: "कृपया कुछ शब्दों में बताइए क्या हुआ — मैं हूबहू आगे पहुँचा दूँगी।", cDone: "धन्यवाद, {n}। 🙏 आपकी शिकायत अस्पताल प्रबंधन के पास दर्ज हो गई है — नंबर {t}। वे इसे देखेंगे और {m} पर कॉल करेंगे। तकलीफ़ के लिए माफ़ी चाहती हूँ।", fDone: "बहुत-बहुत धन्यवाद, {n}! 🙏 मैंने इसे अस्पताल प्रबंधन तक पहुँचा दिया है (नंबर {t})।", cbWhat: "किस बारे में है? (एक-दो शब्द — या “Skip” दबाएँ)", cbDone: "हो गया! 🙂 मैंने रिसेप्शन से {m} पर कॉल करने को कह दिया है। ज़रूरी हो तो {p} पर कॉल करें।", rsDone: "नोट कर लिया! 🙂 रिसेप्शन आपको {m} पर कॉल करके अपॉइंटमेंट {w}।", rsW: { reschedule: "बदल देगा", cancel: "रद्द कर देगा" }, fail: "माफ़ कीजिए, अभी भेज नहीं पाई। 🙏 कृपया {p} पर कॉल करें — वे तुरंत मदद करेंगे।",
              liveNo: "अभी आज की ओपीडी नहीं दिख रही — कृपया {p} पर कॉल करें।", liveIn: "{d} — आज ओपीडी {h}।", liveTok: " अभी टोकन: {k}।", liveWait: " इंतज़ार में: {w}।", liveNext: " अगला ख़ाली समय: {x}।", liveOff: "{d} की आज ओपीडी नहीं है।", liveQ: "क्या मैं आपके लिए समय बुक कर दूँ?",
              ccOffer: "💡 वैसे — हमारा मुफ़्त Care-Connect ऐप आपका टोकन लाइव दिखाता है, रिपोर्ट और पर्चे फ़ोन पर रखता है और दवा की याद दिलाता है। इंस्टॉल करना बताऊँ?", ccYes: "📲 हाँ, इंस्टॉल कैसे करें", ccNo: "अभी नहीं", ccC: ["📲 ऐप इंस्टॉल कैसे करें", "🍏 आईफोन", "✨ ऐप की सुविधाएं", "🔑 लॉगिन कैसे करें"] },
        mr: { age: "रुग्णाचे वय किती? (वर्षांत)", sex: "पुरुष की स्त्री?", sexC: ["पुरुष", "स्त्री", "इतर"], addr: "तुमचे गाव / शहर आणि परिसर? (रुग्णालयाच्या फाइलसाठी)", prob: "मुख्य त्रास काय आहे? तुमच्या शब्दांत सांगा (उदा. कान दुखणे, ताप, गरोदरपणातील तपासणी).", since: "हा त्रास कधीपासून आहे? (उदा. 3 दिवस, 2 आठवडे)", hist: "काही जुना आजार किंवा ऑपरेशन? (उदा. शुगर, बीपी, थायरॉईड, दमा, ऑपरेशन) — किंवा “काही नाही” दाबा", allergy: "एखाद्या औषधाची किंवा अन्नाची ॲलर्जी? — किंवा “काही नाही” दाबा", meds: "रोज घेत असलेली औषधे? — किंवा “काही नाही” दाबा", none: "काही नाही", note: "📝 ही सगळी माहिती मी डॉक्टरांपर्यंत पोहोचवते — तुमच्या भेटीच्या दिवशी तयार असेल. 🙂", L: ["वय", "लिंग", "पत्ता", "त्रास", "कधीपासून", "जुना आजार", "ॲलर्जी", "औषधे"], badAge: "कृपया वय वर्षांत लिहा (1 वर्षाखालील बाळासाठी 0 लिहा).",
              cName: "तुमचे नाव सांगाल का?", cMob: "आणि तुमचा 10 अंकी मोबाईल नंबर, म्हणजे ते तुम्हाला कॉल करू शकतील?", cWhat: "कृपया थोडक्यात सांगा काय झाले — मी जसेच्या तसे पुढे पोहोचवते.", cDone: "धन्यवाद, {n}. 🙏 तुमची तक्रार रुग्णालय व्यवस्थापनाकडे नोंदवली आहे — नंबर {t}. ते लक्ष घालतील आणि {m} वर कॉल करतील. त्रासाबद्दल माफ करा.", fDone: "खूप खूप धन्यवाद, {n}! 🙏 मी ते रुग्णालय व्यवस्थापनापर्यंत पोहोचवले आहे (नंबर {t}).", cbWhat: "कशाबद्दल आहे? (एक-दोन शब्द — किंवा “Skip” दाबा)", cbDone: "झाले! 🙂 मी रिसेप्शनला {m} वर कॉल करायला सांगितले आहे. तातडीचे असेल तर {p} वर कॉल करा.", rsDone: "नोंद केली! 🙂 रिसेप्शन तुम्हाला {m} वर कॉल करून अपॉइंटमेंट {w}.", rsW: { reschedule: "बदलून देईल", cancel: "रद्द करेल" }, fail: "माफ करा, आत्ता पाठवू शकले नाही. 🙏 कृपया {p} वर कॉल करा — ते लगेच मदत करतील.",
              liveNo: "आत्ता आजची ओपीडी दिसत नाही — कृपया {p} वर कॉल करा.", liveIn: "{d} — आज ओपीडी {h}.", liveTok: " आत्ताचा टोकन: {k}.", liveWait: " वाट पाहणारे: {w}.", liveNext: " पुढची मोकळी वेळ: {x}.", liveOff: "{d} यांची आज ओपीडी नाही.", liveQ: "तुमच्यासाठी वेळ बुक करू का?",
              ccOffer: "💡 तसे — आमचे मोफत Care-Connect ॲप तुमचा टोकन लाइव्ह दाखवते, रिपोर्ट आणि प्रिस्क्रिप्शन फोनवर ठेवते आणि औषधांची आठवण करून देते. इन्स्टॉल कसे करायचे ते सांगू का?", ccYes: "📲 हो, इन्स्टॉल कसे करायचे", ccNo: "आत्ता नको", ccC: ["📲 ॲप इन्स्टॉल कसे करायचे", "🍏 आयफोन", "✨ ॲपची वैशिष्ट्ये", "🔑 लॉगिन कसे करायचे"] },
        ur: { age: "مریض کی عمر کتنی ہے؟ (سالوں میں)", sex: "مرد یا عورت؟", sexC: ["مرد", "عورت", "دیگر"], addr: "آپ کا گاؤں / شہر اور علاقہ؟ (ہسپتال کی فائل کے لیے)", prob: "اصل تکلیف کیا ہے؟ اپنے الفاظ میں بتائیں (جیسے کان میں درد، بخار، حمل کی جانچ)۔", since: "یہ تکلیف کب سے ہے؟ (جیسے 3 دن، 2 ہفتے)", hist: "کوئی پرانی بیماری یا آپریشن؟ (جیسے شوگر، بی پی، تھائرائیڈ، دمہ، آپریشن) — یا “کچھ نہیں” دبائیں", allergy: "کسی دوا یا کھانے سے الرجی؟ — یا “کچھ نہیں” دبائیں", meds: "کوئی دوا روز لیتے ہیں؟ — یا “کچھ نہیں” دبائیں", none: "کچھ نہیں", note: "📝 یہ ساری معلومات میں ڈاکٹر تک پہنچا دوں گی — آپ کی وزٹ کے دن تیار رہیں گی۔ 🙂", L: ["عمر", "جنس", "پتہ", "تکلیف", "کب سے", "پرانی بیماری", "الرجی", "دوائیں"], badAge: "براہِ کرم عمر سالوں میں لکھیں (1 سال سے چھوٹے بچے کے لیے 0 لکھیں)۔",
              cName: "آپ کا نام بتائیے؟", cMob: "اور آپ کا 10 ہندسوں کا موبائل نمبر، تاکہ وہ آپ کو کال کر سکیں؟", cWhat: "براہِ کرم چند الفاظ میں بتائیں کیا ہوا — میں ہوبہو آگے پہنچا دوں گی۔", cDone: "شکریہ، {n}۔ 🙏 آپ کی شکایت ہسپتال انتظامیہ کے پاس درج ہو گئی ہے — نمبر {t}۔ وہ اسے دیکھیں گے اور {m} پر کال کریں گے۔ تکلیف کے لیے معذرت۔", fDone: "بہت بہت شکریہ، {n}! 🙏 میں نے اسے ہسپتال انتظامیہ تک پہنچا دیا ہے (نمبر {t})۔", cbWhat: "کس بارے میں ہے؟ (ایک دو لفظ — یا “Skip” دبائیں)", cbDone: "ہو گیا! 🙂 میں نے ریسیپشن سے {m} پر کال کرنے کو کہہ دیا ہے۔ فوری ہو تو {p} پر کال کریں۔", rsDone: "نوٹ کر لیا! 🙂 ریسیپشن آپ کو {m} پر کال کر کے اپائنٹمنٹ {w}۔", rsW: { reschedule: "بدل دے گا", cancel: "منسوخ کر دے گا" }, fail: "معاف کیجیے، ابھی بھیج نہیں سکی۔ 🙏 براہِ کرم {p} پر کال کریں — وہ فوراً مدد کریں گے۔",
              liveNo: "ابھی آج کی او پی ڈی نہیں دکھ رہی — براہِ کرم {p} پر کال کریں۔", liveIn: "{d} — آج او پی ڈی {h}۔", liveTok: " ابھی ٹوکن: {k}۔", liveWait: " انتظار میں: {w}۔", liveNext: " اگلا خالی وقت: {x}۔", liveOff: "{d} کی آج او پی ڈی نہیں ہے۔", liveQ: "کیا میں آپ کے لیے وقت بک کر دوں؟",
              ccOffer: "💡 ویسے — ہماری مفت Care-Connect ایپ آپ کا ٹوکن لائیو دکھاتی ہے، رپورٹس اور نسخے فون پر رکھتی ہے اور دواؤں کی یاد دلاتی ہے۔ انسٹال کرنا بتاؤں؟", ccYes: "📲 جی، انسٹال کیسے کریں", ccNo: "ابھی نہیں", ccC: ["📲 ایپ انسٹال کیسے کریں", "🍏 آئی فون", "✨ ایپ کی سہولتیں", "🔑 لاگ ان کیسے کریں"] }
    };
    function B2(k, v) { var o = (BK2[LANG] || BK2.en)[k]; if (o === undefined) o = BK2.en[k]; return typeof o === "string" ? o.replace(/\{(\w+)\}/g, function (m, x) { return v && v[x] != null ? v[x] : m; }) : o; }
    // the handbook (CARE → Settings → 🧑‍💼 Care Saathi): items { id, g, t (keywords, every language), a: { en, hi, mr, ur } }
    function bestHandbook(q) {
        var qt = tokens(q); if (!qt.length || !KB.handbook || !KB.handbook.length) return null;
        var best = null;
        KB.handbook.forEach(function (it, i) {
            var hit = 0; qt.forEach(function (w) { if (it.set[w]) hit++; });
            if (!hit) return;
            var s = hit / qt.length;
            if (!best || s > best.s || (s === best.s && hit > best.hit)) best = { s: s, hit: hit, item: it, i: i };
        });
        return best;
    }
    function hbAnswer(it) {
        var a = (it.a && (it.a[LANG] || it.a.en)) || "";
        var r = { html: "<p>" + esc(a) + "</p>", kind: "handbook", hb: it.id, conf: 0.9 };
        if (/^cc-/.test(it.id)) { r.chips = B2("ccC").filter(function (c, i) { return ["cc-android", "cc-iphone", "cc-features", "cc-login"][i] !== it.id; }); CC.offered = true; tellServer("stat", { k: "app" }); }
        else if (/visit-reschedule|care-callback/.test(it.id)) { r.chips = [T("yesBook")]; }
        return r;
    }
    // 🙏 complaints / 📞 call-back / 🔁 change / ✖ cancel — a short conversation, then CARE
    var CP = null;
    function startCp(kind, text) {
        var v = visitor() || {};
        CP = { kind: kind, text: text || "", name: v.name || "", mobile: "", step: "" };
        if ((kind === "complaint" || kind === "feedback") && String(text || "").split(/\s+/).length < 6) { CP.step = "what"; return { html: "<p>" + esc(B2("cWhat")) + "</p>", kind: "cp" }; }
        return cpNext();
    }
    function cpNext() {
        if (!CP.name) { CP.step = "name"; return { html: "<p>" + esc(B2("cName")) + "</p>", kind: "cp" }; }
        if (!CP.mobile) { CP.step = "mobile"; var v = visitor() || {}; return { html: "<p>" + esc(B2("cMob")) + "</p>", chips: v.mobile && v.name === CP.name ? [v.mobile] : [], kind: "cp" }; }
        if (CP.kind === "callback" && !CP._asked) { CP._asked = true; CP.step = "what"; return { html: "<p>" + esc(B2("cbWhat")) + "</p>", chips: [T("bSkip")], kind: "cp" }; }
        return cpSend();
    }
    function cpStep(q) {
        var t = String(q || "").trim(), n = t.toLowerCase();
        if (n === String(T("bCancel")).toLowerCase()) { CP = null; return { html: "<p>" + esc(T("thanks")) + "</p>" }; }
        if (CP.step === "what") { if (n !== String(T("bSkip")).toLowerCase()) CP.text = (CP.text ? CP.text + " — " : "") + t.slice(0, 1200); return cpNext(); }
        if (CP.step === "name") { var nm = t.replace(/^(my name is|name is|मेरा नाम|माझे नाव|میرا نام)\s*/i, ""); if (nm.replace(/[^A-Za-zऀ-ॿ؀-ۿ]/g, "").length < 2) return { html: "<p>" + esc(B2("cName")) + "</p>", kind: "cp" }; CP.name = nm.slice(0, 60); return cpNext(); }
        if (CP.step === "mobile") { var mob = t.replace(/\D/g, "").replace(/^(91|0)(\d{10})$/, "$2"); if (!/^[6-9]\d{9}$/.test(mob)) return { html: "<p>" + esc(T("bBadMobile")) + "</p>", kind: "cp" }; CP.mobile = mob; return cpNext(); }
        return cpNext();
    }
    function cpSend() {
        var c = CP; CP = null; setVisitor(c.name, c.mobile);
        var fail = function () { return { html: "<p>" + esc(B2("fail", { p: PHONE_SHOW })) + "</p>", chips: ["📞 " + PHONE_SHOW] }; };
        if (!SERVER || !window.fetch) return fail();
        if (c.kind === "complaint" || c.kind === "feedback") {
            return fetch(SERVER + "/api/pt/siteai.complaint", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: c.name, mobile: c.mobile, text: c.text || "(no details)", category: c.kind === "feedback" ? "feedback" : "complaint", lang: LANG }), credentials: "omit", mode: "cors" })
                .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) return fail(); return { html: "<p>" + esc(B2(c.kind === "feedback" ? "fDone" : "cDone", { n: c.name.split(" ")[0], t: j.ticket || "—", m: c.mobile })) + "</p>", chips: [T("moreQ")] }; }).catch(fail);
        }
        return fetch(SERVER + "/api/pt/siteai.request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: c.name, mobile: c.mobile, problem: c.text || "", kind: c.kind, lang: LANG }), credentials: "omit", mode: "cors" })
            .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) return fail(); return { html: "<p>" + esc(c.kind === "callback" ? B2("cbDone", { m: c.mobile, p: PHONE_SHOW }) : B2("rsDone", { m: c.mobile, w: (B2("rsW") || {})[c.kind] || "" })) + "</p>", chips: [T("moreQ")] }; }).catch(fail);
    }
    function cpKind(q) {
        var n = " " + String(q || "").toLowerCase() + " ";
        if (/\b(complain|complaint|bad experience|rude|misbehav|not happy|unhappy|worst|disappoint)|शिकायत|बदतमीज़|बुरा अनुभव|नाराज़|तक्रार|वाईट अनुभव|شکایت|برا تجربہ|ناراض/.test(n)) return "complaint";
        if (/\b(feedback|suggestion|suggest|appreciate|thank the doctor|very good service)|सुझाव|राय देनी|सूचना द्यायची|अभिप्राय|مشورہ دینا|رائے/.test(n)) return "feedback";
        if (/\b(call me back|callback|call back|contact me|talk to (a|some) ?(person|human|someone|staff))|कॉल (करें|करवाइए|कीजिए)|वापस कॉल|मला कॉल|परत कॉल|واپس کال|مجھے کال/.test(n)) return "callback";
        if (/\b(cancel)\b.*\b(appointment|booking)|\b(appointment|booking)\b.*\bcancel|अपॉइंटमेंट (रद्द|कैंसल)|अपॉइंटमेंट रद्द|اپائنٹمنٹ منسوخ/.test(n)) return "cancel";
        if (/\b(reschedul|postpone|change (my|the) (appointment|time|date)|shift (my|the) appointment)|अपॉइंटमेंट (बदल|आगे)|वेळ बदल|अपॉइंटमेंट बदल|اپائنٹمنٹ (بدل|آگے)/.test(n)) return "reschedule";
        return "";
    }
    // 🟢 live OPD today (CARE): which doctor has OPD today, the token now, how many wait, next free time — no names
    function liveKind(q) {
        var n = " " + norm(q) + " ";
        var today = /\b(today|now|right now|aaj|abhi)\b|आज|अभी|आत्ता|ابھی|آج/.test(n);
        var tok = /\b(token|turn|queue|waiting|wait|number (is )?(going|running|called))\b|टोकन|नंबर चल|बारी|इंतज़ार|रांग|वाट|ٹوکن|باری|انتظار/.test(n);
        var avail = /\b(available|in (the )?hospital|sitting|there|come today|opd)\b|उपलब्ध|बैठे|मिलेंगे|आएँगे|आज ओपीडी|उपलब्ध आहेत|भेटतील|ملیں گے|موجود/.test(n);
        return (tok && (today || /\b(current|now)\b/.test(n))) || (today && avail) || (tok && /\b(how many|kitne|कितने|किती|کتنے)\b/.test(n)) ? true : false;
    }
    function liveAnswer(q) {
        tellServer("stat", { k: "live" });
        return fetch(SERVER + "/api/pt/siteai.live", { credentials: "omit", mode: "cors" }).then(function (r) { return r.json(); }).then(function (j) {
            if (!j || !j.ok || !j.doctors) return { html: "<p>" + esc(B2("liveNo", { p: PHONE_SHOW })) + "</p>", chips: ["📞 " + PHONE_SHOW] };
            var nq = norm(q), list = j.doctors.filter(function (d) { var f = String(d.name || "").toLowerCase().replace(/^dr\.?\s*/, "").split(/\s+/)[0]; return f && nq.indexOf(f) >= 0; });
            if (!list.length) list = j.doctors;
            var lines = list.map(function (d) {
                if (!d.opdToday) return B2("liveOff", { d: tr(d.name) });
                var s = B2("liveIn", { d: tr(d.name), h: (d.hours || []).join(", ") });
                if (d.nowToken) s += B2("liveTok", { k: d.nowToken }); if (d.waiting) s += B2("liveWait", { w: d.waiting }); if (d.nextFree && d.nextFree.length) s += B2("liveNext", { x: niceTime(d.nextFree[0]) });
                return s;
            });
            return { html: lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "<p>" + esc(B2("liveQ")) + "</p>", chips: [T("yesBook")], kind: "live", ccHint: true };
        }).catch(function () { return { html: "<p>" + esc(B2("liveNo", { p: PHONE_SHOW })) + "</p>", chips: ["📞 " + PHONE_SHOW] }; });
    }
    // 📲 Care-Connect: offered at a helpful moment, at most once a week (never as a pop-up)
    var CC = { offered: false };
    function ccOffer(r) {
        if (!r || CC.offered || r.bk || CP || BK) return r;
        var last = +store.get("ccOffer", 0) || 0; if (Date.now() - last < 7 * 86400000) return r;
        if (!(r.ccHint || /^(records|hours|live|learned)$/.test(r.kind || "") || r.booked)) return r;
        CC.offered = true; store.set("ccOffer", Date.now());
        r.html = (r.html || "") + "<p class=\"ca-cc\">" + esc(B2("ccOffer")) + "</p>"; r.chips = [B2("ccYes"), B2("ccNo")].concat((r.chips || []).slice(0, 2));
        return r;
    }
    // A6 / A7 (2026-12): a short request from the patient, in the language of the chat; date dd/mm/yyyy
    function ddmmyyyy(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : String(iso || ""); }
    var WAW = {
        en: ["Hello CARE Hospital, I would like to book an appointment.", "Name", "Mobile", "Department", "Doctor", "Date", "Time", "Problem", "Please confirm the time. Thank you."],
        hi: ["नमस्ते CARE हॉस्पिटल, मुझे अपॉइंटमेंट चाहिए।", "नाम", "मोबाइल", "विभाग", "डॉक्टर", "तारीख", "समय", "तकलीफ़", "कृपया समय पक्का करके बताइए। धन्यवाद।"],
        mr: ["नमस्कार CARE हॉस्पिटल, मला अपॉइंटमेंट हवी आहे.", "नाव", "मोबाइल", "विभाग", "डॉक्टर", "तारीख", "वेळ", "त्रास", "कृपया वेळ पक्की करून कळवा. धन्यवाद."],
        ur: ["السلام علیکم CARE ہسپتال، مجھے اپائنٹمنٹ چاہیے۔", "نام", "موبائل", "شعبہ", "ڈاکٹر", "تاریخ", "وقت", "تکلیف", "براہ کرم وقت پکا کر کے بتائیں۔ شکریہ۔"]
    };
    function waMessage(b) {
        var w = WAW[LANG] || WAW.en;
        var l = [w[0], "", w[1] + ": " + b.name, w[2] + ": " + b.mobile, w[3] + ": " + tr(b.dept), w[4] + ": " + tr(b.doctor), w[5] + ": " + ddmmyyyy(b.date), w[6] + ": " + niceTime(b.time)];
        if (b.problem || b.age) l.push(w[7] + ": " + bkText(b));
        l.push("", w[8]);
        return l.join("\n");
    }
    function bkIntake(b) { return { complaints: b.problem || "", since: b.since || "", history: b.history === "None" ? "No known illness" : (b.history || ""), allergies: b.allergies === "None" ? "None known" : (b.allergies || ""), meds: b.meds === "None" ? "None" : (b.meds || ""), address: b.address || "" }; }
    function bkText(b) { var x = bkIntake(b); return [b.age ? b.age + " y" : "", b.sex || "", x.complaints, x.since ? "since " + x.since : "", x.history ? "history: " + x.history : "", x.allergies ? "allergies: " + x.allergies : "", x.meds ? "medicines: " + x.meds : "", x.address].filter(Boolean).join(" · ").slice(0, 300); }
    function finishBooking() {
        var b = BK; BK = null;
        setVisitor(b.name, b.mobile);   // filled in next time (this browser only, for 12 hours; "I'm not …" / "forget me" clears it)
        var wa = function () {
            // 3.25.1: the request is ALSO kept in CARE (Appointments → 🌐 Website requests) when the CARE server answers
            if (SERVER) { try { fetch(SERVER + "/api/pt/siteai.request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: b.name, mobile: b.mobile, dept: b.dept, doctor: b.doctor, date: b.date, time: b.time, problem: bkText(b), lang: LANG }), credentials: "omit", mode: "cors", keepalive: true }).catch(function () {}); } catch (e) { /* WhatsApp is enough */ } }
            window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(waMessage(b)), "_blank"); return { html: "<p>" + esc(T("bDoneWa")) + "</p>", chips: [T("moreQ")] };
        };
        if (!(SERVER && SERVER_FEATURES.book)) return wa();
        // straight into CARE (when the hospital switched on website bookings) — WhatsApp if it does not answer
        return fetch(SERVER + "/api/pt/siteai.book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: b.name, mobile: b.mobile, dept: b.dept, doctor: b.doctor, date: b.date, time: b.time, problem: b.problem, age: b.age, sex: b.sex, intake: bkIntake(b), urgency: b.urgency || "", lang: LANG }), credentials: "omit", mode: "cors" })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (j && j.taken) { BK = b; BK.step = "time"; BK._srv = null; var r = askTime(); return Promise.resolve(r).then(function (x) { x.html = "<p>" + esc(j.error || "") + "</p>" + x.html; return x; }); } if (j && j.ok) return { html: "<p>" + esc(T("bDone", { d: niceDate(b.date) + " (" + ddmmyyyy(b.date) + ")", t: niceTime(b.time), doc: tr(b.doctor) })) + "</p>" + (j.ref ? "<p><small>#" + esc(j.ref) + "</small></p>" : ""), chips: [T("moreQ")], booked: true }; return wa(); })
            .catch(wa);
    }


    // ------------------------------------------------------------------ 🔊 voice: a soft, gentle Indian female voice (the visitor's own phone / PC voice — free, nothing is sent anywhere)
    function careExpr(t) { var s = String(t || '').trim(); if (/sorry|worr|unwell|pain|दुख|बुरा लगा|तकलीफ|परेशान|वाईट|त्रास|افسوس|تکلیف|پریشان/i.test(s)) return { r: 0.94, p: 0.97 }; if (/[?؟]\s*$/.test(s)) return { r: 1, p: 1.05 }; if (s.length < 30 && /!\s*$/.test(s)) return { r: 1.04, p: 1.08 }; return { r: 1, p: 1 }; }   // 🗣️ next update: like a person — brighter for a quick "Sure!", rising for a question, softer and slower when sorry
    var VOICE = {
        on: store.get("voice", false), list: [],
        ok: !!(window.speechSynthesis && window.SpeechSynthesisUtterance),
        load: function () { try { VOICE.list = window.speechSynthesis.getVoices() || []; } catch (e) { VOICE.list = []; } },
        // the best voice for the language: Indian + female first (Microsoft Neerja / Swara / Heera / Kalpana, Google हिन्दी, Apple Lekha / Veena / Rishi …)
        pick: function (lang) {
            var L = VOICE.list; if (!L.length) VOICE.load(); L = VOICE.list;
            var want = lang === "hi" ? /^hi/i : lang === "mr" ? /^mr/i : lang === "ur" ? /^ur/i : /^en[-_]IN/i;
            var female = /neerja|swara|heera|kalpana|aarti|ananya|kavya|lekha|veena|sangeeta|priya|female|woman|zira|google हिन्दी|google hindi|uzma|gul/i;
            var male = /hemant|madhur|ravi|prabhat|rishi|asad|salman|male\b/i;
            var natural = /natural|online|neural|google|enhanced|premium|siri/i;
            var score = function (v) { var s = natural.test(v.name) ? 6 : 0; if (want.test(v.lang)) s += 10; else if (/IN$/i.test(v.lang)) s += 4; else if (lang !== "en" && /^hi/i.test(v.lang)) s += 6; else if (/^en/i.test(v.lang)) s += 1; if (female.test(v.name)) s += 5; if (male.test(v.name)) s -= 6; if (/natural|neural|online/i.test(v.name)) s += 2; return s; };
            var best = null, bs = -99; L.forEach(function (v) { var x = score(v); if (x > bs) { bs = x; best = v; } });
            return bs >= 1 ? best : null;
        },
        hasUrdu: function () { var L = VOICE.list; if (!L.length) VOICE.load(); L = VOICE.list; for (var i = 0; i < L.length; i++) if (/^ur/i.test(L[i].lang || "")) return true; return false; },
        clean: function (html) {
            var d = document.createElement("div"); d.innerHTML = String(html || "").replace(/<br\s*\/?>|<\/(p|li|div|tr|h\d)>/gi, "\n$&");
            var t = (d.textContent || "").replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu, " ").replace(/https?:\S+/g, "");
            // 🗣️ 11 Dec: said like a person — Dr. → Doctor (no pause), ENT → E N T, ₹500 → 500 rupees, lists → one flowing sentence (js/urdu-dev.js)
            if (window.careSpeakText) t = window.careSpeakText(t, LANG); else t = t.replace(/\s+/g, " ").trim();
            return t.slice(0, 900);
        },
        srv: true, audio: null, keep: [], el: null, unlocked: false, tune: null,
        // 🔓 2026-12 (item 173): phones (iPhone Safari, Android Chrome) only play sound that STARTS from a tap — so on every tap
        // (send, 🔊, 🎙️) one shared <audio> and the speech engine are "unlocked"; later answers can then speak by themselves
        unlock: function () {
            try { if (!VOICE.el && window.Audio) { VOICE.el = new Audio(); VOICE.el.preload = "auto"; } if (VOICE.el && !VOICE.unlocked) { VOICE.el.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; var pr = VOICE.el.play(); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) { /* */ }
            try { if (VOICE.ok && !VOICE.unlocked) { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; window.speechSynthesis.speak(u); } } catch (e) { /* */ }
            try { if (window.speechSynthesis && window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) { /* */ }
            VOICE.unlocked = true;
        },
        // plays a server voice in the shared (unlocked) audio element; resolves true when it really started
        play: function (j, onEnd) {
            var a = VOICE.el || (window.Audio ? new Audio() : null); if (!a) return Promise.resolve(false);
            VOICE.audio = a; a.onended = a.onerror = null; a.src = "data:" + (j.mime || "audio/mpeg") + ";base64," + j.b64;
            try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.playbackRate = j.playRate > 0 ? Math.min(1.6, Math.max(0.6, +j.playRate)) : 1; a.defaultPlaybackRate = a.playbackRate; } catch (e) { /* old phone */ }   // the speed set in CARE (AI voices have none of their own)
            if (onEnd) { var fired = false; var f = function () { if (fired) return; fired = true; a.onended = a.onerror = null; onEnd(); }; a.onended = f; a.onerror = f; }
            var pr; try { pr = a.play(); } catch (e) { return Promise.resolve(false); }
            return pr && pr.then ? pr.then(function () { return true; }, function () { return false; }) : Promise.resolve(true);
        },
        // one sentence on the device voice; the utterance is kept (Chrome forgets un-kept ones and never calls onend)
        utter: function (txt, onEnd) {
            var VL = LANG;
            // next update: no Urdu voice on this phone / PC → write the Urdu in Devanagari and let the HINDI voice say it (before: only "CARE" was heard, then silence)
            if (VL === "ur" && /[\u0600-\u06FF]/.test(txt) && !VOICE.hasUrdu() && window.urduToDev) { txt = window.urduToDev(txt); VL = "hi"; }
            var v = VOICE.pick(VL), lc = VL === "hi" ? "hi-IN" : VL === "ur" ? "ur-IN" : VL === "mr" ? "mr-IN" : "en-IN";
            var u = new SpeechSynthesisUtterance(txt); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lc;
            var tn = (VOICE.tune && (VOICE.tune[VL] || VOICE.tune.en)) || {}, tr = +tn.rate > 0 ? Math.min(1.6, Math.max(0.6, +tn.rate)) : 1, tp = +tn.pitch > 0 ? Math.min(1.4, Math.max(0.6, +tn.pitch)) : 1;
            var xe = careExpr(txt); u.rate = Math.min(1.7, (v && /natural|online|neural/i.test(v.name) ? 1 : 0.95) * tr * xe.r); u.pitch = Math.min(1.5, tp * xe.p); u.volume = 1;
            var done = false, guard = setTimeout(function () { fin(); }, 1500 + txt.length * 120 / Math.min(1, tr));   // never wait for ever (some phones never say "end")
            function fin() { if (done) return; done = true; clearTimeout(guard); VOICE.keep.splice(VOICE.keep.indexOf(u) >>> 0, 1); if (onEnd) onEnd(); }
            u.onend = u.onerror = fin; VOICE.keep.push(u);
            try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); window.speechSynthesis.speak(u); } catch (e) { fin(); }
        },
        // 🔊 3.25.1: the hospital's natural voice (Azure Neerja / Swara / Gul), only when the hospital switched it on; else this device's voice
        sayServer: function (t, my) {
            if (!SERVER || !VOICE.srv || !window.fetch || !window.Audio) return Promise.resolve(false);
            return fetch(SERVER + "/api/pt/siteai.voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, lang: LANG === "hi" ? "hi-IN" : LANG === "ur" ? "ur-IN" : LANG === "mr" ? "mr-IN" : "en-IN", where: "site" }), credentials: "omit", mode: "cors" })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (j) {
                    if (my !== undefined && my !== VOICE.turn) return true;   // 11 Dec: something newer is being said — this late clip is dropped (no two voices at once)
                    if (!j || !j.ok || !j.b64) { VOICE.srv = false; return false; }
                    return VOICE.play(j);
                }, function () { VOICE.srv = false; return false; });
        },
        say: function (html) {
            if (!VOICE.on && !VOICE.once) return; VOICE.once = false;   // VOICE.once: a question asked by voice is answered aloud
            var t0 = VOICE.clean(html); if (!t0) return;
            VOICE.stop();
            var my = VOICE.turn;
            if (VOICE.srv && SERVER) { VOICE.chain(t0, my); return; }
            VOICE.sayDevice(html);
        },
        // ⚡ 13 Dec (Dr Khan: "Care Sathi sometimes takes a long time to talk. make it in real time"): the answer is said piece by piece —
        // the FIRST short sentence is asked from the server alone (so it is ready in about a second) and starts at once, the next piece
        // is made while she is speaking. A piece that is not ready in 3.5 s is said by the phone's own voice instead (no waiting).
        chain: function (t, my) {
            var parts = window.careSpeakParts ? window.careSpeakParts(t, LANG, 170) : [t];
            if (parts.length && parts[0].length > 120) { var c = parts[0].search(/[,،;]\s/); if (c > 25 && c < 120) parts.splice(0, 1, parts[0].slice(0, c + 1), parts[0].slice(c + 2)); }
            parts = parts.slice(0, 8);
            var i = 0, usedDevice = false;
            var get = function (txt) {
                var done = false;
                return new Promise(function (res) {
                    var tm = setTimeout(function () { if (!done) { done = true; res(null); } }, 3500);
                    talkGet(txt).then(function (j) { if (!done) { done = true; clearTimeout(tm); res(j); } });
                });
            };
            var next = parts.length ? get(parts[0]) : null;
            var step = function () {
                if (i >= parts.length || my !== VOICE.turn) return;
                var cur = next, txt = parts[i]; i++; next = i < parts.length ? get(parts[i]) : null;
                cur.then(function (j) {
                    if (my !== VOICE.turn) return;
                    if (j && !usedDevice) { VOICE.play(j, step).then(function (ok) { if (!ok && my === VOICE.turn) { VOICE.audio = null; if (VOICE.ok) VOICE.utter(txt, step); else step(); } }); return; }
                    // not ready in time (or the server has no voice): this piece and the rest by the phone's voice, without a pause
                    if (VOICE.ok) { usedDevice = true; VOICE.utter(txt, function () { setTimeout(step, 60); }); } else step();
                });
            };
            step();
        },
        sayDevice: function (html) {
            if (!VOICE.ok) return;
            try {
                window.speechSynthesis.cancel();
                var t = VOICE.clean(html); if (!t) return;
                // 2026-12: like a person talks — sentence by sentence with small natural pauses, normal pitch, a calm pace
                // whole sentences in one breath (~200 letters) — the phone voice then sounds like a person, not word-stop-word-stop
                var parts = window.careSpeakParts ? window.careSpeakParts(t, LANG, 200) : (t.match(/[^.!?।؟]+[.!?।؟]*/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean), i = 0, my = VOICE.turn = (VOICE.turn || 0) + 1;
                var next = function () { if (my !== VOICE.turn || i >= parts.length) return; VOICE.utter(parts[i++], function () { setTimeout(next, 90); }); };
                setTimeout(next, 120);   // Chrome drops a sentence spoken in the same moment as cancel()
            } catch (e) { /* no voice on this device */ }
        },
        stop: function () { VOICE.turn = (VOICE.turn || 0) + 1; try { if (VOICE.audio) { var a = VOICE.audio; a.onended = a.onerror = a.onpause = null; a.pause(); VOICE.audio = null; } } catch (e) { /* */ } try { window.speechSynthesis.cancel(); } catch (e) { /* */ } }
    };
    if (VOICE.ok) { VOICE.load(); try { window.speechSynthesis.onvoiceschanged = VOICE.load; } catch (e) { /* */ } }
    // 🔗 3.27.0 (item 142): the website's own booking FORM also books straight into CARE's appointments (reception sees it
    // at once); WhatsApp still opens as before (and is the fallback when the CARE server cannot be reached)
    (function () {
        function hook() {
            var btn = document.getElementById("continueWhatsApp"); if (!btn || btn.__careHook || !SERVER || !window.fetch) return; btn.__careHook = true;
            btn.addEventListener("click", function () {
                var g = function (id) { var e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };
                var doc = document.getElementById("doctor"), docName = doc && doc.selectedIndex >= 0 ? (doc.value || (doc.options[doc.selectedIndex] || {}).text || "") : "";
                var body = { via: "form", name: g("patientName"), mobile: g("mobileNumber"), doctor: docName, dept: g("department"), date: g("appointmentDate"), time: g("appointmentTime"), problem: g("problem") || g("message") || "" };
                if (!body.name || !body.mobile || !body.date || !body.time) return;
                fetch(SERVER + "/api/pt/siteai.book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
                    .then(function (r) { return r.json(); })
                    .then(function (j) { if (j && j.ok) { try { var n = document.createElement("div"); n.className = "care-book-ok"; n.setAttribute("role", "status"); n.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0f766e;color:#fff;padding:12px 18px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:600 15px/1.4 system-ui,sans-serif;max-width:92vw;text-align:center"; n.textContent = "✅ " + (LANG === "hi" ? "आपकी अपॉइंटमेंट दर्ज हो गई — संदर्भ " : LANG === "ur" ? "آپ کی اپائنٹمنٹ درج ہو گئی — حوالہ " : LANG === "mr" ? "तुमची अपॉइंटमेंट नोंदवली — संदर्भ " : "Your appointment is booked — ref ") + j.ref; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 9000); } catch (e) { /* */ } } return j || { ok: false }; })
                    .catch(function () { return null; })
                    .then(function (j) { if (j === undefined || j === null || (j && !j.ok)) { if (j === null) return; fetch(SERVER + "/api/pt/siteai.request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: body.name, mobile: body.mobile, dept: body.dept, doctor: body.doctor, date: body.date, time: body.time, problem: body.problem, lang: LANG }) }).catch(function () { /* WhatsApp still carries it */ }); } });
            }, true);
        }
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();
        setTimeout(hook, 2500);
    })();
    // 🎙️ 3.27.0 (item 139): TALK MODE — tap 🎙️ once and talk: Saathi answers aloud sentence by sentence (the next one is made
    // while one plays), stops the moment the visitor speaks (barge-in) and listens again. Tap again to end.
    var TALK = { on: false, stream: null, rec: null, cut: false };
    function talkParts(html) { var x = VOICE.clean(html) || ""; if (window.careSpeakParts) return window.careSpeakParts(x, LANG, 160).slice(0, 8); var a = x.match(/[^.!?।؟]+[.!?।؟]+|[^.!?।؟]+$/g) || [x], m = []; for (var i = 0; i < a.length; i++) { var p = a[i].trim(); if (!p) continue; if (m.length && m[m.length - 1].length < 25) m[m.length - 1] += " " + p; else m.push(p); } return m.slice(0, 10); }
    function talkGet(t) {
        if (!SERVER || !VOICE.srv || !window.fetch) return Promise.resolve(null);
        return fetch(SERVER + "/api/pt/siteai.voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t, lang: LANG === "hi" ? "hi-IN" : LANG === "ur" ? "ur-IN" : LANG === "mr" ? "mr-IN" : "en-IN" }) })
            .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (!(j && j.ok && j.b64)) { VOICE.srv = false; return null; } return j; }, function () { return null; });
    }
    function talkLevel(onLoud) {
        if (!TALK.stream) return function () {};
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return function () {};
        var ac = new AC(), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(TALK.stream).connect(an);
        var buf = new Float32Array(an.fftSize), floor = 0.02, n = 0, loud = 0;
        var iv = setInterval(function () { an.getFloatTimeDomainData(buf); var sm = 0; for (var i = 0; i < buf.length; i++) sm += buf[i] * buf[i]; var r = Math.sqrt(sm / buf.length); if (++n < 8) { floor = Math.max(floor, r); return; } if (r > Math.max(0.05, floor * 3.2)) { if (++loud >= 3) onLoud(); } else loud = 0; }, 80);
        return function () { clearInterval(iv); try { ac.close(); } catch (e) { /* */ } };
    }
    // 2026-12 (item 173): Saathi's OWN voice from the speakers was heard by the microphone and stopped it at once (so it seemed
    // silent). Now nothing listens while Saathi talks; tap 🎙️ (or the answer) to interrupt, then she listens again.
    function talkSpeak(html, done) {
        var parts = talkParts(html), i = 0, my; TALK.cut = false; VOICE.stop(); my = VOICE.turn;
        var fin = false, end = function () { if (fin) return; fin = true; TALK.speaking = false; done(); };
        TALK.speaking = true; TALK.interrupt = function () { TALK.cut = true; VOICE.stop(); end(); };
        var next = parts.length ? talkGet(parts[0]) : null;
        function step() {
            if (i >= parts.length || TALK.cut || !TALK.on || my !== VOICE.turn) return end();
            var curP = next, txt = parts[i]; i++; next = i < parts.length ? talkGet(parts[i]) : null;
            curP.then(function (j) {
                if (TALK.cut || !TALK.on || my !== VOICE.turn) return end();
                if (j) { VOICE.play(j, step).then(function (ok) { if (!ok) { VOICE.audio = null; if (VOICE.ok) VOICE.utter(txt, step); else step(); } }); return; }
                if (VOICE.ok) setTimeout(function () { VOICE.utter(txt, step); }, 60); else step();
            });
        }
        step();
    }
    function talkListen() {
        if (!TALK.on || !REC) return;
        try {
            var r = TALK.rec = new REC(); r.lang = LANG === "hi" ? "hi-IN" : LANG === "ur" ? "ur-IN" : LANG === "mr" ? "mr-IN" : "en-IN"; r.interimResults = false; r.maxAlternatives = 1;
            var got = false;
            r.onresult = function (e) { got = true; var q = e.results[0][0].transcript; if (!q) return talkListen(); if (/^(stop|bas|band karo|thamba)\b/i.test(q)) return talkStop(); send(q); };
            var denied = false;
            r.onerror = function (e) { if (e && /not-allowed|service-not-allowed|audio-capture/.test(e.error || "")) { denied = true; talkStop(); try { add("ca-bot", "<p>🎙️ " + esc(LANG === "hi" ? "माइक की अनुमति नहीं मिली — ब्राउज़र में माइक्रोफ़ोन चालू करें, या लिखकर पूछें।" : LANG === "mr" ? "माइकची परवानगी मिळाली नाही — ब्राउझरमध्ये मायक्रोफोन चालू करा, किंवा लिहून विचारा." : LANG === "ur" ? "مائیک کی اجازت نہیں ملی — براؤزر میں مائیکروفون آن کریں، یا لکھ کر پوچھیں۔" : "The microphone is not allowed — allow it in the browser, or type your question.") + "</p>"); } catch (x) { /* */ } } };
            r.onend = function () { TALK.rec = null; if (TALK.on && !got && !denied) setTimeout(talkListen, 300); };
            r.start();
        } catch (e) { setTimeout(talkListen, 600); }
    }
    function talkStop() { TALK.on = false; VOICE.stop(); try { if (TALK.rec) TALK.rec.abort(); } catch (e) { /* */ } if (TALK.stream) { TALK.stream.getTracks().forEach(function (t) { t.stop(); }); TALK.stream = null; } var b = root && $(".ca-talk", root); if (b) { b.classList.remove("on"); b.classList.remove("talk"); } var tp = root && $(".ca-mic-tip", root); if (tp) tp.hidden = true; }
    function talkStart(btn) {
        if (TALK.on && TALK.speaking && TALK.interrupt) { TALK.interrupt(); return; }   // tap while Saathi talks = "let me speak"
        if (TALK.on) return talkStop();
        TALK.on = true; btn.classList.add("on"); btn.classList.add("talk"); VOICE.on = true; VOICE.unlock();
        talkListen();
    }
    // 🎤 speak the question (Chrome / Edge / Android; the browser asks the visitor first)
    var REC = window.SpeechRecognition || window.webkitSpeechRecognition;
    var ONE = null;   // the one-question listener (tap)
    function listen(btn) {
        if (!REC) return;
        if (ONE) { try { ONE.stop(); } catch (e) { /* */ } return; }   // tap again = done speaking
        try {
            VOICE.stop(); VOICE.unlock();
            var r = ONE = new REC(); r.lang = LANG === "hi" ? "hi-IN" : LANG === "ur" ? "ur-IN" : LANG === "mr" ? "mr-IN" : "en-IN"; r.interimResults = false; r.maxAlternatives = 1;
            btn.classList.add("on");
            r.onresult = function (e) { var q = e.results[0][0].transcript; if (q) { VOICE.once = true; send(q); } };
            r.onend = r.onerror = function () { ONE = null; btn.classList.remove("on"); };
            r.start();
        } catch (e) { ONE = null; btn.classList.remove("on"); }
    }
    // 🎙️ ONE microphone button: TAP = ask one question (answered aloud) · SLIDE UP (or hold) = Talk, a spoken conversation
    var MICTIP = { en: ["Tap: ask · Slide ↑: talk", "Release: start talking", "Talking — tap to stop"], hi: ["दबाएँ: पूछें · ऊपर खिसकाएँ: बातचीत", "छोड़ें: बातचीत शुरू करें", "बातचीत चालू — रोकने के लिए दबाएँ"], mr: ["दाबा: विचारा · वर सरकवा: संवाद", "सोडा: संवाद सुरू करा", "संवाद चालू — थांबवण्यासाठी दाबा"], ur: ["دبائیں: پوچھیں · اوپر کھینچیں: بات چیت", "چھوڑیں: بات چیت شروع کریں", "بات چیت جاری — روکنے کے لیے دبائیں"] };
    function micTip(btn, i) { var t = $(".ca-mic-tip", btn.parentNode); if (!t) return; if (i < 0) { t.hidden = true; return; } t.textContent = (MICTIP[LANG] || MICTIP.en)[i]; t.hidden = false; t.classList.toggle("go", i === 1); }
    function micWire(btn) {
        var y0 = null, armed = false, hold = null, skip = false;
        function reset() { clearTimeout(hold); y0 = null; if (!TALK.on) micTip(btn, -1); btn.classList.remove("arm"); }
        function arm() { if (armed) return; armed = true; btn.classList.add("arm"); micTip(btn, 1); try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) { /* */ } }
        btn.addEventListener("pointerdown", function (e) {
            if (TALK.on || ONE) return;   // while talking / listening a tap stops it (click below)
            y0 = e.clientY; armed = false; try { btn.setPointerCapture(e.pointerId); } catch (x) { /* */ }
            hold = setTimeout(function () { if (y0 != null && !armed) { micTip(btn, 0); hold = setTimeout(arm, 450); } }, 250);   // hold ≈ 0.7 s = Talk too
        });
        btn.addEventListener("pointermove", function (e) { if (y0 != null && y0 - e.clientY > 34) arm(); });
        btn.addEventListener("pointerup", function () { var a = armed; reset(); armed = false; if (a) { skip = true; talkStart(btn); micTip(btn, 2); setTimeout(function () { if (TALK.on) micTip(btn, -1); }, 2500); } });
        btn.addEventListener("pointercancel", function () { armed = false; reset(); });
        btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });   // a long press on a phone must not open the copy menu
        btn.addEventListener("click", function () {
            if (skip) { skip = false; return; }
            if (TALK.on) { talkStart(btn); return; }   // interrupt her / end the talk
            listen(btn);
        });
    }

    // ------------------------------------------------------------------ the chat window
    var root, logEl, input, opened = false, busy = false;
    function build() {
        root = document.createElement("div");
        root.className = "care-asst";
        root.innerHTML =
            '<button type="button" class="care-asst-fab" aria-label="Chat"><span class="ca-fab-ic" aria-hidden="true" translate="no" data-no-translate>💬</span><span class="ca-fab-dot" aria-hidden="true"></span></button>' +
            '<div class="ca-teaser" hidden></div>' +
            '<div class="care-asst-panel" role="dialog" aria-modal="false" hidden>' +
            '<div class="care-asst-head"><div class="ca-avatar" aria-hidden="true">🩺</div><div class="ca-who"><b class="ca-title"></b><small class="ca-sub"><span class="ca-online"></span><span class="ca-subt"></span></small></div><button type="button" class="ca-voice ci-no" aria-label="Voice" hidden>' + SPK_OFF + '</button><button type="button" class="care-asst-x ci-no" aria-label="Close">' + SVG_X + '</button></div>' +
            '<div class="care-asst-log" aria-live="polite"></div>' +
            '<div class="care-asst-chips"></div>' +
            '<form class="care-asst-form"><span class="ca-mic-wrap"><button type="button" class="ca-mic ca-talk" aria-label="Speak" hidden><svg class="ca-mic-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2M8.8 21.2h6.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><span class="ca-mic-tip" hidden></span></span><input type="text" maxlength="500" autocomplete="off"><button type="submit" class="ca-send ci-no" aria-label="Send">' + SVG_SEND + '</button></form>' +
            '<div class="care-asst-foot"><a class="ca-call" href="tel:' + PHONE + '"></a><a class="ca-wa" href="https://wa.me/' + WA + '" target="_blank" rel="noopener"></a><small class="ca-note"></small></div>' +
            "</div>";
        document.body.appendChild(root);
        logEl = $(".care-asst-log", root); input = $("input", root);
        $(".care-asst-fab", root).onclick = toggle;
        $(".care-asst-x", root).onclick = toggle;
        var vb = $(".ca-voice", root), mb = $(".ca-mic", root);
        if (VOICE.ok) { vb.hidden = false; vb.innerHTML = VOICE.on ? SPK_ON : SPK_OFF; vb.onclick = function () { VOICE.unlock(); VOICE.on = !VOICE.on; store.set("voice", VOICE.on); vb.innerHTML = VOICE.on ? SPK_ON : SPK_OFF; vb.classList.toggle("on", VOICE.on); if (VOICE.on) { var last = logEl.querySelector(".ca-bot:last-of-type"); VOICE.say(last ? last.innerHTML.replace(/<div class="ca-fb">[\s\S]*$/, "") : T("hello")); } else VOICE.stop(); }; vb.classList.toggle("on", VOICE.on); }
        // next update: ONE speak button (🎙️) — before there were two (🎤 ask once, 🎙️ talk); 🎙️ listens, answers aloud and listens again
        if (REC && mb) { mb.hidden = false; micWire(mb); }
        $("form", root).onsubmit = function (e) { e.preventDefault(); send(input.value); };
        logEl.addEventListener("click", onLogClick);
        logEl.addEventListener("change", function (e) { if (e.target.classList.contains("ca-date") && e.target.value) send(e.target.value); });
        document.addEventListener("keydown", function (e) { if (opened && e.key === "Escape") toggle(); });
        paintText();
        try { new MutationObserver(function () { var l = siteLang(); if (l !== LANG) { LANG = l; paintText(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] }); } catch (e) { /* old browser */ }
        // a gentle hello after a few seconds (once per visit)
        setTimeout(function () {
            if (opened || store.get("teased", 0) > Date.now() - 6 * 3600000) return;
            var t = $(".ca-teaser", root); t.textContent = LANG === "hi" ? "नमस्ते! 👋 कुछ पूछना है?" : LANG === "mr" ? "नमस्कार! 👋 काही विचारायचे आहे?" : LANG === "ur" ? "السلام علیکم! 👋 کچھ پوچھنا ہے؟" : "Hi! 👋 Need help or an appointment?";
            t.hidden = false; t.onclick = toggle; store.set("teased", Date.now());
            setTimeout(function () { t.hidden = true; }, 9000);
        }, 6000);
        buildKB();
    }
    function paintText() {
        if (!root) return;
        LANG = siteLang();
        root.setAttribute("dir", LANG === "ur" ? "rtl" : "ltr");
        $(".ca-title", root).textContent = NAME[LANG];
        $(".ca-subt", root).textContent = T("sub");
        $(".ca-call", root).textContent = "📞 " + T("call");
        $(".ca-wa", root).textContent = "💬 " + T("wa");
        $(".ca-note", root).textContent = T("note");
        input.placeholder = T("type");
        var vb2 = $(".ca-voice", root); if (vb2) vb2.title = LANG === "hi" ? "आवाज़ में जवाब चालू / बंद" : LANG === "mr" ? "आवाजात उत्तर चालू / बंद" : LANG === "ur" ? "آواز میں جواب آن / آف" : "Spoken replies on / off";
        var mb2 = $(".ca-mic", root); if (mb2) mb2.title = LANG === "hi" ? "दबाएँ: बोलकर एक सवाल पूछें · ऊपर खिसकाएँ या दबाए रखें: बातचीत" : LANG === "mr" ? "दाबा: बोलून एक प्रश्न विचारा · वर सरकवा किंवा दाबून ठेवा: संवाद" : LANG === "ur" ? "دبائیں: بول کر ایک سوال پوچھیں · اوپر کھینچیں یا دبائے رکھیں: بات چیت" : "Tap: ask one question by voice · Slide up or hold: talk";
        if (!BK) chips(TA("chips"));
    }
    function chips(list) {
        var ch = $(".care-asst-chips", root); ch.innerHTML = "";
        (list || []).forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = function () { send(String(x).replace(/^[^\wऀ-ॿ؀-ۿ]+/, "") || x, x); }; ch.appendChild(b); });
    }
    var msgId = 0;
    function add(cls, html, opts) {
        var d = document.createElement("div"); d.className = "ca-msg " + cls; d.innerHTML = html; d.setAttribute("dir", "auto");   // 14 Dec: an English bubble in the Urdu panel reads left to right (no "?timings")
        if (opts && opts.fb) { var id = "m" + (++msgId); d.setAttribute("data-mid", id); d.insertAdjacentHTML("beforeend", '<div class="ca-fb"><button type="button" data-fb="up" aria-label="Good answer">👍</button><button type="button" data-fb="down" aria-label="Not helpful">👎</button></div>'); d._q = opts.q; d._kind = opts.kind; }
        logEl.appendChild(d); logEl.scrollTop = logEl.scrollHeight; return d;
    }
    function onLogClick(e) {
        var lb = e.target.closest && e.target.closest("[data-lang]");
        if (lb) { setLang(lb.getAttribute("data-lang")); return; }
        var b = e.target.closest && e.target.closest("[data-fb]"); if (!b) return;
        var m = b.closest(".ca-msg"); if (!m || m._fbDone) return; m._fbDone = true;
        var good = b.getAttribute("data-fb") === "up";
        $(".ca-fb", m).innerHTML = "<small>" + esc(good ? T("feedbackThanks") : T("feedbackBad")) + "</small>";
        tellServer("feedback", { q: scrub(m._q), kind: m._kind || "", good: good, lang: LANG });
    }
    function typing() { return add("ca-bot ca-typing", '<span class="ca-dots"><i></i><i></i><i></i></span>'); }
    function toggle() {
        if (opened && TALK.on) talkStop();   // 🎙️ closing the chat ends talk mode
        opened = !opened;
        $(".care-asst-panel", root).hidden = !opened;
        $(".ca-teaser", root).hidden = true;
        root.classList.toggle("open", opened);
        var mbh = $(".ca-mic", root);   // 🎙️ the first time ever the chat opens: "Tap: ask · Slide ↑: talk" for 4 s (once — never again)
        if (opened && mbh && !mbh.hidden && !store.get("micHint")) { store.set("micHint", 1); setTimeout(function () { if (opened && !TALK.on && !ONE) { micTip(mbh, 0); setTimeout(function () { if (!TALK.on) micTip(mbh, -1); }, 4000); } }, 1500); }
        try { document.documentElement.classList.toggle("care-asst-lock", opened && window.innerWidth <= 600); } catch (e) { /* */ }
        if (!opened) VOICE.stop();
        if (opened && !logEl.children.length && !GREETED) { GREETED = true; LANG = siteLang(); buildKB().then(function () { if (logEl.children.length) return; var r = A.hello(); add("ca-bot", r.html); VOICE.say(r.html); setTimeout(function () { add("ca-bot ca-lang", "<p>" + esc(T("langNote")) + '</p><p class="ca-langs" translate="no" data-no-translate><button type="button" data-lang="en">English</button><button type="button" data-lang="hi">हिन्दी</button><button type="button" data-lang="mr">मराठी</button><button type="button" data-lang="ur">اردو</button></p>'); }, 700); chips(KB.popular && KB.popular.length ? KB.popular.concat([TA("chips")[4]]) : r.chips); }); }
        if (opened) setTimeout(function () { try { input.focus(); } catch (e) { /* */ } }, 50);
    }
    // the visitor chose a language in the chat: the whole website switches too (its own language menu)
    var GREETED = false, LANG_AT = 0;
    function setLang(l) {
        // 11 Dec (Dr Khan: "after clicking … again and again, it repeats the default msg again and again"): the same language again,
        // or a second click within 2 s, does nothing — the welcome is said once per language
        if (l === LANG || Date.now() - LANG_AT < 2000) { try { input.focus(); } catch (e) { /* */ } return; }
        LANG_AT = Date.now();
        try { if (window.CARE && window.CARE.i18n && window.CARE.i18n.set) window.CARE.i18n.set(l); } catch (e) { /* */ }
        LANG = l; paintText();
        var r = A.hello(); add("ca-bot", r.html); VOICE.say(r.html); chips(r.chips);
    }
    // Marathi or Hindi? (2026-12: one shared check everywhere — Devanagari is NOT always Hindi)
    function careMrOrHi(t, fallback) {
      var s = ' ' + String(t || '').replace(/[?.,!।\s]+/g, ' ') + ' ';
      var MR = /ळ|(आहे|आहेत|आहात|आहेस|काय|कसे|कशी|कसा|कुठे|कुठं|कोण|मला|मी|तुम्ही|तुमचे|तुमची|आमचे|द्या|करा|सांगा|दाखवा|पाहा|पाहिजे|हवे|हवी|हवा|नाही|किती|आणि|कधी|केव्हा|उद्या|झाले|झाला|झालं|विषयी|बद्दल|साठी|मध्ये|असते|होते|होतो|येतो|येते|दवाखाना|वेळा|शुल्क|पत्ता|माहिती|रुग्ण|आला|आली|आले|गेला|गेली|केला|केली|दिला|दिली|मिळेल|मिळाला)(?= )|[क-ह]्?ांची|[क-ह]्?ांचे|[क-ह]्?ांना|[क-ह]्?ांविषयी|णार |तोय |तेय |ताय |चा |ची |चे |च्या /g;
      var HI = /(है|हैं|क्या|कैसे|कहाँ|कहां|मुझे|मैं|आप|आपका|आपकी|दीजिए|दीजिये|करें|बताइए|बताइये|बताओ|दिखाओ|दिखाइए|चाहिए|नहीं|कितना|कितनी|कितने|और|कब|बारे|में|लिए|था|थी|थे|खुला|अस्पताल|मरीज़|मरीज|आए|आया|आई|गया|गई|रहा|रही|रहे|होगा|होगी|मिलेंगे|मिलेगा|सकते|सकता|हुआ|हुई)(?= )/g;
      var mr = (s.match(MR) || []).length, hi = (s.match(HI) || []).length;
      if (mr > hi) return 'mr';
      if (hi > mr) return 'hi';
      return fallback === 'mr' ? 'mr' : 'hi';
    }
    function detectLang(q) {
        // the website's language; Urdu letters win; Devanagari → Marathi or Hindi by its words (same check as the CARE apps)
        var l = siteLang();
        if (/[\u0600-\u06FF]/.test(q)) return "ur";
        if (!/[\u0900-\u097F]/.test(q)) return l;
        return careMrOrHi(q, l);
    }
    function send(q, label) {
        if (VOICE.on || TALK.on) VOICE.unlock();   // the tap that sends also lets the answer speak (phones)
        q = String(q || "").trim().slice(0, 500);
        if (!q || busy) return;
        input.value = ""; busy = true;
        add("ca-me", esc(label || q));
        if (!label || !BK) LANG = detectLang(q);   // a tapped booking button keeps the panel's language (its words could look Marathi)
        var dots = typing();
        buildKB().then(function () { return answer(q); }).then(function (r) {
            var delay = Math.min(1400, 350 + String(r.html || "").replace(/<[^>]+>/g, "").length * 4);   // a short "typing…" like a person
            setTimeout(function () {
                dots.remove();
                add("ca-bot" + (r.urgent ? " ca-urgent-box" : ""), r.html, r.bk || r.noFb ? null : { fb: true, q: q, kind: r.kind });
                var sayHtml = r.say ? "<p>" + esc(r.say) + "</p>" : r.html;
                if (TALK.on) talkSpeak(sayHtml, function () { if (TALK.on) setTimeout(talkListen, 200); }); else VOICE.say(sayHtml);
                chips(r.chips || (BK ? [] : TA("chips").slice(0, 4)));
                history.push({ who: "me", text: q }, { who: "ai", text: String(r.html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 600) });
                history = history.slice(-10);
                busy = false;
                if (r.datePick) { var dp = logEl.querySelector(".ca-msg:last-child .ca-date"); if (dp) try { dp.showPicker ? dp.showPicker() : dp.focus(); } catch (e) { dp.focus(); } }
            }, delay);
        }).catch(function () { dots.remove(); add("ca-bot", "<p>" + esc(T("unsure")) + "</p>"); busy = false; if (TALK.on) setTimeout(talkListen, 300); });
    }
    // ---- 🙋 who am I talking to (public PCs): "I'm not X, I'm Y" · "my name is Y" · "forget me" — in 4 languages
    var W2S = {
        en: { unwell: "Oh, I'm sorry you're not feeling well. 🙏 I can't check you myself, but our doctor can see you — shall I book a visit? If it feels serious, please call {p} or 108 right away.", notYou: "🙋 I'm not {v}", gone: "Oh, sorry about that! 🙏 I've forgotten that name. What should I call you?", hi: "Nice to meet you, {v}! 😊 How can I help you today?", forgot: "Done — I've forgotten your name and number on this computer. 🙂 How can I help?" },
        hi: { unwell: "अरे, सुनकर बुरा लगा कि आपकी तबीयत ठीक नहीं है। 🙏 मैं खुद जाँच नहीं कर सकती, लेकिन हमारे डॉक्टर आपको देख सकते हैं — अपॉइंटमेंट बुक कर दूँ? अगर ज़्यादा तकलीफ़ है तो तुरंत {p} या 108 पर कॉल कीजिए।", notYou: "🙋 मैं {v} नहीं हूँ", gone: "अरे, माफ़ कीजिए! 🙏 वो नाम भूल गई। आपको किस नाम से बुलाऊँ?", hi: "आपसे मिलकर अच्छा लगा, {v}! 😊 आज क्या मदद करूँ?", forgot: "हो गया — इस कंप्यूटर से आपका नाम और नंबर हटा दिया। 🙂 बताइए, क्या मदद करूँ?" },
        mr: { unwell: "अरे, तुम्हाला बरं वाटत नाही हे ऐकून वाईट वाटलं. 🙏 मी स्वतः तपासू शकत नाही, पण आमचे डॉक्टर तुम्हाला पाहू शकतात — अपॉइंटमेंट बुक करू का? जास्त त्रास होत असेल तर लगेच {p} किंवा 108 वर कॉल करा.", notYou: "🙋 मी {v} नाही", gone: "अरे, माफ करा! 🙏 ते नाव विसरले. तुम्हाला कोणत्या नावाने हाक मारू?", hi: "तुम्हाला भेटून आनंद झाला, {v}! 😊 आज काय मदत करू?", forgot: "झाले — या कॉम्प्युटरवरून तुमचे नाव आणि नंबर काढून टाकला. 🙂 सांगा, काय मदत करू?" },
        ur: { unwell: "ارے، سن کر افسوس ہوا کہ آپ کی طبیعت ٹھیک نہیں۔ 🙏 میں خود معائنہ نہیں کر سکتی، لیکن ہمارے ڈاکٹر آپ کو دیکھ سکتے ہیں — اپائنٹمنٹ بک کر دوں؟ اگر زیادہ تکلیف ہے تو فوراً {p} یا 108 پر کال کریں۔", notYou: "🙋 میں {v} نہیں ہوں", gone: "ارے، معاف کیجیے! 🙏 وہ نام بھول گئی۔ آپ کو کس نام سے بلاؤں؟", hi: "آپ سے مل کر خوشی ہوئی، {v}! 😊 آج کیا مدد کروں؟", forgot: "ہو گیا — اس کمپیوٹر سے آپ کا نام اور نمبر ہٹا دیا۔ 🙂 بتائیے، کیا مدد کروں؟" }
    };
    function W2(k, v) { var o = (W2S[LANG] || W2S.en)[k] || W2S.en[k]; v = v || {}; if (v.p == null) v.p = PHONE_SHOW; return String(o).replace(/\{(\w+)\}/g, function (m, x) { return v[x] != null ? v[x] : ""; }); }
    // words that follow "I am / मैं / मी" but are NOT names
    var NOT_NAME = /^(not|having|feeling|looking|pregnant|sick|ill|fine|ok|okay|good|well|here|from|in|at|a|an|the|very|so|also|going|coming|trying|able|unable|interested|worried|new|old|patient|very|bit|really|just|now|today|ठीक|बीमार|परेशान|यहाँ|यहां|वहाँ|वहां|आपका|मरीज़|मरीज|बहुत|थोड़ा|थोडा|अभी|आज|कल|घर|इतना|खुद|बरा|आजारी|इथे|तिथे|रुग्ण|खूप|फार|आता|उद्या|घरी|ٹھیک|بیمار|یہاں|وہاں|مریض|بہت|ابھی|آج|کل|گھر)$/i;
    function cleanName(n) {
        n = String(n || "").replace(/^[\s,.:;!-]+|[\s,.:;!?।-]+$/g, "").replace(/\s+/g, " ").trim();
        var w = n.split(" ");
        if (!n || w.length > 3 || NOT_NAME.test(w[0]) || /\d|@/.test(n)) return "";
        return n.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }).slice(0, 60);
    }
    function newNameIn(q) {
        var m, pats = [
            /(?:my name is|my name's|call me|this is)\s+([A-Za-z][\w.'-]*(?:\s+[A-Za-z][\w.'-]*){0,2})/i,
            /(?:^|[,.;!]\s*|\bbut\s+|\band\s+)(?:i am|i'm|im)\s+([A-Za-z][\w.'-]*(?:\s+[A-Za-z][\w.'-]*){0,2})\s*$/i,
            /(?:मेरा नाम|मेरा नाम है)\s+(.{1,30}?)\s*(?:है|हैं)?\s*$/, /मैं\s+([^\s,।]{1,20}(?:\s+[^\s,।]{1,20})?)\s+(?:हूँ|हूं|हु)\s*$/,
            /(?:माझे नाव|माझं नाव)\s+(.{1,30}?)\s*(?:आहे)?\s*$/, /मी\s+([^\s,।]{1,20}(?:\s+[^\s,।]{1,20})?)\s+(?:आहे)\s*$/,
            /(?:میرا نام)\s+(.{1,30}?)\s*(?:ہے)?\s*$/, /میں\s+([^\s,۔]{1,20}(?:\s+[^\s,۔]{1,20})?)\s+(?:ہوں)\s*$/
        ];
        for (var i = 0; i < pats.length; i++) { m = pats[i].exec(q); if (m) { var n = cleanName(m[1]); if (n) return n; } }
        return "";
    }
    function identity(q) {
        var v = visitor(), t = String(q || "").trim();
        // "forget me / my name"
        if (/\b(forget (me|my name|my details)|clear my (name|details)|delete my (name|details))\b|मुझे भूल जाओ|मेरा नाम (हटा|भूल)|मला विसर|माझे नाव (काढ|विसर)|مجھے بھول جاؤ|میرا نام (ہٹا|بھول)/i.test(t)) {
            forgetVisitor(); CTX.askName = false; return { html: "<p>" + esc(W2("forgot")) + "</p>", chips: TA("chips").slice(0, 4), kind: "who" };
        }
        // "I'm not X" (also the chip) — X is the remembered name, or any short name
        var nm = /(?:^|\b)(?:i am not|i'm not|im not|i am no|not)\s+([A-Za-z][\w.'-]*)/i.exec(t) || /मैं\s+([^\s,।]{1,20})\s+नहीं/.exec(t) || /मी\s+([^\s,।]{1,20})\s+नाही/.exec(t) || /میں\s+([^\s,۔]{1,20})\s+نہیں/.exec(t);
        if (nm && v && v.name) {
            var said = nm[1].toLowerCase(), first = v.name.split(" ")[0].toLowerCase();
            var isMe = said === first || said === v.name.toLowerCase() || (!/^[a-z]/i.test(said) && !NOT_NAME.test(said));   // a name typed in Devanagari / Urdu script
            if (isMe) {
                forgetVisitor(); if (BK) { BK.name = ""; BK.mobile = ""; BK._savedMobile = ""; BK._savedName = ""; }
                var nn = newNameIn(t.slice(nm.index + nm[0].length));
                if (nn) { setVisitor(nn); CTX.askName = false; return { html: "<p>" + esc(W2("hi", { v: nn.split(" ")[0] })) + "</p>", chips: TA("chips").slice(0, 4), kind: "who" }; }
                CTX.askName = true; return { html: "<p>" + esc(W2("gone")) + "</p>", kind: "who" };
            }
        }
        if (BK) return null;   // during a booking the name / mobile steps take the reply as it is
        // "my name is Y" / "I'm Y" (short message) → remember Y instead
        var n2 = newNameIn(t);
        if (n2 && (/my name|call me|मेरा नाम|माझे नाव|माझं नाव|میرا نام/i.test(t) || t.split(/\s+/).length <= 4)) {
            if (!v || v.name.toLowerCase() !== n2.toLowerCase()) { setVisitor(n2); if (BK) { BK._savedMobile = ""; BK._savedName = ""; } }
            CTX.askName = false; return { html: "<p>" + esc(W2("hi", { v: n2.split(" ")[0] })) + "</p>", chips: TA("chips").slice(0, 4), kind: "who" };
        }
        // after "What should I call you?" a short reply is the name
        if (CTX.askName && !BK) { CTX.askName = false; var n3 = cleanName(t.replace(/^(it'?s|i am|i'm|मैं|मी|میں)\s+/i, "").replace(/\s+(हूँ|हूं|आहे|ہوں)$/, "")); if (n3 && !/[?؟]/.test(t)) { setVisitor(n3); return { html: "<p>" + esc(W2("hi", { v: n3.split(" ")[0] })) + "</p>", chips: TA("chips").slice(0, 4), kind: "who" }; } }
        return null;
    }
    function answer(q) {
        tellServer("stat", { k: "asked" });
        return Promise.resolve(answer0(q)).then(function (r) {
            if (r && r.kind === "none") tellServer("stat", { k: "missed" }); else if (r) tellServer("stat", { k: "answered" });
            if (r && r.booked) { r.html += "<p>" + esc(B2("note")) + "</p>"; }
            return ccOffer(r);
        });
    }
    function answer0(q) {
        var who = identity(q); if (who) return Promise.resolve(who);
        if (CP) return Promise.resolve(cpStep(q));
        if (BK) { var b = bookingStep(q); if (b) return Promise.resolve(b); }
        // 📲 the app offer: yes → how to install (iPhone or Android, by this device) · not now → fine
        if (q === B2("ccYes")) { var want = /iphone|ipad|ipod/i.test(navigator.userAgent || "") ? "cc-iphone" : "cc-android", hi = (KB.handbook || []).filter(function (x) { return x.id === want; })[0]; if (hi) return Promise.resolve(hbAnswer(hi)); }
        if (q === B2("ccNo")) return Promise.resolve({ html: "<p>" + esc(C("more")) + "</p>", chips: TA("chips").slice(0, 4), kind: "cp" });
        var ck = cpKind(q); if (ck) return Promise.resolve(startCp(ck, q));
        if (SERVER && liveKind(q)) return liveAnswer(q);
        var yes = String(T("yesBook")).replace(/^[^\wऀ-ॿ؀-ۿ]+/, "").toLowerCase();
        if (q.toLowerCase() === yes || /^(yes|haan|हाँ|हां|ہاں)\b/i.test(q) && history.length && /book|बुक|بک/.test(history[history.length - 1].text)) return Promise.resolve(startBooking(CTX.doctor));
        var r = localAnswer(q);
        if (r.book) return Promise.resolve(startBooking(r.doc));
        if (r.kind === "emergency" || r.kind === "unwell" || r.kind === "medical" || r.kind === "records") return Promise.resolve(r);
        // a clear answer from the website's own data: show it (fast, exact). Otherwise ask the hospital's AI with the best passages.
        // the website's own data first — instant and exact (doctors, departments, timings …). Only questions the website
        // cannot answer well go to the hospital's AI (with the best website passages), and never wait more than 10 s.
        if (r.conf >= 0.5 || !SERVER || SERVER_FEATURES.ai === false) {
            if (r.conf < 0.25) { tellServer("log", { q: scrub(q), lang: LANG }); return Promise.resolve({ html: "<p>" + esc(T("unsure")) + "</p>", chips: (r.chips || []).concat([T("yesBook")]), kind: "none" }); }
            if (r.conf < 0.5) r.html = "<p>" + esc(T("didYouMean")) + "</p>" + r.html;
            return Promise.resolve(r);
        }
        return askServer(q, r.ctxText).then(function (a) {
            if (a) return { html: mdHtml(a), chips: [T("yesBook"), T("moreQ")], kind: "ai" };
            if (r.conf >= 0.25) { r.html = "<p>" + esc(T("didYouMean")) + "</p>" + r.html; return r; }
            tellServer("log", { q: scrub(q), lang: LANG });
            return { html: "<p>" + esc(T("unsure")) + "</p>", chips: [T("yesBook")], kind: "none" };
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
    var API = { voice: VOICE, open: function () { if (!opened) toggle(); }, ask: function (q) { if (!opened) toggle(); setTimeout(function () { send(q); }, 300); }, _local: function (q) { return buildKB().then(function () { return localAnswer(q); }); }, _kb: KB };
    window.CARE_ASSISTANT = API;
    var attach = function () { try { window.CARE = window.CARE || {}; window.CARE.assistant = API; } catch (e) { /* */ } };
    attach(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attach); window.addEventListener("load", attach);
})();
