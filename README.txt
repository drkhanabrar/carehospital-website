CARE website — files changed for CARE 3.31.0 (11 Dec 2026)
Copy everything in this zip over the same folders of the website (keep the folder names),
or let CARE do it: Settings → 🌐 Website → Publish (CARE puts the js files and the app there by itself;
css/i18n.css must be copied by hand).

What changed:
 - Urdu: the round Call / WhatsApp buttons show their icons in the middle again (css/i18n.css).
 - Icons follow the style chosen in CARE (Colour line / Fluent colour / Emoji) — js/care-icons.js + js/care-icons-color.js.
 - Help Desk voice: speaks like a person (Doctor not "Dr.", E N T, rupees, times), with feeling, at the speed set in CARE;
   the natural AI voice on iPhones too (js/care-assistant.js, js/urdu-dev.js).
 - downloads/: Care-Connect 3.31.0 (Android + iPhone).
