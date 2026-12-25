/* ==========================================================================
   ⭐ Patient reviews — only real ones (assets/data/reviews.js)
   ========================================================================== */
(function () {
    "use strict";
    var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var ini = function (n) { return String(n || "").replace(/[^A-Za-zऀ-ॿ؀-ۿ ]/g, " ").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase(); };
    // 3.27.0: dates as dd/mm/yyyy (or the month), and "2 months ago" kept as written (Google shows no date)
    var month = function (d) { if (!/^\d{4}-\d{2}/.test(d || "")) return d || ""; var p = d.split("-"); return p.length >= 3 ? p[2].slice(0, 2) + "/" + p[1] + "/" + p[0] : p[1] + "/" + p[0]; };
    var OWN = { hi: { "on Google": "Google पर", "reviews": "समीक्षाएँ", "See all": "सभी देखें" }, mr: { "on Google": "Google वर", "reviews": "पुनरावलोकने", "See all": "सर्व पहा" }, ur: { "on Google": "Google پر", "reviews": "ریویوز", "See all": "سب دیکھیں" } };
    var T = function (s) { var I = window.CARE && window.CARE.i18n, l = I && I.get ? I.get() : "en", t = I && I.t ? I.t(s) : s; return t !== s ? t : ((OWN[l] || {})[s] || s); };
    // the few styles this file needs (so the site's own CSS files need no change)
    (function () { if (document.getElementById("care-reviews-css")) return; var st = document.createElement("style"); st.id = "care-reviews-css";
        st.textContent = "[data-reviews].reviews-few{display:flex!important;flex-wrap:wrap;justify-content:center;gap:24px}[data-reviews].reviews-few>.testimonial-card{flex:0 1 420px}" +
            "[data-reviews].reviews-empty{display:flex!important;justify-content:center}[data-reviews].reviews-empty>.testimonial-card{max-width:560px;text-align:center}" +
            ".reviews-rating{grid-column:1/-1;flex-basis:100%;text-align:center;font-size:1.15rem;margin:0 0 14px}.reviews-rating .rr-stars{color:#f5b301}.reviews-rating a{font-weight:600}";
        document.head.appendChild(st); })();
    function run() {
        var R = window.CARE_REVIEWS || { items: [] }, list = (R.items || []).filter(function (r) { return r && r.text && r.name; });
        var boxes = document.querySelectorAll("[data-reviews]");
        for (var i = 0; i < boxes.length; i++) {
            var box = boxes[i], only = box.getAttribute("data-reviews"), L = only ? list.filter(function (r) { return r.doctor === only; }) : list;
            var google = R.googleUrl || "", write = R.writeUrl || google;
            if (!L.length) {
                box.classList.add("reviews-empty");
                box.innerHTML = '<div class="testimonial-card reviews-cta">' +
                    '<div class="stars" aria-hidden="true">★★★★★</div>' +
                    '<p>We show only real reviews from our patients. Read what patients say about CARE on Google, or share your own experience.</p>' +
                    '<div class="reviews-btns">' +
                    (google ? '<a class="btn-review" href="' + esc(google) + '" target="_blank" rel="noopener">⭐ Read our reviews on Google</a>' : "") +
                    (write ? '<a class="btn-review alt" href="' + esc(write) + '" target="_blank" rel="noopener">✍ Write a review</a>' : "") +
                    "</div></div>";
                continue;
            }
            // ⭐ 3.27.0 (item 137): the Google rating line above the cards; 1–2 cards are centred (no empty half-row)
            var rt = R.rating && +R.rating.rating ? R.rating : null;
            box.classList.toggle("reviews-few", L.length < 3);
            box.innerHTML = (rt ? '<div class="reviews-rating"><span class="rr-stars" aria-hidden="true">★</span> <b>' + esc(rt.rating) + '</b> ' + esc(T("on Google")) + (rt.count ? ' · ' + esc(rt.count) + ' ' + esc(T("reviews")) : '') + (google ? ' · <a href="' + esc(google) + '" target="_blank" rel="noopener">' + esc(T("See all")) + '</a>' : '') + '</div>' : '') + L.slice(0, 9).map(function (r) {
                var n = Math.max(1, Math.min(5, +r.rating || 5));
                return '<div class="testimonial-card">' +
                    '<div class="quote-icon">❝</div>' +
                    '<div class="stars" aria-label="' + n + ' / 5">' + "★★★★★".slice(0, n) + '<span style="opacity:.25">' + "★★★★★".slice(n) + "</span></div>" +
                    '<p dir="auto">' + esc(r.text) + "</p>" +
                    '<div class="patient"><div class="patient-avatar">' + esc(ini(r.name)) + "</div>" +
                    '<div class="patient-info"><h4>' + esc(r.name) + "</h4>" +
                    '<span class="verified">' + (r.source === "Google" ? "Google review" : "✓ Care-Connect patient") + "</span>" +
                    '<div class="patient-meta">' + (r.dept ? '<span class="department-tag">' + esc(r.dept) + "</span>" : "") + (r.date ? "<span>" + esc(month(r.date)) + "</span>" : "") + "</div>" +
                    "</div></div></div>";
            }).join("") + (google ? '<p class="reviews-more"><a href="' + esc(google) + '" target="_blank" rel="noopener">⭐ More reviews on Google</a></p>' : "");
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
