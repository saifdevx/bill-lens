import type { Lang2 } from "../types";

/** Every user-facing string. {name} marks a value filled in by `fill`. */
export const strings = {
  "app.name": { en: "Bill Lens", ur: "بل لینس" },
  "app.language": { en: "Language", ur: "زبان" },
  "app.sound": { en: "Sound effects", ur: "آوازیں" },
  "app.soundOn": { en: "Sound effects are on", ur: "آوازیں آن ہیں" },
  "app.soundOff": { en: "Sound effects are off", ur: "آوازیں بند ہیں" },
  "app.darkMode": { en: "Dark mode", ur: "ڈارک موڈ" },
  "app.darkOn": { en: "Dark mode is on", ur: "ڈارک موڈ آن ہے" },
  "app.darkOff": { en: "Dark mode is off", ur: "ڈارک موڈ بند ہے" },
  "app.title": {
    en: "Bill Lens: your electricity bill, crystal clear",
    ur: "بل لینس: آپ کا بجلی کا بل، صاف صاف",
  },

  "home.headline": {
    en: "Understand your electricity bill in seconds",
    ur: "اپنا بجلی کا بل سیکنڈوں میں سمجھیں",
  },
  "home.tagline": { en: "Apna bill, saaf saaf.", ur: "اپنا بل، صاف صاف۔" },
  "home.sample": { en: "Try with a sample bill", ur: "نمونے کا بل آزمائیں" },
  "home.scan": { en: "Scan my bill", ur: "میرا بل اسکین کریں" },
  "home.upload": { en: "Upload photo or PDF", ur: "تصویر یا PDF اپلوڈ کریں" },
  "home.privacy": {
    en: "Google Gemini reads your bill. Bill Lens doesn’t store it, but Google may use it to improve its products. Please cover your name, address and reference number first.",
    ur: "آپ کا بل گوگل جیمینائی پڑھتا ہے۔ بل لینس اسے محفوظ نہیں کرتا، لیکن گوگل اسے اپنی سروسز بہتر بنانے کے لیے استعمال کر سکتا ہے۔ براہِ کرم پہلے اپنا نام، پتہ اور ریفرنس نمبر ڈھانپ لیں۔",
  },
  "home.gemini": { en: "Powered by Gemini", ur: "جیمینائی کی مدد سے" },
  "home.github": { en: "See the code on GitHub", ur: "گِٹ ہب پر کوڈ دیکھیں" },
  "home.chip.charges": { en: "Every charge explained", ur: "ہر چارج کی وضاحت" },
  "home.chip.languages": { en: "Urdu & English", ur: "اردو اور انگریزی" },
  "home.chip.listen": { en: "Listen out loud", ur: "آواز میں سنیں" },
  "home.chip.trend": { en: "12-month trend", ur: "12 ماہ کا رجحان" },
  "home.footer": {
    en: "Built in Pakistan for DevFest 2026 · GDG Cloud Islamabad",
    ur: "ڈیو فیسٹ 2026 کے لیے پاکستان میں تیار کیا گیا · جی ڈی جی کلاؤڈ اسلام آباد",
  },
  "home.billAlt": {
    en: "A sample electricity bill with a magnifying lens moving over it",
    ur: "بجلی کا ایک نمونہ بل جس پر محدب عدسہ گھوم رہا ہے",
  },
  "lens.units": { en: "You used 410 units this month", ur: "آپ نے اس ماہ 410 یونٹ استعمال کیے" },
  "lens.fpa": { en: "Fuel cost more, so you pay extra", ur: "ایندھن مہنگا ہوا، اس لیے اضافی رقم" },
  "lens.gst": { en: "18% sales tax on your electricity", ur: "آپ کی بجلی پر 18% سیلز ٹیکس" },

  "analyzing.title": { en: "Reading the bill", ur: "بل پڑھا جا رہا ہے" },
  "analyzing.1": { en: "Reading your bill…", ur: "آپ کا بل پڑھا جا رہا ہے…" },
  "analyzing.2": { en: "Finding every charge…", ur: "ہر چارج تلاش کیا جا رہا ہے…" },
  "analyzing.3": {
    en: "Checking your 12-month history…",
    ur: "12 ماہ کا ریکارڈ دیکھا جا رہا ہے…",
  },
  "analyzing.4": {
    en: "Looking for anything unusual…",
    ur: "غیر معمولی چیزیں تلاش کی جا رہی ہیں…",
  },
  "analyzing.5": {
    en: "Writing it in simple words…",
    ur: "آسان الفاظ میں لکھا جا رہا ہے…",
  },
  "analyzing.slow": {
    en: "Taking a bit longer than usual…",
    ur: "معمول سے کچھ زیادہ وقت لگ رہا ہے…",
  },
  "analyzing.pdf": { en: "PDF bill", ur: "PDF بل" },
  "analyzing.billAlt": { en: "The bill being read", ur: "وہ بل جو پڑھا جا رہا ہے" },
  "analyzing.cancel": { en: "Cancel", ur: "منسوخ کریں" },

  "results.title": { en: "Your bill, explained", ur: "آپ کے بل کی وضاحت" },
  "results.sample": { en: "Sample bill", ur: "نمونے کا بل" },
  "results.total": { en: "Total payable", ur: "کل واجب الادا رقم" },
  "results.dueDate": { en: "Pay by", ur: "آخری تاریخ" },
  "results.afterDue": { en: "After due date", ur: "آخری تاریخ کے بعد" },
  "results.units": { en: "{units} units", ur: "{units} یونٹ" },
  "results.lowConfidence": {
    en: "Some of this bill was hard to read. A clearer photo will give better results.",
    ur: "اس بل کا کچھ حصہ پڑھنا مشکل تھا۔ واضح تصویر سے بہتر نتیجہ ملے گا۔",
  },
  "results.newPhoto": { en: "Try another photo", ur: "دوسری تصویر آزمائیں" },
  "results.scanAnother": { en: "Scan another bill", ur: "دوسرا بل اسکین کریں" },
  "results.tryYours": { en: "Try your own bill", ur: "اپنا بل آزمائیں" },
  "results.footnote": {
    en: "Bill Lens reads what’s printed on your bill using AI. Always double-check important amounts with your electricity company.",
    ur: "بل لینس مصنوعی ذہانت سے آپ کے بل پر چھپی معلومات پڑھتا ہے۔ اہم رقوم کی تصدیق ہمیشہ اپنی بجلی کمپنی سے کریں۔",
  },
  "results.sampleFootnote": {
    en: "This is a fictional bill with made-up rates. Don’t compare it with your own.",
    ur: "یہ ایک فرضی بل ہے اور اس کے نرخ بھی فرضی ہیں۔ اس کا موازنہ اپنے بل سے نہ کریں۔",
  },
  "error.tryAgain": { en: "Try again", ur: "دوبارہ کوشش کریں" },
  "error.home": { en: "Back to home", ur: "واپس شروع میں" },
  "error.BAD_FILE.title": { en: "We can’t open this file", ur: "یہ فائل نہیں کھل سکی" },
  "error.BAD_FILE.text": {
    en: "Please choose a JPG or PNG photo, or a PDF.",
    ur: "براہِ کرم JPG یا PNG تصویر، یا PDF منتخب کریں۔",
  },
  "error.TOO_LARGE.title": { en: "This PDF is too big", ur: "یہ PDF بہت بڑی ہے" },
  "error.TOO_LARGE.text": {
    en: "Please choose a PDF under 3 MB, or take a photo of the bill instead.",
    ur: "3 MB سے چھوٹی PDF منتخب کریں، یا بل کی تصویر لے لیں۔",
  },
  "error.NOT_BILL.title": { en: "This doesn’t look like a bill", ur: "یہ بل نہیں لگتا" },
  "error.NOT_BILL.text": {
    en: "Try a clearer photo that shows the full bill.",
    ur: "پورے بل کی زیادہ واضح تصویر لے کر دیکھیں۔",
  },
  "error.NOT_ELECTRICITY.title": { en: "Only electricity bills for now", ur: "فی الحال صرف بجلی کے بل" },
  "error.NOT_ELECTRICITY.text": {
    en: "This looks like a different kind of bill. Bill Lens can’t explain gas or water bills yet.",
    ur: "یہ کسی اور قسم کا بل لگتا ہے۔ بل لینس ابھی گیس یا پانی کے بل نہیں سمجھا سکتا۔",
  },
  "error.UNREADABLE.title": { en: "We couldn’t read this clearly", ur: "بل صاف نہیں پڑھا جا سکا" },
  "error.UNREADABLE.text": {
    en: "Try again in good light, with the bill flat and all of it in the photo.",
    ur: "بل کو سیدھا رکھیں اور اچھی روشنی میں پورے بل کی تصویر لیں۔",
  },
  "error.RATE_LIMIT.title": { en: "Bill Lens is very busy", ur: "بل لینس اس وقت بہت مصروف ہے" },
  "error.RATE_LIMIT.text": {
    en: "Please try again in a minute, or look at the sample bill.",
    ur: "ایک منٹ بعد دوبارہ کوشش کریں، یا نمونے کا بل دیکھیں۔",
  },
  "error.QUOTA.title": { en: "That’s all for today", ur: "آج کی حد پوری ہو گئی" },
  "error.QUOTA.text": {
    en: "Bill Lens has read as many bills as it can today. Come back tomorrow, or look at the sample bill.",
    ur: "بل لینس آج جتنے بل پڑھ سکتا تھا، پڑھ چکا ہے۔ کل دوبارہ آئیں، یا نمونے کا بل دیکھیں۔",
  },
  "error.OFFLINE.title": { en: "You’re offline", ur: "آپ کا انٹرنیٹ بند ہے" },
  "error.OFFLINE.text": {
    en: "Turn on Wi-Fi or mobile data, then try again. The sample bill works without internet.",
    ur: "وائی فائی یا موبائل ڈیٹا آن کریں اور دوبارہ کوشش کریں۔ نمونے کا بل انٹرنیٹ کے بغیر بھی چلتا ہے۔",
  },
  "error.UNREACHABLE.title": { en: "We can’t reach Bill Lens", ur: "بل لینس سے رابطہ نہیں ہو رہا" },
  "error.UNREACHABLE.text": {
    en: "Our server isn’t answering. It may be down for a moment, or your connection may be weak. Please try again.",
    ur: "ہمارا سرور جواب نہیں دے رہا۔ ہو سکتا ہے وہ کچھ دیر کے لیے بند ہو، یا آپ کا انٹرنیٹ کمزور ہو۔ براہِ کرم دوبارہ کوشش کریں۔",
  },
  "error.TIMEOUT.title": { en: "This is taking too long", ur: "بہت زیادہ وقت لگ رہا ہے" },
  "error.TIMEOUT.text": {
    en: "We stopped waiting for an answer. Please try again, or look at the sample bill.",
    ur: "جواب بہت دیر تک نہیں آیا، اس لیے ہم نے انتظار ختم کر دیا۔ دوبارہ کوشش کریں، یا نمونے کا بل دیکھیں۔",
  },
  "error.INTERRUPTED.title": { en: "The answer stopped halfway", ur: "جواب درمیان میں رک گیا" },
  "error.INTERRUPTED.text": {
    en: "This can happen on a weak connection. Please try again.",
    ur: "کمزور انٹرنیٹ پر ایسا ہو سکتا ہے۔ براہِ کرم دوبارہ کوشش کریں۔",
  },
  "error.SERVER.title": { en: "Something went wrong on our side", ur: "ہماری طرف سے کچھ خرابی ہوئی" },
  "error.SERVER.text": {
    en: "Please try again.",
    ur: "براہِ کرم دوبارہ کوشش کریں۔",
  },

  "plain.total": { en: "This bill is for {total}.", ur: "یہ بل {total} کا ہے۔" },
  "plain.due": { en: "Pay it by {date}.", ur: "آخری تاریخ {date} ہے۔" },
  "plain.units": { en: "It covers {units} units.", ur: "یہ {units} یونٹ کا بل ہے۔" },
  "plain.energy": {
    en: "The cost of the electricity you used.",
    ur: "آپ کی استعمال کردہ بجلی کی قیمت۔",
  },
  "plain.tax": {
    en: "A government tax or duty collected through your bill.",
    ur: "حکومتی ٹیکس یا ڈیوٹی جو بل کے ذریعے وصول کی جاتی ہے۔",
  },
  "plain.adjustment": {
    en: "A correction to the price of electricity, up or down.",
    ur: "بجلی کی قیمت میں درستی، جو زیادہ بھی ہو سکتی ہے اور کم بھی۔",
  },
  "plain.fixed": {
    en: "A set charge that doesn’t depend on how much you use.",
    ur: "مقررہ چارج جو استعمال پر منحصر نہیں ہوتا۔",
  },
  "plain.arrears": {
    en: "An amount carried over from an earlier bill.",
    ur: "پچھلے بل سے شامل کی گئی رقم۔",
  },
  "plain.other": {
    en: "Another charge printed on your bill. Your electricity company can tell you what it is for.",
    ur: "آپ کے بل پر درج ایک اور چارج۔ اس کی تفصیل اپنی بجلی کمپنی سے پوچھی جا سکتی ہے۔",
  },

  "summary.title": { en: "In simple words", ur: "آسان الفاظ میں" },
  "listen.start": { en: "Listen", ur: "سنیں" },
  "listen.loading": { en: "Getting ready…", ur: "تیار ہو رہا ہے…" },
  "listen.pause": { en: "Pause", ur: "روکیں" },
  "listen.resume": { en: "Continue", ur: "جاری رکھیں" },
  "listen.stop": { en: "Stop listening", ur: "سننا بند کریں" },
  "listen.noUrdu": {
    en: "This device doesn’t have an Urdu voice yet. You can listen in English instead.",
    ur: "اس ڈیوائس میں ابھی اردو آواز موجود نہیں۔ آپ انگریزی میں سن سکتے ہیں۔",
  },
  "listen.inEnglish": { en: "Listen in English", ur: "انگریزی میں سنیں" },
  "listen.failed": {
    en: "The voice didn’t start. Check your internet connection, then tap Listen again.",
    ur: "آواز شروع نہیں ہو سکی۔ اپنا انٹرنیٹ کنکشن دیکھیں اور دوبارہ سنیں کا بٹن دبائیں۔",
  },

  "donut.title": { en: "Where your money went", ur: "آپ کے پیسے کہاں گئے" },
  "donut.total": { en: "Total", ur: "کل" },
  "donut.hint": { en: "Tap a row to find it on the chart.", ur: "چارٹ پر دیکھنے کے لیے کسی سطر کو چھوئیں۔" },
  "category.energy": { en: "Electricity used", ur: "استعمال شدہ بجلی" },
  "category.tax": { en: "Taxes & duties", ur: "ٹیکس اور ڈیوٹی" },
  "category.adjustment": { en: "Adjustments (FPA etc.)", ur: "ایڈجسٹمنٹ (FPA وغیرہ)" },
  "category.fixed": { en: "Fixed charges", ur: "مقررہ چارجز" },
  "category.arrears": { en: "Arrears", ur: "بقایا جات" },
  "category.other": { en: "Other", ur: "دیگر" },

  "trend.title": { en: "Your units, month by month", ur: "آپ کے یونٹ، ماہ بہ ماہ" },
  "trend.readout": { en: "units in {month}", ur: "یونٹ، {month}" },
  "trend.average": { en: "Average {units}", ur: "اوسط {units}" },
  "trend.unusual": { en: "Unusual", ur: "غیر معمولی" },
  "trend.current": { en: "This month", ur: "یہ مہینہ" },
  "trend.past": { en: "Earlier months", ur: "پچھلے مہینے" },
  "trend.higher": {
    en: "You used {percent}% more units this month than your average over the earlier months shown.",
    ur: "اس ماہ آپ نے پچھلے دکھائے گئے مہینوں کی اوسط سے {percent}% زیادہ یونٹ استعمال کیے۔",
  },
  "trend.lower": {
    en: "You used {percent}% fewer units this month than your average over the earlier months shown.",
    ur: "اس ماہ آپ نے پچھلے دکھائے گئے مہینوں کی اوسط سے {percent}% کم یونٹ استعمال کیے۔",
  },
  "trend.same": {
    en: "Your usage this month is about the same as your average.",
    ur: "اس ماہ آپ کا استعمال آپ کی اوسط کے تقریباً برابر ہے۔",
  },
  "trend.none": {
    en: "We couldn’t find a readable usage history on this bill, so there’s no trend to show.",
    ur: "اس بل پر استعمال کا پرانا ریکارڈ پڑھا نہیں جا سکا، اس لیے رجحان نہیں دکھایا جا رہا۔",
  },

  "flags.title": { en: "Worth checking", ur: "یہ ضرور دیکھیں" },
  "flags.action": { en: "What you can do", ur: "آپ کیا کر سکتے ہیں" },
  "severity.alert": { en: "Important", ur: "اہم" },
  "severity.warning": { en: "Warning", ur: "توجہ دیں" },
  "severity.info": { en: "Good to know", ur: "معلومات" },

  "charges.title": { en: "Every charge, explained", ur: "ہر چارج کی وضاحت" },
  "charges.hint": { en: "Tap a line to see what it means.", ur: "مطلب جاننے کے لیے کسی سطر کو چھوئیں۔" },
  "charges.total": { en: "Total payable", ur: "کل واجب الادا رقم" },
  "tips.title": { en: "Ways to save", ur: "بچت کے طریقے" },

  "pwa.updateReady": { en: "A new version of Bill Lens is ready.", ur: "بل لینس کا نیا ورژن تیار ہے۔" },
  "pwa.update": { en: "Update", ur: "اپ ڈیٹ کریں" },
  "pwa.later": { en: "Later", ur: "بعد میں" },
  "install.title": { en: "Add Bill Lens to your home screen", ur: "بل لینس کو اپنی ہوم اسکرین پر لگائیں" },
  "install.text": {
    en: "Open it like an app. The sample bill works even without internet.",
    ur: "اسے ایپ کی طرح کھولیں۔ نمونے کا بل انٹرنیٹ کے بغیر بھی چلتا ہے۔",
  },
  "install.button": { en: "Install", ur: "انسٹال کریں" },
  "install.notNow": { en: "No thanks", ur: "نہیں، شکریہ" },

  "share.button": { en: "Share summary", ur: "خلاصہ شیئر کریں" },
  "share.making": { en: "Making image…", ur: "تصویر بن رہی ہے…" },
  "share.label": { en: "My electricity bill", ur: "میرا بجلی کا بل" },
  /** {percent} arrives with its % sign, kept left-to-right */
  "share.biggest": { en: "Biggest part: {category}, {percent}", ur: "سب سے بڑا حصہ: {category}، {percent}" },
  "share.footer": { en: "Explained in seconds by Bill Lens", ur: "بل لینس نے سیکنڈوں میں سمجھایا" },
  "share.title": { en: "My electricity bill, explained", ur: "میرے بجلی کے بل کی وضاحت" },
  "share.saved": {
    en: "Image saved. You can share it from your downloads.",
    ur: "تصویر محفوظ ہو گئی۔ آپ اسے اپنی ڈاؤن لوڈز سے شیئر کر سکتے ہیں۔",
  },
  "share.failed": { en: "Couldn’t make the image. Please try again.", ur: "تصویر نہیں بن سکی۔ دوبارہ کوشش کریں۔" },
  "share.private": {
    en: "Shows the total, units, month and one key point. No name, address or reference number.",
    ur: "اس میں کل رقم، یونٹ، مہینہ اور ایک اہم بات ہوتی ہے۔ نام، پتہ یا ریفرنس نمبر نہیں۔",
  },

  "flag.usage.title": {
    en: "Usage {percent}% above your average",
    ur: "استعمال آپ کی اوسط سے {percent}% زیادہ",
  },
  "flag.usage.detail": {
    en: "This bill is for {units} units. Your average over the earlier months is {average}.",
    ur: "یہ بل {units} یونٹ کا ہے، جبکہ پچھلے مہینوں کی اوسط {average} یونٹ ہے۔",
  },
  "flag.usage.action": {
    en: "Compare the present reading on the bill with your meter. If the bill shows a higher number, contact your electricity company.",
    ur: "بل پر درج موجودہ ریڈنگ کو اپنے میٹر سے ملائیں۔ اگر بل پر ریڈنگ زیادہ ہو تو اپنی بجلی کمپنی سے رابطہ کریں۔",
  },
  "flag.arrears.title": {
    en: "{amount} carried over from before",
    ur: "پچھلے بقایا جات: {amount}",
  },
  "flag.arrears.detail": {
    en: "The bill includes an amount shown as unpaid from an earlier bill.",
    ur: "اس بل میں وہ رقم شامل ہے جو پچھلے بل سے واجب الادا دکھائی گئی ہے۔",
  },
  "flag.arrears.action": {
    en: "Look for your last payment receipt. If you already paid, take it to your electricity company and ask for a correction.",
    ur: "اپنی پچھلی ادائیگی کی رسید دیکھیں۔ اگر آپ ادا کر چکے ہیں تو رسید لے کر بجلی کمپنی سے درستی کروائیں۔",
  },
  "flag.detection.title": { en: "Detection charge on this bill", ur: "اس بل میں ڈیٹیکشن چارج شامل ہے" },
  "flag.detection.detail": {
    en: "Electricity companies add this when they believe some usage was not recorded by the meter.",
    ur: "بجلی کمپنی یہ چارج تب لگاتی ہے جب اس کے خیال میں کچھ استعمال میٹر پر درج نہیں ہوا۔",
  },
  "flag.detection.action": {
    en: "Ask your electricity company for the written reason and how it was calculated. You can dispute it if you disagree.",
    ur: "بجلی کمپنی سے تحریری وجہ اور حساب کی تفصیل مانگیں۔ اگر آپ متفق نہیں تو اعتراض کر سکتے ہیں۔",
  },
  "flag.sum.title": { en: "The lines don’t quite add up", ur: "سطروں کا مجموعہ کل سے نہیں ملتا" },
  "flag.sum.detail": {
    en: "Some lines may not have been read perfectly. They add up to {sum}, but the total is {total}.",
    ur: "ممکن ہے کچھ سطریں درست نہ پڑھی گئی ہوں۔ ان کا مجموعہ {sum} ہے جبکہ کل رقم {total} ہے۔",
  },
  "flag.sum.action": { en: "Compare with your paper bill.", ur: "اپنے کاغذی بل سے موازنہ کریں۔" },
} as const satisfies Record<string, Lang2>;

export type StringKey = keyof typeof strings;
export type Vars = Record<string, string>;

export const fill = (text: string, vars?: Vars): string =>
  vars ? text.replace(/\{(\w+)\}/g, (match, name: string) => vars[name] ?? match) : text;

export const both = (key: StringKey, vars?: Vars): Lang2 => ({
  en: fill(strings[key].en, vars),
  ur: fill(strings[key].ur, vars),
});
