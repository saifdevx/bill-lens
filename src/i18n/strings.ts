import type { Lang2 } from "../types";

/** Every user-facing string. {name} marks a value filled in by `fill`. */
export const strings = {
  "app.name": { en: "Bill Lens", ur: "بل لینس" },
  "app.language": { en: "Language", ur: "زبان" },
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
  "home.sampleNote": {
    en: "It’s a made-up bill, so there’s nothing to upload or sign up for.",
    ur: "یہ ایک فرضی بل ہے۔ نہ کچھ اپلوڈ کرنا ہے، نہ اکاؤنٹ بنانا ہے۔",
  },
  "home.chip.charges": { en: "Every charge explained", ur: "ہر چارج کی وضاحت" },
  "home.chip.languages": { en: "Urdu & English", ur: "اردو اور انگریزی" },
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
  "results.home": { en: "Back to home", ur: "واپس شروع میں" },
  "results.footnote": {
    en: "Bill Lens reads what’s printed on your bill using AI. Always double-check important amounts with your electricity company.",
    ur: "بل لینس مصنوعی ذہانت سے آپ کے بل پر چھپی معلومات پڑھتا ہے۔ اہم رقوم کی تصدیق ہمیشہ اپنی بجلی کمپنی سے کریں۔",
  },
  "results.sampleFootnote": {
    en: "This is a fictional bill with made-up rates. Don’t compare it with your own.",
    ur: "یہ ایک فرضی بل ہے اور اس کے نرخ بھی فرضی ہیں۔ اس کا موازنہ اپنے بل سے نہ کریں۔",
  },
  "summary.title": { en: "In simple words", ur: "آسان الفاظ میں" },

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
