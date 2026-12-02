"use strict";

/* ==========================================================
   SITE SEARCH  (rewritten 2026-12, item A5)
   Opened with the magnifying-glass icon in the header (or "/").

   • The index is built from the page itself every time the box
     opens (doctors, departments + their services, procedures,
     on-site services, facilities, timings, address, contact,
     patient app, R&D, emergency, fees), so it never drifts out
     of sync with the content.
   • Works in every site language: each entry is matched on the
     text shown now, its English original and its Hindi, Marathi
     and Urdu translations, and everyday words ("समय", "पत्ता",
     "kaan", "फीस", "ॲप" …) are understood as well.
   • When nothing is found — or the visitor wants more — one tap
     hands the question to Care Saathi, the site assistant.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const openTrigger = document.querySelector(".btn-search");
    const overlay = document.getElementById("searchOverlay");

    if (!openTrigger || !overlay) return;

    const input = document.getElementById("searchInput");
    const resultsBox = document.getElementById("searchResults");
    const closeBtn = document.getElementById("searchClose");

    const ICONS = {
        doctor: "fa-user-doctor", dept: "fa-hospital", proc: "fa-kit-medical", service: "fa-stethoscope",
        facility: "fa-building", info: "fa-circle-info", page: "fa-circle-arrow-right", app: "fa-mobile-screen",
        rnd: "fa-flask", emergency: "fa-truck-medical", saathi: "fa-comments"
    };

    /* ---------- words of the search box itself, in the 4 site languages ---------- */
    const UI = {
        en: { hint: "Search doctors, departments, treatments, timings, address, fees & more", empty: "Nothing found for “{q}”.", ask: "Ask Care Saathi", askQ: "Ask Care Saathi: “{q}”", askSub: "Our assistant answers in your language", place: "Search doctors, treatments, timings…",
              doctor: "Doctor", dept: "Department", proc: "Treatment", service: "Service", facility: "Facility", info: "Information", page: "Page", app: "Patient app", rnd: "R&D", emergency: "Emergency", saathi: "Assistant" },
        hi: { hint: "डॉक्टर, विभाग, इलाज, समय, पता, फ़ीस और बहुत कुछ खोजें", empty: "“{q}” के लिए कुछ नहीं मिला।", ask: "केयर साथी से पूछें", askQ: "केयर साथी से पूछें: “{q}”", askSub: "हमारा सहायक आपकी भाषा में जवाब देता है", place: "डॉक्टर, इलाज, समय खोजें…",
              doctor: "डॉक्टर", dept: "विभाग", proc: "इलाज", service: "सेवा", facility: "सुविधा", info: "जानकारी", page: "पेज", app: "मरीज़ ऐप", rnd: "अनुसंधान", emergency: "इमरजेंसी", saathi: "सहायक" },
        mr: { hint: "डॉक्टर, विभाग, उपचार, वेळा, पत्ता, शुल्क आणि बरेच काही शोधा", empty: "“{q}” साठी काहीही सापडले नाही.", ask: "केअर साथीला विचारा", askQ: "केअर साथीला विचारा: “{q}”", askSub: "आमची सहाय्यक तुमच्या भाषेत उत्तर देते", place: "डॉक्टर, उपचार, वेळा शोधा…",
              doctor: "डॉक्टर", dept: "विभाग", proc: "उपचार", service: "सेवा", facility: "सुविधा", info: "माहिती", page: "पेज", app: "रुग्ण ॲप", rnd: "संशोधन", emergency: "इमर्जन्सी", saathi: "सहाय्यक" },
        ur: { hint: "ڈاکٹر، شعبے، علاج، اوقات، پتہ، فیس اور بہت کچھ تلاش کریں", empty: "“{q}” کے لیے کچھ نہیں ملا۔", ask: "کیئر ساتھی سے پوچھیں", askQ: "کیئر ساتھی سے پوچھیں: “{q}”", askSub: "ہمارا مددگار آپ کی زبان میں جواب دیتا ہے", place: "ڈاکٹر، علاج، اوقات تلاش کریں…",
              doctor: "ڈاکٹر", dept: "شعبہ", proc: "علاج", service: "سروس", facility: "سہولت", info: "معلومات", page: "صفحہ", app: "مریض ایپ", rnd: "تحقیق", emergency: "ایمرجنسی", saathi: "مددگار" }
    };

    /* ---------- everyday words → the English idea (Hindi / Marathi / Urdu / Hinglish) ---------- */
    const LEX = [
        [/डॉक्टर|डॉ\.?|डाक्टर|ڈاکٹر|daktar|doctr|dr\.?$/, "doctor"],
        [/समय|टाइम|कब|खुला|वेळ|उघड|वक्त|وقت|اوقات|کب|samay|^vel$|^time|hour|^open|timing/, "timing"],
        [/पता|पत्ता|कहाँ|कहां|कुठे|लोकेशन|पहुँच|पोहोच|پتہ|کہاں|address|location|kaha|kuthe|map|direction|rasta|रास्ता/, "address"],
        [/फ़ीस|फीस|शुल्क|चार्ज|पैसे|खर्च|^फी$|فیس|خرچ|charge|^fees?$|kharcha|^cost|price/, "fee"],
        [/ऐप|अ‍ॅप|ॲप|एप|ایپ|^apps?$|application|care-connect|careconnect/, "app"],
        [/अपॉइंटमेंट|अपॉईंटमेंट|बुक|बुकिंग|نمبر لگا|اپائنٹمنٹ|appointment|book|booking/, "appointment"],
        [/इमरजेंसी|इमर्जन्सी|आपातकाल|आपत्कालीन|तातडी|ایمرجنسی|emergency|urgent|108|112/, "emergency"],
        [/फ़ोन|फोन|नंबर|संपर्क|मोबाइल|فون|نمبر|رابطہ|whatsapp|व्हॉट्स|व्हाट्स|call|contact|phone/, "contact"],
        [/कान|کان|kaan|ear/, "ear"], [/नाक|ناک|naak|nose/, "nose"], [/गला|गले|घसा|گلا|gala|throat/, "throat"],
        [/सुनाई|बहरा|बहिरे|ऐकू|سنائی|بہرا|hearing|deaf/, "hearing"], [/चक्कर|چکر|chakkar|vertigo|dizz/, "vertigo"],
        [/गर्भ|प्रेगनेंसी|प्रेग्नेंसी|गरोदर|حمل|pregnan/, "pregnancy"], [/डिलीवरी|प्रसूति|प्रसूती|बाळंत|ڈیلیوری|زچگی|delivery|maternity/, "maternity"],
        [/मासिक|पीरियड|पाळी|ماہواری|period|gyn|स्त्री/, "gynaecology"], [/त्वचा|स्किन|جلد|skin|derma|चमड़ी/, "skin"],
        [/हिजामा|حجامہ|cupping|hijama/, "hijama"], [/यूनानी|युनानी|یونانی|unani/, "unani"],
        [/जाँच|जांच|लैब|तपासणी|ٹیسٹ|لیب|lab|test|blood|खून|रक्त|خون/, "laboratory"],
        [/अनुसंधान|संशोधन|तहक़ीक़|تحقیق|research|r&d|product|software|सॉफ्टवेयर/, "research"],
        [/फोटो|फ़ोटो|गैलरी|गॅलरी|گیلری|تصویر|photo|gallery/, "gallery"],
        [/एंडोस्कोप|एन्डोस्कोप|دوربین|endoscop|scope/, "endoscopy"], [/ऑपरेशन|सर्जरी|आप्रेशन|آپریشن|operation|surgery/, "surgery"],
        [/दवा|दवाई|औषध|گولی|دوا|medicine|tablet|pharmacy|फार्मसी/, "pharmacy"], [/बच्चा|बच्चे|मुलं|बाळ|بچہ|child|baby|kid|paediatric|pediatric/, "child"]
    ];

    const lang = () => { try { return (window.CARE && window.CARE.i18n && window.CARE.i18n.get()) || "en"; } catch (e) { return "en"; } };
    const ui = (k, q) => String(((UI[lang()] || UI.en)[k]) || UI.en[k]).replace("{q}", q || "");
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[़‌‍]/g, "").trim();

    /* reverse dictionaries (shown text → English) and forward (English → hi / mr / ur) */
    let REV = null;
    const dict = () => window.CARE_I18N || {};
    const reverse = () => {
        if (REV) return REV;
        REV = {};
        const D = dict();
        Object.keys(D).forEach((l) => { const m = REV[l] = new Map(); Object.keys(D[l] || {}).forEach((en) => { const v = D[l][en]; if (typeof v === "string") m.set(norm(v), en); }); });
        return REV;
    };
    const toEnglish = (s) => { const l = lang(); if (l === "en" || !s) return s || ""; const m = reverse()[l]; return (m && m.get(norm(s))) || ""; };
    const allLangs = (s) => {
        s = String(s || "").replace(/\s+/g, " ").trim(); if (!s) return "";
        const en = toEnglish(s) || s, D = dict(), out = [s, en];
        ["hi", "mr", "ur"].forEach((l) => { const v = D[l] && D[l][en]; if (v) out.push(v); });
        return out.join(" | ");
    };
    const concepts = (txt) => { const t = norm(txt); const c = []; LEX.forEach(([re, w]) => { if (re.test(t)) c.push(w); }); return c; };

    const textOf = (el, sel) => { const n = sel ? el.querySelector(sel) : el; return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; };

    /* ---------- Build the index ---------- */

    const buildIndex = () => {

        REV = null;                       // the language may have changed
        const index = [];
        const add = (o) => {
            if (!o.title) return;
            const extra = (o.kw || []).join(" ");
            o.hay = norm([allLangs(o.title), allLangs(o.desc), o.more || "", extra].join(" | "));
            o.hayTitle = norm(allLangs(o.title) + " " + extra);
            o.tags = concepts(allLangs(o.title) + " " + extra);
            index.push(o);
        };

        document.querySelectorAll(".doctor-card").forEach((card) => {
            const spec = [...card.querySelectorAll(".specialties span, .doctor-tags span, li")].map((x) => x.textContent.trim()).slice(0, 12);
            add({ title: textOf(card, "h3"), cat: "doctor", desc: textOf(card, ".designation"), more: spec.map(allLangs).join(" | "), kw: ["doctor"], el: card });
        });

        document.querySelectorAll(".department-card").forEach((card) => {
            const svc = [...card.querySelectorAll(".dept-services li")].map((li) => li.textContent.trim());
            add({ title: textOf(card, "h3"), cat: "dept", desc: svc.slice(0, 6).join(", "), more: svc.map(allLangs).join(" | "), el: card });
        });

        document.querySelectorAll(".procedure-card").forEach((card) => {
            add({ title: textOf(card, "h3") || card.getAttribute("data-title"), cat: "proc",
                  desc: textOf(card, ".procedure-tag") || card.getAttribute("data-subtitle") || "",
                  more: allLangs(card.getAttribute("data-subtitle") || "") + " " + (card.getAttribute("data-category") || ""), el: card });
        });

        document.querySelectorAll(".onsite-card").forEach((card) => {
            add({ title: textOf(card, "h3"), cat: "service", desc: textOf(card, "p"), el: card });
        });

        document.querySelectorAll(".facility-grid > *, .facilities-grid > *").forEach((card) => {
            add({ title: textOf(card, "h3") || textOf(card, "h4"), cat: "facility", desc: textOf(card, "p"), el: card });
        });

        /* timings, address, contact (Visit Us) */
        const hours = document.querySelector(".findus-hours");
        if (hours) {
            const rows = [...hours.querySelectorAll("tr")].map((tr) => [...tr.children].map((td) => td.textContent.trim()).join(": "));
            add({ title: textOf(hours.closest(".findus-item") || hours, ".findus-label") || "Hours", cat: "info", desc: rows.join(" · "), kw: ["timing", "hours", "opd", "sunday"], el: hours.closest(".findus-item") || hours });
        }
        document.querySelectorAll(".findus-item").forEach((item) => {
            if (item.querySelector(".findus-hours")) return;
            const label = textOf(item, ".findus-label"), body = textOf(item, "p");
            const kw = item.querySelector(".fa-location-dot") ? ["address", "location", "map", "chikhli"] : item.querySelector(".fa-phone") ? ["contact", "phone", "whatsapp", "call"] : ["contact", "email"];
            add({ title: label, cat: "info", desc: body, kw, el: item });
        });

        /* fees: no price list on the site → Care Saathi answers (and points to the reception) */
        const feeTitle = { en: "Consultation fees", hi: "कंसल्टेशन फ़ीस", mr: "सल्ला शुल्क", ur: "مشورہ فیس" };
        const feeDesc = { en: "Ask Care Saathi — fees depend on the visit; the reception confirms", hi: "केयर साथी से पूछें — फ़ीस विज़िट पर निर्भर है; रिसेप्शन पक्का बताएगा", mr: "केअर साथीला विचारा — शुल्क भेटीवर अवलंबून; रिसेप्शन नक्की सांगेल", ur: "کیئر ساتھی سے پوچھیں — فیس ملاقات پر منحصر ہے؛ ریسیپشن تصدیق کرے گا" };
        add({ title: feeTitle[lang()] || feeTitle.en, cat: "info", desc: feeDesc[lang()] || feeDesc.en, more: Object.values(feeTitle).join(" | "), kw: ["fee", "fees", "charges", "cost", "price"], ask: { en: "What are the consultation fees?", hi: "कंसल्टेशन फ़ीस कितनी है?", mr: "सल्ला शुल्क किती आहे?", ur: "مشورہ فیس کتنی ہے؟" } });

        /* emergency */
        const em = document.querySelector(".btn-emergency");
        if (em) add({ title: em.textContent.trim(), cat: "emergency", desc: "+91 93701 11449 · 24/7", kw: ["emergency", "urgent", "call", "ambulance"], href: em.getAttribute("href") });

        /* patient app */
        const pa = document.getElementById("patient-app");
        if (pa) add({ title: textOf(pa, "h2") || "Care-Connect", cat: "app", desc: textOf(pa, "p"), kw: ["app", "care-connect", "android", "iphone", "download", "prescription", "report", "token", "reminder"], el: pa });
        add({ title: "Care-Connect", cat: "app", desc: ({ en: "How to install & use", hi: "इंस्टॉल और इस्तेमाल कैसे करें", mr: "इन्स्टॉल आणि वापर कसा करावा", ur: "انسٹال اور استعمال کیسے کریں" })[lang()] || "How to install & use", kw: ["app", "install", "download", "android", "iphone", "apk"], href: "app.html" });

        /* R&D: the products page, and each product when its data is on the page */
        const rnd = document.querySelector('.nav a[href="products.html"]');
        add({ title: rnd ? rnd.textContent.trim() : "R&D", cat: "rnd", desc: "CARE software & devices", kw: ["research", "products", "software", "development"], href: "products.html" });
        const tr = (x) => { try { return lang() === "en" ? x : (window.CARE.i18n.t(String(x)) || x); } catch (e) { return x; } };
        const P = window.CARE_PRODUCTS || {};
        Object.keys(P).forEach((k) => {
            const p = P[k];
            if (p && p.name && p.id) add({ title: tr(p.name), cat: "rnd", desc: tr(p.tagline || ""), more: allLangs(p.summary || ""), kw: ["research", "product"], href: "product.html?id=" + encodeURIComponent(p.id) });
        });

        /* main sections */
        ["about", "gallery", "appointment", "contact", "findus", "facilities"].forEach((id) => {
            const el = document.getElementById(id); if (!el) return;
            const h = textOf(el, ".section-tag") || textOf(el, "h2");
            add({ title: h, cat: "page", desc: textOf(el, "h2") !== h ? textOf(el, "h2") : "", kw: id === "appointment" ? ["appointment", "book"] : id === "findus" ? ["address", "location", "timing"] : [id], el });
        });

        return index;
    };

    let searchIndex = [];
    let activeResultIndex = -1;
    let currentMatches = [];

    /* ---------- Rendering ---------- */

    const saathiAvailable = () => !!(window.CARE && window.CARE.assistant && window.CARE.assistant.ask);

    const saathiRow = (q, strong) => {
        if (!saathiAvailable()) return null;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "search-result-item search-ask" + (strong ? " is-strong" : "");
        b.setAttribute("data-no-translate", "");
        b.innerHTML = `
            <span class="search-result-icon"><i class="fa-solid ${ICONS.saathi}"></i></span>
            <span class="search-result-text"><h4>${esc(q ? ui("askQ", q) : ui("ask"))}</h4><p>${esc(ui("askSub"))}</p></span>
            <span class="search-result-tag">${esc(ui("saathi"))}</span>`;
        b.addEventListener("click", () => { closeSearch(); try { q ? window.CARE.assistant.ask(q) : window.CARE.assistant.open(); } catch (e) { /* */ } });
        return b;
    };

    const renderHint = () => {
        resultsBox.innerHTML = `
            <div class="search-hint" data-no-translate>
                <i class="fa-solid fa-magnifying-glass"></i>
                ${esc(ui("hint"))}
            </div>`;
        const s = saathiRow("", false); if (s) resultsBox.appendChild(s);
    };

    const renderEmpty = (query) => {
        resultsBox.innerHTML = `
            <div class="search-empty" data-no-translate>
                <i class="fa-solid fa-circle-question"></i>
                ${esc(ui("empty", query))}
            </div>`;
        const s = saathiRow(query, true); if (s) resultsBox.appendChild(s);
    };

    const renderResults = (matches, query) => {

        resultsBox.innerHTML = "";

        matches.forEach((match, i) => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "search-result-item";
            button.dataset.index = String(i);
            button.setAttribute("data-no-translate", "");

            button.innerHTML = `
                <span class="search-result-icon">
                    <i class="fa-solid ${ICONS[match.cat] || "fa-circle"}"></i>
                </span>
                <span class="search-result-text">
                    <h4>${esc(match.title)}</h4>
                    <p>${esc(match.desc)}</p>
                </span>
                <span class="search-result-tag">${esc(ui(match.cat))}</span>`;

            button.addEventListener("click", () => goToResult(match));
            button.addEventListener("mouseenter", () => setActive(i));

            resultsBox.appendChild(button);
        });

        const s = saathiRow(query, false); if (s) resultsBox.appendChild(s);
    };

    const setActive = (i) => {
        activeResultIndex = i;
        [...resultsBox.querySelectorAll(".search-result-item")].forEach((child, idx) => {
            child.classList.toggle("is-active", idx === i);
        });
    };

    /* ---------- Search behaviour ---------- */

    const score = (item, tokens) => {
        let total = 0;
        for (const t of tokens) {
            const c = concepts(t);
            let s = 0;
            const re = /^[a-z0-9]{1,3}$/.test(t) ? new RegExp("(^|[^a-z0-9])" + t) : null;
            const has = (h) => re ? re.test(h) : h.includes(t);
            if (has(item.hayTitle)) s = 3;
            else if (has(item.hay)) s = 1.5;
            else if (c.length && c.some((w) => item.tags.includes(w) || new RegExp("(^|[^a-z])" + w).test(item.hay))) s = 1;
            if (!s) return 0;
            total += s;
        }
        return total;
    };

    const runSearch = (query) => {

        const q = norm(query);
        activeResultIndex = -1;

        if (!q) { renderHint(); currentMatches = []; return; }

        const tokens = q.split(/[\s,?!।؟]+/).filter((t) => t.length > 1 || /[ऀ-ॿ؀-ۿ]/.test(t));
        if (!tokens.length) { renderHint(); currentMatches = []; return; }

        let scored = searchIndex.map((it) => ({ it, s: score(it, tokens) })).filter((x) => x.s > 0);

        /* nothing has every word → show what matches the most important word(s) */
        if (!scored.length && tokens.length > 1) {
            scored = searchIndex.map((it) => ({ it, s: tokens.reduce((a, t) => a + score(it, [t]), 0) })).filter((x) => x.s >= 1.5);
        }

        currentMatches = scored.sort((a, b) => b.s - a.s).slice(0, 12).map((x) => x.it);

        if (!currentMatches.length) { renderEmpty(query.trim()); return; }

        renderResults(currentMatches, query.trim());
    };

    const goToResult = (match) => {

        closeSearch();

        if (match.ask && saathiAvailable()) { try { window.CARE.assistant.ask(match.ask[lang()] || match.ask.en); } catch (e) { /* */ } return; }
        if (match.href) { if (/^tel:/.test(match.href)) window.location.href = match.href; else window.location.assign(match.href); return; }
        if (!match.el) return;

        /* a closed "more treatments" list (A10) is opened so the card is visible */
        const det = match.el.closest && match.el.closest("details");
        if (det) det.open = true;

        match.el.scrollIntoView({ behavior: "smooth", block: "center" });

        match.el.classList.add("search-highlight");
        setTimeout(() => match.el.classList.remove("search-highlight"), 1700);
    };

    /* ---------- Open / close ---------- */

    const openSearch = (e) => {

        if (e) e.preventDefault();

        searchIndex = buildIndex();
        /* the R&D products are searchable too: their data is fetched the first time the box opens */
        if (!window.CARE_PRODUCTS && !document.getElementById("care-products-data")) {
            const sc = document.createElement("script");
            sc.id = "care-products-data"; sc.src = "assets/data/products.js"; sc.async = true;
            sc.onload = () => { searchIndex = buildIndex(); if (input && input.value.trim()) runSearch(input.value); };
            document.head.appendChild(sc);
        }
        if (input) input.setAttribute("placeholder", ui("place"));
        renderHint();

        overlay.classList.add("active");
        document.body.style.overflow = "hidden";

        setTimeout(() => input?.focus(), 50);
    };

    const closeSearch = () => {

        overlay.classList.remove("active");
        document.body.style.overflow = "";

        if (input) input.value = "";
    };

    openTrigger.addEventListener("click", openSearch);

    if (closeBtn) closeBtn.addEventListener("click", closeSearch);

    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeSearch();
    });

    if (input) {

        input.addEventListener("input", (e) => runSearch(e.target.value));

        input.addEventListener("keydown", (e) => {

            if (e.key === "Enter") {

                e.preventDefault();

                const target = activeResultIndex >= 0
                    ? currentMatches[activeResultIndex]
                    : currentMatches[0];

                if (target) goToResult(target);
                else if (input.value.trim() && saathiAvailable()) { const q = input.value.trim(); closeSearch(); window.CARE.assistant.ask(q); }
            }

            if (e.key === "ArrowDown" && currentMatches.length) {
                e.preventDefault();
                setActive(Math.min(activeResultIndex + 1, currentMatches.length - 1));
            }

            if (e.key === "ArrowUp" && currentMatches.length) {
                e.preventDefault();
                setActive(Math.max(activeResultIndex - 1, 0));
            }
        });
    }

    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape" && overlay.classList.contains("active")) {
            closeSearch();
        }

        // Quick-open shortcut: "/"
        if (e.key === "/" && !overlay.classList.contains("active") &&
            document.activeElement.tagName !== "INPUT" &&
            document.activeElement.tagName !== "TEXTAREA" &&
            !document.activeElement.isContentEditable) {
            openSearch(e);
        }
    });

});
