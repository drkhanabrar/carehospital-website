"use strict";

/* ==========================================================
   LONG LISTS  (2026-12, item A10)
   Department cards with a long treatment list show the first
   five; "Show all treatments (N)" opens the rest. Keeps the
   cards an even height and the page shorter on phones.
   The button text is translated like the rest of the page.
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const SHOW = 5;
    const T = (s) => { try { return window.CARE.i18n.t(s) || s; } catch (e) { return s; } };

    document.querySelectorAll("ul.dept-services").forEach((ul, k) => {

        const items = ul.querySelectorAll("li");
        if (items.length <= SHOW + 1) return;

        if (!ul.id) ul.id = "dept-services-" + (k + 1);
        ul.classList.add("is-collapsed");

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dept-more";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", ul.id);
        btn.setAttribute("data-no-translate", "");

        const paint = () => {
            const open = !ul.classList.contains("is-collapsed");
            btn.textContent = open ? "− " + T("Show fewer") : "+ " + T("Show all treatments") + " (" + items.length + ")";
            btn.setAttribute("aria-expanded", String(open));
        };

        btn.addEventListener("click", () => { ul.classList.toggle("is-collapsed"); paint(); });
        document.addEventListener("care:languagechange", paint);

        ul.insertAdjacentElement("afterend", btn);
        paint();
    });
});
