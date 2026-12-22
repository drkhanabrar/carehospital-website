/* Urdu (Arabic script) → Devanagari, letter by letter — so a HINDI voice can say an Urdu answer when the phone / PC has no Urdu
   voice (spoken Urdu and Hindi are nearly the same; an Urdu voice cannot be assumed). Rough (Urdu writes few short vowels), but
   far better than silence. The same ES5 code is inside the website's care-assistant.js. Used only when no Urdu voice and no
   translation are available. */
function urduWord(s) {
  var C = { 'ب': 'ब', 'پ': 'प', 'ت': 'त', 'ٹ': 'ट', 'ث': 'स', 'ج': 'ज', 'چ': 'च', 'ح': 'ह', 'خ': 'ख़', 'د': 'द', 'ڈ': 'ड', 'ذ': 'ज़', 'ر': 'र', 'ڑ': 'ड़', 'ز': 'ज़', 'ژ': 'ज़', 'س': 'स', 'ش': 'श', 'ص': 'स', 'ض': 'ज़', 'ط': 'त', 'ظ': 'ज़', 'غ': 'ग़', 'ف': 'फ़', 'ق': 'क़', 'ک': 'क', 'ك': 'क', 'گ': 'ग', 'ل': 'ल', 'م': 'म', 'ن': 'न', 'ه': 'ह', 'ہ': 'ह', 'ة': 'त' };
  var ASP = { 'ب': 'भ', 'پ': 'फ', 'ت': 'थ', 'ٹ': 'ठ', 'ج': 'झ', 'چ': 'छ', 'د': 'ध', 'ڈ': 'ढ', 'ک': 'ख', 'ك': 'ख', 'گ': 'घ', 'ڑ': 'ढ़', 'ر': 'र्ह', 'ل': 'ल्ह', 'م': 'म्ह', 'ن': 'न्ह' };
  var DIG = '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩';
  s = String(s || '').replace(/[ًٌٍّْٰ]/g, '');
  var out = '', prevCons = false, i, ch, nx, wordStart = true;
  for (i = 0; i < s.length; i++) {
    ch = s.charAt(i); nx = s.charAt(i + 1);
    var di = DIG.indexOf(ch); if (di >= 0) { out += String(di % 10); prevCons = false; wordStart = false; continue; }
    if (/[\s.,!?؟،۔"'()\-:;]/.test(ch) || /[A-Za-z0-9]/.test(ch)) { out += ch === '۔' ? '।' : ch === '،' ? ',' : ch === '؟' ? '?' : ch; prevCons = false; wordStart = !/[A-Za-z0-9]/.test(ch); continue; }
    if (ch === 'َ') continue;                                   // zabar: the inherent "a"
    if (ch === 'ِ') { if (prevCons) out += 'ि'; continue; }    // zer
    if (ch === 'ُ') { if (prevCons) out += 'ु'; continue; }    // pesh
    if (ch === 'ھ') { if (!prevCons) out += 'ह'; continue; }        // handled with the letter before
    if (C[ch] && nx === 'ھ') { out += ASP[ch] || C[ch]; prevCons = true; wordStart = false; i++; continue; }
    if (ch === 'آ') { out += prevCons ? 'ा' : 'आ'; prevCons = false; wordStart = false; continue; }
    if (ch === 'ا' || ch === 'أ' || ch === 'إ') {
      if (wordStart) { if (nx === 'ی' || nx === 'ي') { out += 'ई'; i++; } else if (nx === 'و') { out += 'ओ'; i++; } else out += 'अ'; }
      else out += prevCons ? 'ा' : 'आ';
      prevCons = false; wordStart = false; continue;
    }
    if (ch === 'ع') { if (wordStart) out += 'अ'; prevCons = false; wordStart = false; continue; }
    if (ch === 'و') { if (wordStart || !prevCons) out += wordStart ? 'व' : 'ओ'; else out += 'ो'; prevCons = false; wordStart = false; continue; }
    if (ch === 'ی' || ch === 'ي' || ch === 'ى') { var end = !nx || /[\s.,!?؟،۔]/.test(nx); if (wordStart) out += 'य'; else if (prevCons) out += end ? 'ी' : 'ी'; else out += end ? 'ई' : 'य'; prevCons = false; wordStart = false; continue; }
    if (ch === 'ے' || ch === 'ۓ') { out += prevCons ? 'े' : 'ए'; prevCons = false; wordStart = false; continue; }
    if (ch === 'ئ' || ch === 'ء') { if (nx === 'ی' || nx === 'ي') { out += 'ई'; i++; } else if (nx === 'ے') { out += 'ए'; i++; } else if (nx === 'و') { out += 'ओ'; i++; } prevCons = false; wordStart = false; continue; }
    if (ch === 'ں') { out += 'ं'; prevCons = false; wordStart = false; continue; }
    if ((ch === 'ہ' || ch === 'ه' || ch === 'ۃ') && prevCons && (!nx || /[\s.,!?؟،۔]/.test(nx))) { out += 'ा'; prevCons = false; continue; }   // final h after a consonant ≈ "a"
    if (C[ch]) { out += C[ch]; prevCons = true; wordStart = false; continue; }
    out += ch; prevCons = false; wordStart = false;
  }
  return out;
}
var UR_WORDS = { 'ہے': 'है', 'ہیں': 'हैं', 'میں': 'में', 'کیا': 'क्या', 'گیا': 'गया', 'گئی': 'गई', 'تھا': 'था', 'تھی': 'थी', 'تھے': 'थे', 'ہوں': 'हूँ', 'یہ': 'यह', 'وہ': 'वह', 'اور': 'और', 'نہیں': 'नहीं', 'نہ': 'न', 'بھی': 'भी', 'لیے': 'लिए', 'لئے': 'लिए', 'کے': 'के', 'کی': 'की', 'کا': 'का', 'کو': 'को', 'سے': 'से', 'پر': 'पर', 'تک': 'तक', 'ہم': 'हम', 'آپ': 'आप', 'ہمارے': 'हमारे', 'ہمارا': 'हमारा', 'آپکا': 'आपका', 'اپنا': 'अपना', 'اپنے': 'अपने', 'اپنی': 'अपनी', 'ڈاکٹر': 'डॉक्टर', 'اسپتال': 'अस्पताल', 'ہسپتال': 'अस्पताल', 'کلینک': 'क्लिनिक', 'مریض': 'मरीज़', 'دوا': 'दवा', 'دوائی': 'दवाई', 'علاج': 'इलाज', 'بخار': 'बुख़ार', 'بچہ': 'बच्चा', 'بچے': 'बच्चे', 'بچوں': 'बच्चों', 'صبح': 'सुबह', 'شام': 'शाम', 'رات': 'रात', 'مجھ': 'मुझ', 'مجھے': 'मुझे', 'تم': 'तुम', 'تمہیں': 'तुम्हें', 'اردو': 'उर्दू', 'ہندی': 'हिंदी', 'مراٹھی': 'मराठी', 'زبان': 'ज़बान', 'لکھیں': 'लिखें', 'چنیں': 'चुनें', 'سیدھا': 'सीधा', 'الفاظ': 'अल्फ़ाज़', 'چلیں': 'चलें', 'گے': 'गे', 'گی': 'गी', 'بات': 'बात', 'ورچوئل': 'वर्चुअल', 'مددگار': 'मददगार', 'شعبے': 'शोबे', 'بارے': 'बारे', 'یہیں': 'यहीं', 'کیئر': 'केयर', 'دوں': 'दूँ', 'آداب': 'आदाब', 'عورت': 'औरत', 'خواتین': 'ख़वातीन', 'صحت': 'सेहत', 'جلد': 'जिल्द', 'دیکھ': 'देख', 'بھال': 'भाल', 'اوقات': 'औक़ात', 'پتہ': 'पता', 'کال': 'कॉल', 'واٹس': 'वॉट्स', 'ایپ': 'ऐप', 'پیر': 'पीर', 'منگل': 'मंगल', 'بدھ': 'बुध', 'جمعرات': 'जुमेरात', 'جمعہ': 'जुमा', 'ہفتہ': 'हफ़्ता', 'اتوار': 'इतवार', 'کھلا': 'खुला', 'بند': 'बंद', 'صرف': 'सिर्फ़', 'رہتا': 'रहता', 'رہتی': 'रहती', 'یا': 'या', 'اگر': 'अगर', 'تو': 'तो', 'بہت': 'बहुत', 'اچھا': 'अच्छा', 'ٹھیک': 'ठीक', 'جلد': 'जल्द', 'سب': 'सब', 'کچھ': 'कुछ', 'لیکن': 'लेकिन', 'کیونکہ': 'क्योंकि', 'پہلے': 'पहले', 'بعد': 'बाद', 'آج': 'आज', 'کل': 'कल', 'گھر': 'घर', 'خدمت': 'ख़िदमत', 'سہولت': 'सहूलत', 'مفت': 'मुफ़्त', 'فیس': 'फ़ीस', 'روپے': 'रुपये', 'نو': 'नौ', 'دس': 'दस', 'ایک': 'एक', 'دو': 'दो', 'تین': 'तीन', 'چار': 'चार', 'پانچ': 'पाँच', 'چھ': 'छह', 'سات': 'सात', 'آٹھ': 'आठ', 'بارہ': 'बारह', 'دن': 'दिन', 'وقت': 'वक़्त', 'بجے': 'बजे', 'نمبر': 'नंबर', 'فون': 'फ़ोन', 'مدد': 'मदद', 'شکریہ': 'शुक्रिया', 'خوش': 'ख़ुश', 'آمدید': 'आमदीद', 'السلام': 'अस्सलाम', 'علیکم': 'अलैकुम', 'ساتھی': 'साथी', 'کریں': 'करें', 'کرے': 'करे', 'کرنا': 'करना', 'کر': 'कर', 'ملیں': 'मिलें', 'ملتے': 'मिलते', 'ملنا': 'मिलना', 'سکتی': 'सकती', 'سکتے': 'सकते', 'سکتا': 'सकता', 'کیسے': 'कैसे', 'کب': 'कब', 'کہاں': 'कहाँ', 'کون': 'कौन', 'کیوں': 'क्यों', 'ہو': 'हो', 'ہوگا': 'होगा', 'ہوگی': 'होगी', 'ہوتا': 'होता', 'ہوتی': 'होती', 'گیارہ': 'ग्यारह', 'ساڑھے': 'साढ़े', 'اپائنٹمنٹ': 'अपॉइंटमेंट', 'بک': 'बुक', 'براہ': 'बराह', 'کرم': 'करम', 'معلومات': 'मालूमात', 'جانچ': 'जाँच', 'ٹیسٹ': 'टेस्ट', 'کان': 'कान', 'ناک': 'नाक', 'گلا': 'गला', 'درد': 'दर्द', 'پیٹ': 'पेट', 'سر': 'सर', 'آنکھ': 'आँख', 'حمل': 'हमल', 'زچگی': 'ज़चगी', 'ایمرجنسی': 'इमरजेंसी', 'فوراً': 'फ़ौरन', 'فورا': 'फ़ौरन', 'ضرور': 'ज़रूर', 'جی': 'जी', 'ہاں': 'हाँ', 'نیچے': 'नीचे', 'اوپر': 'ऊपर', 'یہاں': 'यहाँ', 'وہاں': 'वहाँ', 'سوال': 'सवाल', 'جواب': 'जवाब', 'بتائیں': 'बताएँ', 'پوچھیں': 'पूछें', 'دیکھیں': 'देखें', 'لیں': 'लें', 'دیں': 'दें' };
function urduToDev(s) {
  return String(s || '').replace(/[\u0621-\u064A\u064B-\u0670\u0671-\u06D3\u06D5-\u06FF]+/g, function (w) { var k = w.replace(/[\u064B-\u0652\u0670]/g, ''); return UR_WORDS[k] || urduWord(w); }).replace(/\u06D4/g, '।').replace(/\u060C/g, ',').replace(/\u061F/g, '?').replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
}

/* 🗣️ 11 Dec (Dr Khan: "she just read the written data … a long pause … 'Doctor' then 'Abrar Khan' … for ENT she do not speak
   alphabets but pronounce it as a word"): the TEXT TO SAY is made from the written answer the way a person would say it —
   Dr. → Doctor (no stop after "Dr."), ENT / OPD / UHID → letter by letter, ₹500 → 500 rupees, 10–2 → 10 to 2, lists and
   tables → one flowing sentence, no stars / bullets / links / emoji, phone numbers digit by digit. Used by every voice
   (website Help Desk, Care-Connect, the phone apps, the assistants inside CARE, the Reel voiceover).
   careSpeakParts() cuts it into natural pieces (whole sentences, ~200 letters) — never inside "Dr." or "2.5". */
var CARE_LETTERS = {
  hi: { A: 'ए', B: 'बी', C: 'सी', D: 'डी', E: 'ई', F: 'एफ़', G: 'जी', H: 'एच', I: 'आई', J: 'जे', K: 'के', L: 'एल', M: 'एम', N: 'एन', O: 'ओ', P: 'पी', Q: 'क्यू', R: 'आर', S: 'एस', T: 'टी', U: 'यू', V: 'वी', W: 'डब्ल्यू', X: 'एक्स', Y: 'वाई', Z: 'ज़ेड' },
  ur: { A: 'اے', B: 'بی', C: 'سی', D: 'ڈی', E: 'ای', F: 'ایف', G: 'جی', H: 'ایچ', I: 'آئی', J: 'جے', K: 'کے', L: 'ایل', M: 'ایم', N: 'این', O: 'او', P: 'پی', Q: 'کیو', R: 'آر', S: 'ایس', T: 'ٹی', U: 'یو', V: 'وی', W: 'ڈبلیو', X: 'ایکس', Y: 'وائی', Z: 'زیڈ' }
};
var CARE_SAY = {
  en: { dr: 'Doctor', mr: 'Mister', mrs: 'Missus', ms: 'Miss', no: 'number', and: 'and', or: 'or', to: 'to', rs: 'rupees', eg: 'for example', etc: 'and so on', ie: 'that is', approx: 'about', care: 'Care' },
  hi: { dr: 'डॉक्टर', mr: 'श्री', mrs: 'श्रीमती', ms: 'सुश्री', no: 'नंबर', and: 'और', or: 'या', to: 'से', rs: 'रुपये', eg: 'जैसे', etc: 'वगैरह', ie: 'यानी', approx: 'लगभग', care: 'केयर' },
  mr: { dr: 'डॉक्टर', mr: 'श्री', mrs: 'श्रीमती', ms: 'सुश्री', no: 'नंबर', and: 'आणि', or: 'किंवा', to: 'ते', rs: 'रुपये', eg: 'उदाहरणार्थ', etc: 'वगैरे', ie: 'म्हणजे', approx: 'सुमारे', care: 'केअर' },
  ur: { dr: 'ڈاکٹر', mr: 'جناب', mrs: 'محترمہ', ms: 'محترمہ', no: 'نمبر', and: 'اور', or: 'یا', to: 'سے', rs: 'روپے', eg: 'جیسے', etc: 'وغیرہ', ie: 'یعنی', approx: 'تقریباً', care: 'کیئر' }
};
// words in capitals that are said as a word, not letter by letter
var CARE_WORDS = { AM: 2, PM: 2, CARE: 1, OK: 1, COVID: 1, NOVA: 1, LASIK: 1, AIIMS: 1, NEET: 1, PIN: 1, OTP: 0, SMS: 0, WHO: 0, AIDS: 1, UNICEF: 1, ICU: 0, NICU: 1, PICU: 1, LED: 0 };
/* 🔢 22 Dec (Dr Khan: "count numbers, money should not be spoken like phone numbers — 100 should be hundred, not one zero zero"):
   amounts and counts are written out as WORDS before any voice reads them (Indian style: हज़ार, लाख, करोड़ / thousand, lakh, crore),
   so every voice — also the offline and PC voices — says them like a person. Phone numbers, long ID numbers and numbers that
   start with 0 stay digit by digit. Hindi, Marathi and English (Urdu voices already read numbers well). */
var NUM_W = {
  hi: { u: 'शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' '),
    h: function (n, w) { return (n === 1 ? 'एक' : w[n]) + ' सौ'; }, k: 'हज़ार', l: 'लाख', c: 'करोड़', pt: 'पॉइंट', pc: 'प्रतिशत', z: 'ज़ीरो' },
  mr: { u: 'शून्य एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस एकोणतीस तीस एकतीस बत्तीस तेहतीस चौतीस पस्तीस छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस एक्केचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस अठ्ठेचाळीस एकोणपन्नास पन्नास एक्कावन्न बावन्न त्रेपन्न चोपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ एकसष्ट बासष्ट त्रेसष्ट चौसष्ट पासष्ट सहासष्ट सदुसष्ट अडुसष्ट एकोणसत्तर सत्तर एकाहत्तर बाहत्तर त्र्याहत्तर चौऱ्याहत्तर पंच्याहत्तर शहात्तर सत्त्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी एक्याऐंशी ब्याऐंशी त्र्याऐंशी चौऱ्याऐंशी पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद नव्वद एक्याण्णव ब्याण्णव त्र्याण्णव चौऱ्याण्णव पंच्याण्णव शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्व्याण्णव'.split(' '),
    h: function (n, w) { return n === 1 ? 'शंभर' : w[n] + 'शे'; }, k: 'हजार', l: 'लाख', c: 'कोटी', pt: 'पॉइंट', pc: 'टक्के' },
  en: { u: (function () { var o = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']; for (var i = 20; i < 100; i++) o[i] = T[Math.floor(i / 10)] + (i % 10 ? '-' + o[i % 10] : ''); return o; })(),
    h: function (n, w) { return w[n] + ' hundred'; }, k: 'thousand', l: 'lakh', c: 'crore', pt: 'point', pc: 'percent', and: ' and ' }
};
function careNumWords(n, L) {
  var W = NUM_W[L] || NUM_W.en, w = W.u, out = [];
  n = Math.floor(+n); if (!isFinite(n) || n < 0) return String(n);
  if (n < 100) return w[n];
  var c = Math.floor(n / 10000000); n %= 10000000;
  var l = Math.floor(n / 100000); n %= 100000;
  var k = Math.floor(n / 1000); n %= 1000;
  var h = Math.floor(n / 100), r = n % 100;
  if (c) out.push(careNumWords(c, L) + ' ' + W.c);
  if (l) out.push(w[l] + ' ' + W.l);
  if (k) out.push(w[k] + ' ' + W.k);
  if (h) out.push(W.h(h, w));
  if (r) out.push((W.and && out.length ? 'and ' : '') + w[r]);
  return out.join(' ');
}
function careSayNumbers(t, L) {
  if (!NUM_W[L]) return t;
  var W = NUM_W[L];
  var digitWise = function (d) { return d.split('').map(function (x) { return x === '0' && W.z ? W.z : W.u[+x]; }).join(' '); };
  t = t.replace(/(\d)\s*%/g, '$1 ' + W.pc);
  // 1,25,000 / 125,000 → 125000 (only real thousand-groups)
  t = t.replace(/\b\d{1,3}(?:,\d{2})*,\d{3}\b/g, function (m) { return m.replace(/,/g, ''); });
  // (no look-behind: old phones) — a number not glued to letters or other digits
  return t.replace(/(^|[^\d.,A-Za-z\u0900-\u097f])(\d+)(?:\.(\d+))?(?![\d])/g, function (m, pre, a, dec) {
    var s;
    if (a.length > 1 && a.charAt(0) === '0') s = digitWise(a);          // 007, 0712… → digit by digit
    else if (a.length > 9) s = digitWise(a);                              // IDs, phone numbers
    else if (a === '0' && W.z) s = W.z;                                    // (Hindi) 0 → ज़ीरो, as people say it
    else s = careNumWords(+a, L);
    if (dec) s += ' ' + W.pt + ' ' + digitWise(dec);
    return pre + s;
  });
}
function careSpeakText(text, lang) {
  var L = String(lang || 'en').slice(0, 2).toLowerCase(); if (!CARE_SAY[L]) L = 'en';
  var W = CARE_SAY[L], LT = CARE_LETTERS[L === 'mr' ? 'hi' : L];
  var t = String(text || '');
  t = t.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  t = t.replace(/https?:\/\/\S+|www\.\S+/g, ' ').replace(/\S+@\S+\.\S+/g, ' ');
  t = t.replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]/g, ' ');   // emoji (no /u flag: old phones)
  t = t.replace(/\*\*|__|[*_`#>]+/g, ' ');
  // a table row / list item / new line → a pause inside one flowing sentence
  t = t.replace(/^\s*\|?[\s:|-]{3,}\|?\s*$/gm, '').replace(/\s*\|\s*/g, ', ');
  t = t.replace(/^\s*(?:[-•▪◦·]|\d{1,2}[.)])\s+/gm, '');
  t = t.replace(/([^.!?।؟:,;\s])\s*\n+\s*/g, '$1, ').replace(/\n+/g, ' ');
  // titles: no stop after "Dr." (the voice made a long pause there)
  t = t.replace(/\bDr\.?\s+(?=\S)/g, W.dr + ' ').replace(/\bDrs\.?\s+/g, W.dr + ' ').replace(/डॉ\.\s*/g, 'डॉक्टर ').replace(/ڈا\.\s*/g, 'ڈاکٹر ');
  t = t.replace(/\bMrs\.?\s+/g, W.mrs + ' ').replace(/\bMr\.?\s+/g, W.mr + ' ').replace(/\bMs\.?\s+/g, W.ms + ' ');
  t = t.replace(/\bNo\.\s*(?=\d)/g, W.no + ' ').replace(/\be\.g\.\s*/gi, W.eg + ' ').replace(/\bi\.e\.\s*/gi, W.ie + ' ').replace(/\betc\./gi, W.etc).replace(/\bapprox\.\s*/gi, W.approx + ' ');
  t = t.replace(/\bvs\.?\s+/gi, 'versus ').replace(/\ba\.m\.?(?=\W|$)/gi, 'AM').replace(/\bp\.m\.?(?=\W|$)/gi, 'PM');
  // money, ranges, signs
  t = t.replace(/(?:₹|Rs\.?|INR)\s?([\d,]+(?:\.\d+)?)(?:\s?\/-)?/g, function (m, n) { return n.replace(/,/g, '') + ' ' + W.rs; });
  t = t.replace(/\s*&\s*/g, ' ' + W.and + ' ').replace(/([^\s\d/])\s*\/\s*([^\s\d/])/g, '$1 ' + W.or + ' $2');
  // ranges: 10–2 → 10 to 2 (before the clock times, so 10:00–14:00 works too)
  t = t.replace(/\b(AM|PM|am|pm)\s*[–—-]\s*(\d)/g, '$1 ' + W.to + ' $2');
  t = t.replace(/(\d)\s*[–—-]\s*(\d)/g, '$1 ' + W.to + ' $2').replace(/(\d)\s*(?:→|->)\s*(\d)/g, '$1 ' + W.to + ' $2');
  // clock times like a person says them: 14:00 → 2 PM / 2 बजे / 2 بجے · 10:30 → 10 30
  t = t.replace(/\b([01]?\d|2[0-3]):([0-5]\d)(?:\s*(AM|PM|am|pm)\b)?/g, function (m, h, mm, ap) {
    var H = +h, h12 = H % 12 || 12, part = ap ? ap.toUpperCase() : (H >= 12 ? 'PM' : 'AM'), min = mm === '00' ? '' : ' ' + mm;
    if (L === 'en') return h12 + min + ' ' + part;
    return h12 + min + ' ' + (L === 'ur' ? 'بجے' : L === 'mr' ? 'वाजता' : 'बजे');
  });
  t = t.replace(/(बजे|بجے|वाजता)(\s+(?:बजे|بجے|वाजता))+/g, '$1').replace(/\b(am|pm)(\s+(?:am|pm))+/gi, '$1');
  t = t.replace(/[→←⇒➜▶►•·▪◦]/g, ', ').replace(/[“”"«»]/g, '').replace(/\s*[(\[]\s*/g, ', ').replace(/\s*[)\]]\s*/g, ', ');
  // phone numbers: digit by digit, in two groups (like a person reads them)
  t = t.replace(/(?:\+?91[\s-]?)?\b(\d{5})[\s-]?(\d{5})\b/g, function (m, a, b) { return a.split('').join(' ') + ', ' + b.split('').join(' '); });
  t = careSayNumbers(t, L);   // 🔢 counts and money as words (100 → सौ / hundred); phone numbers stay digit by digit
  // short forms in capitals → letter by letter (ENT → E N T / ई एन टी / ای این ٹی); the hospital's name stays a word
  t = t.replace(/\b([A-Z]{2,6})(s?)\b/g, function (m, w, pl) {
    if (w === 'CARE') return W.care === 'Care' ? 'Care' : (L === 'en' ? 'Care' : W.care);
    if (CARE_WORDS[w] === 2) return m;
    if (CARE_WORDS[w] === 1) return w.charAt(0) + w.slice(1).toLowerCase() + pl;
    var parts = w.split(''); return (LT ? parts.map(function (c) { return LT[c] || c; }) : parts).join(' ') + (pl ? (L === 'en' ? "'s" : '') : '');
  });
  t = t.replace(/\s+([,.!?।؟،])/g, '$1').replace(/([,،])\s*[,،]+/g, '$1').replace(/^[\s,،]+|[\s,،]+$/g, '').replace(/\s{2,}/g, ' ');
  t = t.replace(/(?:\s*,)?\s*(?:or visit|या देखें|visit)\s*,/gi, ',');
  if (t && !/[.!?।؟۔]$/.test(t)) t += L === 'en' ? '.' : (L === 'ur' ? '۔' : '।');
  return t;
}
// natural pieces to speak: whole sentences, joined up to ~200 letters (one breath); never cut inside "2.5" or a name
function careSpeakParts(text, lang, max) {
  var t = careSpeakText(text, lang), lim = max || 200;
  var bits = t.match(/(?:[^.!?।؟۔]|[.!?।؟۔](?=[^\s.!?।؟۔]))+(?:[.!?।؟۔]+|$)/g) || [t], out = [], cur = '';   // (no look-behind: old iPhones)
  for (var i = 0; i < bits.length; i++) {
    var b = bits[i].trim(); if (!b) continue;
    if (cur && (cur.length + b.length + 1) > lim) { out.push(cur); cur = b; } else cur = cur ? cur + ' ' + b : b;
    while (cur.length > lim * 1.6) { var cut = cur.lastIndexOf(', ', lim); if (cut < 40) cut = cur.lastIndexOf(' ', lim); if (cut < 40) break; out.push(cur.slice(0, cut + 1).trim()); cur = cur.slice(cut + 1).trim(); }
  }
  if (cur) out.push(cur);
  return out;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { urduToDev: urduToDev, UR_WORDS: UR_WORDS, careSpeakText: careSpeakText, careSpeakParts: careSpeakParts }; else if (typeof window !== 'undefined') { window.urduToDev = urduToDev; window.careSpeakText = careSpeakText; window.careSpeakParts = careSpeakParts; }
