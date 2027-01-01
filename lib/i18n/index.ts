export const LANG_COOKIE = "remindly_lang";
export type Lang = "en" | "ur";
export type Vars = Record<string, string | number>;

const en = {
  "app.name": "Remindly",
  "nav.dashboard": "Dashboard",
  "nav.reminders": "All Reminders",
  "nav.add": "Add Reminder",
  "nav.history": "Reminder History",
  "nav.calendar": "Calendar",
  "nav.settings": "Settings",
  "nav.logout": "Logout",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",
  "lang.switch": "اردو",
  "common.loading": "Loading...",
  "common.noChannel": "No channel",
  "common.people1": "1 person",
  "common.people": "{n} people",
  "channel.Email": "Email",
  "channel.SMS": "SMS",
  "status.expired": "Date passed",
  "status.soon": "Coming soon",
  "status.safe": "Still safe",
  "cat.Document": "Document",
  "cat.Medicine": "Medicine",
  "cat.Stock": "Stock",
  "cat.Bill": "Bill",
  "cat.Event": "Event",
  "time.now": "now",
  "time.min": "{n} min",
  "time.hour1": "1 hour",
  "time.hours": "{n} hours",
  "time.day1": "1 day",
  "time.days": "{n} days",
  "time.in": "in {x}",
  "time.ago": "{x} ago",
  "dash.welcome": "Welcome back, {name}",
  "dash.subtitle": "Here is what needs your attention.",
  "dash.total": "Total reminders",
  "dash.upcoming": "Upcoming reminders",
  "dash.nothingUp": "Nothing coming up.",
  "dash.passedTitle": "Date passed",
  "dash.nothingPassed": "Nothing has passed.",
  "dash.byStatus": "Items by status",
  "dash.emptyTitle": "No reminders yet",
  "dash.emptyText": "Add your first reminder and it will show up here.",
} as const;

export type Key = keyof typeof en;
export type TFn = (key: Key, vars?: Vars) => string;

const ur: Record<Key, string> = {
  "app.name": "Remindly",
  "nav.dashboard": "ڈیش بورڈ",
  "nav.reminders": "تمام یاد دہانیاں",
  "nav.add": "نئی یاد دہانی",
  "nav.history": "یاد دہانیوں کا ریکارڈ",
  "nav.calendar": "کیلنڈر",
  "nav.settings": "ترتیبات",
  "nav.logout": "لاگ آؤٹ",
  "nav.openMenu": "مینو کھولیں",
  "nav.closeMenu": "مینو بند کریں",
  "lang.switch": "English",
  "common.loading": "لوڈ ہو رہا ہے...",
  "common.noChannel": "کوئی ذریعہ نہیں",
  "common.people1": "1 شخص",
  "common.people": "{n} افراد",
  "channel.Email": "ای میل",
  "channel.SMS": "ایس ایم ایس",
  "status.expired": "تاریخ گزر چکی",
  "status.soon": "جلد آنے والی",
  "status.safe": "ابھی محفوظ",
  "cat.Document": "دستاویز",
  "cat.Medicine": "دوا",
  "cat.Stock": "اسٹاک",
  "cat.Bill": "بل",
  "cat.Event": "تقریب",
  "time.now": "ابھی",
  "time.min": "{n} منٹ",
  "time.hour1": "1 گھنٹہ",
  "time.hours": "{n} گھنٹے",
  "time.day1": "1 دن",
  "time.days": "{n} دن",
  "time.in": "{x} میں",
  "time.ago": "{x} پہلے",
  "dash.welcome": "خوش آمدید، {name}",
  "dash.subtitle": "یہ وہ چیزیں ہیں جن پر آپ کی توجہ درکار ہے۔",
  "dash.total": "کل یاد دہانیاں",
  "dash.upcoming": "آنے والی یاد دہانیاں",
  "dash.nothingUp": "فی الحال کچھ آنے والا نہیں۔",
  "dash.passedTitle": "تاریخ گزر چکی",
  "dash.nothingPassed": "کوئی تاریخ نہیں گزری۔",
  "dash.byStatus": "حالت کے مطابق",
  "dash.emptyTitle": "ابھی کوئی یاد دہانی نہیں",
  "dash.emptyText": "اپنی پہلی یاد دہانی بنائیں، وہ یہاں نظر آئے گی۔",
};

const dict: Record<Lang, Record<Key, string>> = { en, ur };

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  let s: string = dict[lang][key] ?? dict.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

export function catLabel(t: TFn, category: string): string {
  const k = `cat.${category}`;
  return k in en ? t(k as Key) : category;
}
