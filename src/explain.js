// "הסבר מהכריש": a round "?" in the top bar, on every screen of the step (as in the practice
// room mockup). It opens the shark's note: what we do here, what you see, why it matters, one
// sentence each. From the note, "לשאול את הכריש" opens a chat about the screen: ready questions
// with written answers. In production a free question goes to the model, with the screen and the
// user's data; in the mockup only the ready questions answer.
// Sources for every text: the skills pack (pages 12-13 content rules and limits, 17 reels,
// 19-20 approvals and language), the demo user's data (data.js), and Hormozi's view of content:
// give value before you ask, one platform done well before more, consistency over bursts,
// do more of what worked, the hook decides whether anyone reads on.
import { html, useState, useRef, useEffect, Icon, cx } from './lib.js';
import { g } from './data.js';

const WEEK_TOPICS = {
  title: 'הנושאים לשבוע',
  what: 'כאן בוחרים על מה כותבים השבוע.',
  see: 'שלושה נושאים חדשים: לפי מה שעבד בשבוע שעבר, מה שלידים שאלו, וכאבים מתיק הלקוח שעוד לא כתבת עליהם. ליד כל נושא כתוב למה בחרתי בו.',
  why: 'עושים יותר ממה שעבד. ככה כל שבוע בונה על הקודם.',
  qa: [
    ['איך אתה יודע מה עבד?', 'לפי השמירות, התגובות והלידים מכל פריט. שמירה אומרת שהתוכן היה שווה משהו למי שקרא.'],
    ['נושא יכול לחזור?', 'לא. נושא שכבר פורסם לא חוזר.'],
    ['אפשר לשנות ערוצים או עיצוב?', 'כן, ב"לשנות ערוצים, עיצוב או פלייר". השינוי נכנס מהשבוע הזה והלאה.'],
  ],
};

export const EXPLAIN = {
  opening: {
    title: 'מכונת תוכן שיווקי',
    what: 'כאן הופכים את מה שכבר בנית לשבוע של תוכן: 3 פריטים ופלייר.',
    see: 'חמישה חלקים: ערוצים, עיצוב, כתיבת התוכן, פלייר, ותוכנית לשבוע. הכול כבר ממולא מהשלבים הקודמים.',
    why: 'תוכן שנותן ערך בונה אמון לפני שמבקשים משהו. מי שמפרסם כל שבוע, נזכרים בו כשצריכים.',
    qa: [
      ['כמה זמן זה לוקח?', 'בפעם הראשונה כ-15 דקות. מהשבוע השני רק כתיבת התוכן והתוכנית לשבוע.'],
      ['למה רק 3 פריטים?', 'כי שלושה פריטים בשבוע אפשר להחזיק לאורך זמן. פרסום קבוע שווה יותר מהרבה תוכן שנעצר אחרי שבועיים.'],
      ['מה אם חסר לי משהו?', 'ממשיכים. בלי הצעה, השבוע כולו ערך. בלי לוגו, שם העסק וצבעי התבנית. אני אגיד איזה שלב משלים את החסר.'],
    ],
  },
  channel: {
    title: 'ערוצים',
    what: 'כאן בוחרים איפה התוכן יוצא.',
    see: 'ההמלצה שלי לפי איפה הקהל שלך נמצא, מתיק הלקוח. את אינסטגרם ופייסבוק אפשר לחבר, ולינקדאין להעתקה.',
    why: 'עדיף ערוץ אחד או שניים שמפרסמים בהם כל שבוע. קודם שולטים בערוץ אחד, ורק אז מוסיפים.',
    qa: [
      ['למה לחבר ולא לפרסם לבד?', 'כי מה שתלוי בזיכרון נדחה. בחיבור, פריט שאישרת יוצא בזמן גם בשבוע עמוס.'],
      ['FlowBiz רואה את הסיסמה?', 'לא. החיבור הוא דרך Meta, ו-FlowBiz מקבלת רק הרשאה לפרסם בשמך.'],
      ['ומה עם קבוצות בפייסבוק?', g('בקבוצות אי אפשר לפרסם אוטומטית. תקבל טקסט להעתקה ותזכורת ביומן.', 'בקבוצות אי אפשר לפרסם אוטומטית. תקבלי טקסט להעתקה ותזכורת ביומן.')],
    ],
  },
  look: {
    title: 'עיצוב',
    what: 'כאן בוחרים איך התוכן ייראה.',
    see: 'סגנון, ואז תבנית מתוך 10. התבנית מוצגת בשם העסק שלך, כפוסט, כקרוסלה וכרילס, בצבעים מהלוגו.',
    why: 'כשכל פריט נראה אותו דבר, מזהים אותך בפיד עוד לפני שקוראים את השם.',
    qa: [
      ['למה דווקא מרווה?', 'היא נבנתה לטיפול רגשי, רכה וחמה, וזה התחום שלך. אפשר להחליף, וכל התוכן מתעדכן.'],
      ['למה הצבעים מהלוגו?', 'כדי שהתוכן ייראה כמו העסק. אם טקסט לא קריא על הצבע, אני מחליף אותו לכהה או ללבן.'],
    ],
  },
  topics: {
    title: 'הנושאים לשבוע',
    what: 'כאן בוחרים על מה כותבים השבוע.',
    see: 'שלושה נושאים: שניים שנותנים ערך, ואחד עם ההצעה שלך. כל נושא יוצא מכאב בתיק הלקוח.',
    why: 'קודם נותנים, ואז מבקשים. מי שקיבל ממך ערך פעמיים, מקשיב כשמגיעה ההצעה.',
    qa: [
      ['למה רק הצעה אחת?', 'על כל הצעה צריך כמה פריטים של ערך. בשלושה פריטים זה אומר הצעה אחת לכל היותר.'],
      ['אפשר לבחור נושא אחר?', '"רעיון אחר" מביא נושא חדש, והחץ מחזיר לרעיונות הקודמים. כל רעיון נשמר.'],
      ['למה לא לספר על לקוח?', 'גם בשם בדוי, לקוח יכול לזהות את עצמו. במקום זה כותבים ממה שלמדת בעבודה.'],
    ],
  },
  post: {
    title: 'הפוסט',
    what: 'כאן הפוסט של הפריט, מוכן לאישור.',
    see: 'שלוש גרסאות, ארוכה, בינונית וקצרה, כל אחת עם הוק אחר ושורה שאומרת מה שונה בה. ליד הטקסט, הפוסט כמו שייצא.',
    why: 'ההוק מחליט אם ימשיכו לקרוא. לכן כל גרסה פותחת אחרת, ובוחרים את זו שנשמעת הכי כמוך.',
    qa: [
      ['איזו גרסה לבחור?', 'זו שנשמעת כמוך כשקוראים אותה בקול. ההוק חשוב יותר מהאורך.'],
      ['מה כריש המילים יכול לעשות?', 'לקצר, להאריך, לפתוח אחרת, לכתוב יותר אישי או לסיים אחרת. מקבלים 3 הצעות, ונכנס רק מה שבוחרים.'],
      ['למה יש שאלה בסוף?', 'שאלה קטנה מזמינה תגובה. מי שהגיב פעם אחת, כבר בקשר איתך.'],
    ],
  },
  carousel: {
    title: 'הקרוסלה',
    what: 'כאן הקרוסלה של הפריט, שקופית אחרי שקופית.',
    see: '5 עד 7 שקופיות: שער עם הכאב, רעיון אחד בכל שקופית, סיכום, וקריאה לפעולה עם שורת שמירה. בלשונית "העיצוב" משנים את המראה.',
    why: 'קרוסלה טובה שומרים כדי לחזור אליה. לכן כל שקופית נותנת רעיון אחד שלם, והאחרונה מבקשת לשמור.',
    qa: [
      ['למה יש מגבלת מילים?', 'כי שקופית קוראים בשנייה או שתיים. מה שעובר את המגבלה, אני מקצר עוד לפני שרואים.'],
      ['אפשר להגדיל את הטקסט?', 'כן, עד 150%. אם הוא לא נכנס, הוא נעצר בגודל הגדול ביותר שנכנס.'],
    ],
  },
  reel: {
    title: 'הרילס',
    what: 'כאן התסריט לרילס, והסרטון אחרי שמעלים אותו.',
    see: 'שלושה הוקים לבחירה, ותסריט של 30 עד 45 שניות: מה אומרים למצלמה, ומה כתוב על המסך. מעלים כמו שצילמת, ואני חותך שתיקות ומוסיף כתוביות.',
    why: 'בשניות הראשונות מחליטים אם להמשיך לצפות. ההוק נשאר למעלה לאורך כל הסרטון, כדי שידעו מה יקבלו.',
    qa: [
      ['חייבים לצלם עכשיו?', 'לא. "אצלם אחר כך" שומר את התסריט ושם תזכורת ביומן. הרילס מתוזמן אחרי ההעלאה.'],
      ['צריך לערוך לבד?', 'לא. מצלמים בטלפון, לאורך, ומעלים. השתיקות, הכתוביות וההוק נכנסים לבד.'],
      ['ואם אמרתי שם של לקוח?', 'אני עוצר ומראה את השורה. אפשר לחתוך את המשפט, או להשמיט רק את השם.'],
    ],
  },
  flyer: {
    title: 'הפלייר',
    what: 'כאן הפלייר של ההצעה שלך.',
    see: 'אותה תמונה שלך בשלוש פריסות. כל טקסט נערך על הפלייר עצמו, ובצד: צבע, רקע, גופן, גודל ומה מופיע.',
    why: 'בשלב 11, בפנייה החמה, שולחים אותו לאנשים שכבר מכירים אותך. מסר אחד ברור, ודרך אחת לפנות.',
    qa: [
      ['למה התמונה שלי?', 'כי קונים מאדם. פנים אמיתיות בונות אמון, ופנים שנוצרו ב-AI עלולות לפגוע בו.'],
      ['מאיפה הפרטים?', 'מההצעה שבנית בשלב 8: מה כלול, המחיר והתשלומים. לא שואלים שוב.'],
      ['אפשר להדפיס?', 'כן. מורידים כתמונה לרשתות, או כ-PDF להדפסה.'],
    ],
  },
  week: {
    title: 'התוכנית לשבוע',
    what: 'כאן קובעים מתי כל פריט יוצא.',
    see: 'ימים ושעות שהצעתי, ותצוגה של כל פריט. אפשר לשנות כל אחד. ליד התוכנית, הביו לאינסטגרם, מוכן להעתקה.',
    why: 'קודם שני פריטים של ערך, ואז ההצעה, בערב בין 19:00 ל-20:00. מי שכבר קיבל ממך, פתוח יותר לשמוע.',
    qa: [
      ['ואם משהו לא יוצא?', g('אני מנסה שוב 3 פעמים. אם עדיין לא, תקבל התראה, ואפשר לנסות שוב מכאן.', 'אני מנסה שוב 3 פעמים. אם עדיין לא, תקבלי התראה, ואפשר לנסות שוב מכאן.')],
      ['למה הביו כאן?', 'כי מי שראה פוסט ונכנס לפרופיל, קורא את הביו. הוא צריך להבין תוך שנייה מה יקבל ומה לעשות עכשיו.'],
      ['אפשר לפרסם לבד?', 'כן. כל פריט נכנס ליומן עם תזכורת, טקסט להעתקה וקבצים להורדה. "פרסמתי" מסמן אותו כפורסם.'],
    ],
  },
  done: {
    title: 'השבוע מוכן',
    what: 'שלושת הפריטים בלוח, והפלייר בקבצים.',
    see: 'הביו לאינסטגרם, משפט המסר, "שבוע התוכן שלך" כ-PDF, וההכנה של השבוע הבא.',
    why: 'תוכן עובד כשממשיכים. מי שמפרסם שבוע אחרי שבוע, רואה את זה מצטבר.',
    qa: [
      ['מה קורה בשבוע הבא?', 'אני מציע 3 נושאים חדשים, לפי מה שעבד ומה שלידים שאלו. עם "להכין לבד", טיוטה מחכה ביום ראשון, ושום דבר לא יוצא בלי אישור.'],
      ['כמה שבועות זה ממשיך?', 'עד 4 שבועות ברצף. בסוף מקבלים סיכום של מה שעבד.'],
      ['מה זה צמיחת עוקבים?', 'תוכנה שעוקבת אחרי אנשים מהקהל של עמודים דומים, ואחרי 10 ימים מורידה את המעקב. היא לא חובה כדי לסיים את השלב.'],
    ],
  },
};

// The explanation for a screen. An item screen is explained by its format (post, carousel or
// reel), since the formats change from week to week; the topics differ after the first week.
export const explainOf = (screen, { format, weekMode } = {}) =>
  screen === 'topics' && weekMode ? WEEK_TOPICS : /^item\d$/.test(screen) ? EXPLAIN[format] : EXPLAIN[screen];

// The button in the top bar: a question mark. The tooltip says who explains. It tells the
// page to open the shark's note (main.js listens).
export function ExplainButton({ class: cls = '' }) {
  return html`<span class=${cx('group relative inline-flex shrink-0', cls)}>
    <button type="button" onClick=${(e) => (e.currentTarget.blur(), window.dispatchEvent(new CustomEvent('fb:explain')))} aria-label="הסבר מהכריש על המסך הזה" class="no-print grid h-10 w-10 place-items-center rounded-full bg-brand-50 font-display text-[22px] font-black leading-none text-brand-600 ring-[1.5px] ring-brand-300 transition hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:bg-brand-600 focus-visible:text-white cursor-pointer">?</button>
    <span role="tooltip" class="pointer-events-none absolute end-0 top-[calc(100%+8px)] z-30 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[13px] font-bold text-white shadow-lg group-hover:block group-focus-within:block">הסבר מהכריש על המסך הזה</span>
  </span>`;
}

// The inside of the shark's note: the explanation, then the chat.
export function SharkTalk({ ex }) {
  const [chat, setChat] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  useEffect(() => list.current?.scrollTo(0, 1e6), [msgs.length, busy]);
  const asked = new Set(msgs.filter((m) => m.me).map((m) => m.text));
  const send = async (q) => {
    q = q.trim();
    if (!q || busy) return;
    setText('');
    setMsgs((m) => [...m, { me: true, text: q }]);
    setBusy(true);
    const ready = ex.qa.find(([k]) => k === q);
    await new Promise((r) => setTimeout(r, ready ? 500 : 400));
    const reply = ready ? ready[1] : 'במוקאפ אני עונה על השאלות המוכנות. במוצר אפשר לשאול אותי כל דבר על השלב, ואני עונה לפי הנתונים של העסק שלך.';
    setMsgs((m) => [...m, { me: false, text: reply }]);
    setBusy(false);
  };

  if (!chat)
    return html`<div class="text-[15px] leading-relaxed">
      <p class="mb-2 font-display text-[17px] font-bold text-brand-900">${ex.title}</p>
      <p>${ex.what}</p>
      <p class="mt-1.5 text-muted">${ex.see}</p>
      <p class="mt-2 rounded-xl bg-brand-50 px-3 py-2 font-semibold text-brand-900">${ex.why}</p>
      <button type="button" onClick=${() => setChat(true)} class="mt-3 inline-flex items-center gap-1.5 text-[15px] font-bold text-brand-600 hover:underline cursor-pointer"><${Icon} name="message-circle" size=${16} />לשאול את הכריש</button>
    </div>`;

  return html`<div class="text-[15px]">
    <button type="button" onClick=${() => setChat(false)} class="mb-2 inline-flex items-center gap-1 text-[13px] font-bold text-muted hover:text-ink cursor-pointer"><${Icon} name="arrow-right" size=${14} />חזרה להסבר</button>
    <div ref=${list} class="thin-scroll flex max-h-[240px] flex-col gap-2 overflow-y-auto">
      ${msgs.length === 0 && html`<p class="text-muted">${g('מה תרצה לדעת על', 'מה תרצי לדעת על')} "${ex.title}"?</p>`}
      ${msgs.map((m, i) => html`<p key=${i} class=${cx('max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 leading-snug', m.me ? 'self-start rounded-ss-md bg-brand-600 text-white' : 'self-end rounded-se-md bg-canvas ring-1 ring-line')}>${m.text}</p>`)}
      ${busy && html`<p class="self-end rounded-2xl bg-canvas px-3 py-2 text-muted ring-1 ring-line">הכריש כותב...</p>`}
    </div>
    ${ex.qa.some(([q]) => !asked.has(q)) && html`<div class="mt-2.5 flex flex-wrap gap-1.5">${ex.qa.filter(([q]) => !asked.has(q)).map(([q]) => html`<button key=${q} type="button" onClick=${() => send(q)} class="rounded-full bg-white px-2.5 py-1 text-start text-[13px] font-semibold text-brand-600 ring-1 ring-brand-200 hover:bg-brand-50 cursor-pointer">${q}</button>`)}</div>`}
    <form class="mt-2.5 flex gap-1.5" onSubmit=${(e) => (e.preventDefault(), send(text))}>
      <input value=${text} onInput=${(e) => setText(e.target.value)} onKeyDown=${(e) => e.stopPropagation()} placeholder="לשאול על השלב..." aria-label="שאלה לכריש" class="h-10 min-w-0 flex-1 rounded-xl bg-white px-3 text-[15px] ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-brand-300" />
      <button type="submit" disabled=${!text.trim() || busy} aria-label="לשלוח" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-40 cursor-pointer"><${Icon} name="send" size=${17} /></button>
    </form>
  </div>`;
}
