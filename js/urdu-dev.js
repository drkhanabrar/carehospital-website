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
if (typeof module !== 'undefined' && module.exports) module.exports = { urduToDev: urduToDev, UR_WORDS: UR_WORDS }; else if (typeof window !== 'undefined') window.urduToDev = urduToDev;
