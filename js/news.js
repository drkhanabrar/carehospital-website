/* 📰 CARE — News & Updates (news.html)
   The posts are written in CARE Workstation (📣 Posts → 🌐 Website news). Two sources, both free:
     1. assets/data/news.js — put on the website by CARE (🌐 Publish), so the page works while the hospital PC is off;
     2. live from the hospital's CARE server (<server>/api/pt/news) — a new post shows at once.
   Shared by CARE (no patient data: CARE checks every post before it is published). */
(function () {
    "use strict";
    var box = document.getElementById("nw-list");
    if (!box) return;
    var SERVER = String(window.CARE_ASSISTANT_SERVER || "").replace(/\/+$/, "");
    var FB = "https://www.facebook.com/carehospital.in";
    var PAGE = 20, shown = PAGE, items = [], live = false;

    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    // links in the text become links (only https / http; everything else stays text)
    function linkify(t) { return esc(t).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]"'])/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener nofollow">' + u + "</a>"; }); }
    function lang() { return document.documentElement.getAttribute("lang") || "en"; }
    function day(ms) {
        var loc = { hi: "hi-IN", mr: "mr-IN", ur: "ur-IN" }[lang()] || "en-IN";
        try { return new Date(ms).toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return new Date(ms).toDateString(); }
    }
    function picUrl(rel, fromLive) {
        if (!/^images\/news\/care-news-[a-z0-9-]+\.jpg$/.test(rel)) return "";
        return fromLive && SERVER ? SERVER + "/api/pt/news.img?f=" + encodeURIComponent(rel) : rel;
    }
    function card(x) {
        var pics = (x.pics || []).map(function (r) { return picUrl(r, x._live); }).filter(Boolean).slice(0, 6);
        var n = pics.length, long = String(x.text || "").length > 520 || String(x.text || "").split("\n").length > 8;
        var url = location.origin + location.pathname + "#" + encodeURIComponent(x.id);
        return '<article class="nw-card" id="' + esc(x.id) + '">' +
            (n ? '<div class="nw-pics n' + n + '">' + pics.map(function (p, i) { return '<button type="button" data-pic="' + i + '" aria-label="Open the picture"><img src="' + esc(p) + '" alt="" loading="lazy" decoding="async"></button>'; }).join("") + "</div>" : "") +
            '<div class="nw-body">' +
                '<div class="nw-meta"><span><i class="fa-regular fa-calendar" aria-hidden="true"></i> <span data-no-translate translate="no">' + esc(day(x.at)) + "</span></span>" + (x.pinned ? '<span class="nw-pin"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> <span>Important</span></span>' : "") + "</div>" +
                '<h2 dir="auto" data-no-translate translate="no">' + esc(x.title) + "</h2>" +
                (x.text ? '<div class="nw-text' + (long ? " nw-clamp" : "") + '" dir="auto" data-no-translate translate="no">' + linkify(x.text) + "</div>" : "") +
                '<div class="nw-act">' +
                    (long ? '<button type="button" class="nw-btn" data-more><span>Read more</span></button>' : "") +
                    (x.link ? '<a class="nw-btn" href="' + esc(x.link) + '" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i><span>Open the link</span></a>' : "") +
                    '<a class="nw-btn nw-wa" href="https://wa.me/?text=' + encodeURIComponent(x.title + "\n" + url) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>Share</span></a>' +
                "</div>" +
            "</div></article>";
    }
    function paint() {
        if (!items.length) {
            box.innerHTML = '<div class="nw-empty"><p><span>No news yet.</span> <span>Follow us on Facebook for updates.</span></p><p><a href="' + FB + '" target="_blank" rel="noopener"><i class="fa-brands fa-facebook" aria-hidden="true"></i> <span>CARE on Facebook</span></a></p></div>';
            return;
        }
        box.innerHTML = items.slice(0, shown).map(card).join("") + (items.length > shown ? '<div class="nw-more"><button type="button" class="nw-btn" data-older><span>Show older news</span></button></div>' : "");
        var h = decodeURIComponent(location.hash.slice(1));
        if (h) { var el = document.getElementById(h); if (el) { el.classList.add("nw-hl"); if (!paint.jumped) { paint.jumped = true; setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120); } } }
    }
    box.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        var more = t.closest("[data-more]"), older = t.closest("[data-older]"), pic = t.closest("[data-pic]");
        if (more) { var tx = more.closest(".nw-card").querySelector(".nw-text"); var open = tx.classList.toggle("nw-clamp"); more.querySelector("span").textContent = open ? "Read more" : "Show less"; }
        else if (older) { shown += PAGE; paint(); }
        else if (pic) { var imgs = [].map.call(pic.closest(".nw-pics").querySelectorAll("img"), function (i) { return i.src; }); viewer(imgs, +pic.getAttribute("data-pic")); }
    });
    // a simple picture viewer (← → keys, Esc closes)
    function viewer(list, i) {
        var lb = document.createElement("div"); lb.className = "nw-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
        lb.innerHTML = '<img alt=""><button type="button" class="nw-x" aria-label="Close">✕</button>' + (list.length > 1 ? '<button type="button" class="nw-p" aria-label="Previous">‹</button><button type="button" class="nw-n" aria-label="Next">›</button>' : "");
        var im = lb.querySelector("img"); function show() { im.src = list[i]; }
        function close() { document.removeEventListener("keydown", key); lb.remove(); }
        function go(d) { i = (i + d + list.length) % list.length; show(); }
        function key(e) { if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1); }
        lb.addEventListener("click", function (e) { if (e.target === lb || e.target.closest(".nw-x")) close(); else if (e.target.closest(".nw-p")) go(-1); else if (e.target.closest(".nw-n")) go(1); });
        document.addEventListener("keydown", key); document.body.appendChild(lb); show(); lb.querySelector(".nw-x").focus();
    }
    function sortAll(a) { return a.sort(function (x, y) { return (y.pinned ? 1 : 0) - (x.pinned ? 1 : 0) || (y.at || 0) - (x.at || 0); }); }
    // 1. what CARE put on the website
    var stat = (window.CARE_NEWS && Array.isArray(window.CARE_NEWS.items)) ? window.CARE_NEWS.items : null;
    if (stat) { items = sortAll(stat.slice()); paint(); }
    // 2. live from the CARE server (newer; the list there is the hospital's own — removed posts go away)
    if (SERVER && window.fetch) {
        var done = false, timer = setTimeout(function () { done = true; if (!stat) paint(); }, 7000);
        fetch(SERVER + "/api/pt/news", { cache: "no-store", credentials: "omit" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            if (done && !j) return; clearTimeout(timer); done = true;
            if (j && j.ok && Array.isArray(j.items)) { live = true; items = sortAll(j.items.map(function (x) { x._live = true; return x; })); }
            paint();
        }).catch(function () { clearTimeout(timer); if (!done) { done = true; paint(); } });
    } else if (!stat) paint();
    document.addEventListener("care:languagechange", function () { if (items.length) paint(); });
})();
