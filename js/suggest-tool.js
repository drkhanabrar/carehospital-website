/* 💡 CARE — Suggest a tool (suggest-tool.html)
   The idea goes to the hospital's CARE server (<server>/api/pt/tool.idea → CARE: Chat → Hospital management + a note
   for the Admin). If the server does not answer, the same text can be sent by email or WhatsApp in one tap. */
(function () {
    "use strict";
    var form = document.getElementById("sgForm");
    if (!form) return;
    var SERVER = String(window.CARE_ASSISTANT_SERVER || "").replace(/\/+$/, "");
    var EMAIL = "dr.khanabrar@gmail.com", WA = "919370111449";
    var msg = document.getElementById("sgMsg"), btn = document.getElementById("sgSend");
    var REQ = ["name", "role", "email", "tool", "why", "desc"];

    function val(n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; }
    function data() {
        return {
            name: val("name"), age: val("age"), role: val("role"), email: val("email"), mobile: val("mobile"), org: val("org"), city: val("city"),
            tool: val("tool"), why: val("why"), scope: val("scope"), when: val("when"), desc: val("desc"), must: val("must"), now: val("now"),
            areas: [].map.call(document.querySelectorAll("#sgAreas input:checked"), function (c) { return c.value; }),
            tryEarly: !!form.elements.tryEarly.checked, website: val("website"), lang: document.documentElement.getAttribute("lang") || "en"
        };
    }
    function asText(d) {
        return ["💡 Tool idea for CARE R&D", "Tool: " + d.tool, "Name: " + d.name + (d.age ? ", " + d.age + " y" : ""), "Role: " + d.role,
            "Email: " + d.email + (d.mobile ? " · Mobile: " + d.mobile : ""), (d.org || d.city) ? "Place: " + [d.org, d.city].filter(Boolean).join(", ") : "",
            "", "Why needed: " + d.why, "Who will use it: " + (d.scope || "—") + (d.areas.length ? " · " + d.areas.join(", ") : "") + (d.when ? " · " + d.when : ""),
            "", "Description: " + d.desc, d.must ? "Must have: " + d.must : "", d.now ? "Uses today: " + d.now : "", d.tryEarly ? "Would try an early version: yes" : ""].filter(function (x, i, a) { return x !== "" || (a[i - 1] !== ""); }).join("\n");
    }
    function check(d) {
        var bad = [];
        REQ.forEach(function (n) { var v = d[n]; var ok = v && v.length >= (n === "why" ? 10 : n === "desc" ? 20 : n === "tool" ? 3 : 2); if (n === "email") ok = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v); mark(n, !ok); if (!ok) bad.push(n); });
        var np = form.elements.noPatient; var npOk = !!np.checked; np.closest("label").style.color = npOk ? "" : "#D62828"; if (!npOk) bad.push("noPatient");
        return bad;
    }
    function mark(n, bad) { var el = form.elements[n]; if (el) el.closest(".sg-f").classList.toggle("sg-bad", !!bad); }
    REQ.forEach(function (n) { var el = form.elements[n]; if (el) el.addEventListener("input", function () { mark(n, false); }); });
    function alt(d) {   // send the same text another way (no CARE server needed)
        var t = asText(d), subj = "Tool idea: " + d.tool;
        return '<div class="sg-send"><a class="sg-btn sg-btn-alt" href="mailto:' + EMAIL + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(t.slice(0, 1800)) + '"><i class="fa-solid fa-envelope" aria-hidden="true"></i><span>Send by email</span></a>' +
            '<a class="sg-btn sg-btn-wa" href="https://wa.me/' + WA + "?text=" + encodeURIComponent(t.slice(0, 1800)) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><span>Send on WhatsApp</span></a></div>';
    }
    function done(ref) {
        form.innerHTML = '<div class="sg-card sg-done"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><h2><span>Thank you — your idea has reached us.</span></h2>' +
            '<p><span>We read every idea and reply by email.</span>' + (ref ? ' <span>Reference:</span> <b translate="no" data-no-translate>' + ref + "</b>" : "") + '</p>' +
            '<div class="sg-send" style="justify-content:center;margin-top:16px"><a class="sg-btn sg-btn-alt" href="products.html"><span>Back to R&amp;D</span></a><a class="sg-btn sg-btn-alt" href="suggest-tool.html"><span>Suggest another tool</span></a></div></div>';
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    form.addEventListener("submit", function (e) {
        e.preventDefault();
        var d = data(), bad = check(d);
        if (bad.length) {
            msg.innerHTML = '<div class="sg-msg err"><span>Please fill in the fields marked *</span></div>';
            var first = bad[0] === "noPatient" ? form.elements.noPatient : form.elements[bad[0]]; if (first && first.focus) first.focus();
            return;
        }
        if (d.website) { done(""); return; }   // a robot filled the hidden field
        if (!SERVER || !window.fetch) { msg.innerHTML = '<div class="sg-msg err"><span>Please send your idea by email or WhatsApp:</span>' + alt(d) + "</div>"; return; }
        btn.disabled = true; msg.innerHTML = '<div class="sg-msg"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Sending…</span></div>';
        var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
        fetch(SERVER + "/api/pt/tool.idea", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), credentials: "omit", signal: ctl ? ctl.signal : undefined })
            .then(function (r) { return r.json(); })
            .then(function (j) {
                clearTimeout(t); btn.disabled = false;
                if (j && j.ok) return done(j.ref || "");
                msg.innerHTML = '<div class="sg-msg err"><span>' + ((j && j.error) ? String(j.error).replace(/[<>]/g, "") : "It could not be sent now.") + '</span> <span>You can send the same by email or WhatsApp:</span>' + alt(d) + "</div>";
            })
            .catch(function () {
                clearTimeout(t); btn.disabled = false;
                msg.innerHTML = '<div class="sg-msg err"><span>The hospital\'s server did not answer just now.</span> <span>You can send the same by email or WhatsApp:</span>' + alt(d) + "</div>";
            });
    });
})();
