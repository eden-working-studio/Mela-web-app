// Mela's offline guide answers questions about using the app.
// Questions are processed on-device and are not saved or sent to a server.
// TODO(team): fluent-speaker review of Amharic, Afaan Oromoo, and Tigrinya answers.
import { GUIDE_LOCALES } from './locales.js';

// Words that mean she may be in danger now: answer with what to do first.
const DANGER = /danger|hit|hurt|attack|kill|rape|beat|threat|scared|afraid|help me|abuse|follow/i;

export const URGENT = {
  q: 'I am in danger',
  a: [
    'If you are in danger now:',
    '• Hold the red SOS button on Home for 3 seconds. Mela goes back to the calculator, records sound for 3 minutes and sends it to the police and EWLA.',
    '• Or tap 731 on Home or in Help. The screen says 731. No one answers and you do not need to talk.',
    '• You can also call the police on 991, or the GBV line 7711 (free).',
  ],
};

export const TOPICS = [
  {
    id: 'overview',
    q: 'How do I use Mela?',
    k: /how (can|do) (i|we) use mela|what can mela do|how does mela help/i,
    a: [
      'Mela helps you keep evidence private and find safety support. ',
      '• Save evidence on your phone, use SOS, send a report to EWLA, or set up Check-in.',
      '• Ask about any feature for step-by-step instructions.',
    ],
  },
  {
    id: 'open',
    q: 'How do I open Mela?',
    k: /open|enter|calculator|find (the )?app|get in|start/i,
    a: [
      'Mela looks like a calculator.',
      '• Hold + for 1 second, or tap + three times quickly.',
      '• Type your PIN, then press =.',
      'While you use it, Mela asks for your PIN again every 3 minutes, in the middle of the screen. This keeps you safe if someone takes the phone. Type it within 30 seconds, or Mela closes.',
      "Don't forget your PIN. Choose one you will remember. If you do forget it, only your recovery code can set a new one.",
    ],
  },
  {
    id: 'hide',
    q: 'How do I close Mela quickly?',
    k: /close|exit|leave|quit|quick|fast|hide|someone (is )?coming|see(s|ing)? my (phone|screen)|panic|ሰው.{0,32}(?:ቢመጣ|መጣ).{0,80}(?:መውጣት|ማምለጥ)/u,
    w: 2,
    a: [
      'If someone comes, you can hide Mela in one second. Any of these goes straight back to the calculator and locks Mela:',
      '• Tap ✕ at the top right.',
      '• Press the Back button.',
      '• Shake the phone.',
      '• Turn the screen off.',
      'Mela also closes by itself: after 1 minute without touching it, and when it asks for your PIN in the middle and no one types it within 30 seconds.',
      'Nothing is lost: everything you saved stays locked with your PIN.',
    ],
  },
  {
    id: 'save',
    q: 'How do I save a photo or recording?',
    k: /photo|picture|camera|video|voice|record|audio|evidence|save|note|gallery|capture/i,
    a: [
      'On Home, under "Save evidence", tap Photo, Video, Voice or Note. It saves by itself, locked with your PIN.',
      '• Already have a photo in your gallery? Tap "Add from gallery". Mela keeps a locked copy; you can then delete it from your gallery.',
      '• Your files are in "My files" on Home. Tap it and type your PIN to see them.',
    ],
  },
  {
    id: 'delete',
    q: 'How do I delete a file?',
    k: /delete|remove|trash|erase/i,
    w: 3, // "delete a photo" is about deleting, not saving
    a: [
      'Open "My files", then tap the small trash icon on the file and type your PIN.',
      'Deleted files cannot be brought back.',
    ],
  },
  {
    id: 'sos',
    q: 'What does SOS do?',
    k: /sos|alarm|alert|red button|record.*police/i,
    a: [
      'Hold SOS on Home for 3 seconds.',
      '• Mela returns to the calculator and sends a silent alert with your location to the police and EWLA.',
      '• It records sound for 3 minutes. The recording stays on this phone until file upload is built.',
      '• To stop, open Mela and choose: send now, keep recording, or don\'t send (needs your PIN).',
    ],
  },
  {
    id: 'silentLine',
    q: 'What is 731?',
    k: /731|short code|can'?t speak|cannot speak|silent|call code/i,
    a: [
      "731 is for when you can't speak. On Home and in Help the button says 731.",
      '• Tap it. No one answers and you do not need to talk.',
      '• Like SOS, it records sound for 3 minutes and sends it to the police and EWLA.',
    ],
  },
  {
    id: 'reportRecipient',
    q: 'Who gets my report?',
    k: /report|ewla|lawyer|legal|court|send|case|ኤውላ/i,
    a: [
      'Reports go only to EWLA (Ethiopian Women Lawyers Association). The police do not get your report.',
      '• EWLA gives women free legal help: advice, a lawyer and support in court.',
      '• Tap "Report to EWLA" on Home or open the Report tab, choose the files to attach, write what happened if you want, and send.',
      '• File upload is not built yet. Your selected files stay on this phone; report details are sent to EWLA.',
      '• After sending you can add a phone number if you want EWLA to call you. This is optional.',
      '• EWLA: +251 11 550 8394. Head office: Bulgaria Mazoria, behind St. Michael Church, Addis Ababa.',
    ],
  },
  {
    id: 'reportStatus',
    q: 'Where are my reports?',
    k: /my reports|withdraw|status|sent|offline|saved on this phone/i,
    a: [
      'On the Report tab, tap "My reports" and type your PIN.',
      '• "Saved on this phone" means it will be sent when you have internet.',
      '• To take a report back, tap the trash icon and type your PIN.',
    ],
  },
  {
    id: 'checkIn',
    q: 'How does Check-in work?',
    k: /check.?in|timer|trip|contact|late|arrive|safe home/i,
    a: [
      'Use Check-in when you go somewhere and want someone to know.',
      '• Add the people to tell, and choose how long (30 min to 3 hours, or your own time).',
      "• If you don't check in before the time ends, an SMS goes to your contacts and the police with your last known place.",
      '• When you are safe, tap "I\'m OK: check in" and type your PIN.',
    ],
  },
  {
    id: 'navigate',
    q: 'How do I find a safe way to walk?',
    k: /navigate|route|walk|way|direction|map|road|go to/i,
    a: [
      'Open Navigate.',
      '• Start from your location or another place, then search where you are going.',
      '• Tap "Find walking routes", pick one and tap Navigate. Mela shows each turn.',
      '• Routes are currently a demo in a limited area; the safety data is invented and must not be relied on for real-world safety.',
    ],
  },
  {
    id: 'nearbyHelp',
    q: 'Where can I get help near me?',
    k: /near|hospital|clinic|health|police station|place|72|pregnan|hiv|pep|medicine/i,
    a: [
      'Open Help and look at "Where to get help". It shows real hospitals, health centres and police stations near you, nearest first, with a Call button when a number is listed.',
      '• Hurt or attacked in the last 72 hours? Go to a midwife or health centre first. Medicine taken within 72 hours can prevent HIV and pregnancy.',
    ],
  },
  {
    id: 'emergencyPin',
    q: 'What is the emergency PIN?',
    k: /emergency pin|duress|force|second pin|fake pin/i,
    a: [
      'The emergency PIN is a second PIN you choose when you first set up Mela.',
      '• If someone forces you to open Mela, type it instead of your PIN.',
      '• Mela opens an empty page and silently sends an alert.',
    ],
  },
  {
    id: 'recoverPin',
    q: 'I forgot my PIN',
    k: /forgot|forget|lost.*pin|reset|change.*pin|recovery|pin/i,
    a: [
      'Use your 16-digit recovery code (you saw it when you first set up Mela):',
      '• On the calculator, hold + (or tap it 3 times), type the 16-digit code, then press =.',
      '• Choose a new PIN. All your files stay.',
      'No code? Try the PINs you might have used. After 5 wrong tries, wait 5 minutes. If it keeps happening, the wait gets longer (up to 1 hour).',
      'Without the PIN or the code, no one can open the files on this phone, not even Mela. Reports you already sent are safe with EWLA (+251 11 550 8394).',
      'Lost your code but still know your PIN? Open Settings and make a new recovery code.',
    ],
  },
  {
    id: 'privacy',
    q: 'Who can see my things?',
    k: /privacy|private|safe|see|secret|who knows|server|data|spy|husband|partner/i,
    a: [
      'Your files stay on this phone, locked with your PIN.',
      '• Reports, SOS and Check-in send information to their recipients. Nearby-help search may send a rounded location to its map service.',
      '• This guide only reads your question here on the phone. It does not send or keep it.',
    ],
  },
  {
    id: 'language',
    q: 'How do I change the language?',
    k: /language|amharic|oromo|tigrinya|english|አማርኛ/i,
    a: ['Tap the gear icon at the top (Settings) and choose your language.'],
  },
];

export const STARTER_QUESTIONS = [
  { intent: 'open', question: 'How do I open Mela?', label: 'guideStarterOpen' },
  { intent: 'hide', question: 'How do I close Mela quickly?', label: 'guideStarterHide' },
  { intent: 'save', question: 'How do I save a photo or recording?', label: 'guideStarterSave' },
  { intent: 'sos', question: 'What does SOS do?', label: 'guideStarterSOS' },
  { intent: 'reportRecipient', question: 'Who gets my report?', label: 'guideStarterReport' },
  { intent: 'checkIn', question: 'How does Check-in work?', label: 'guideStarterCheckIn' },
  { intent: 'nearbyHelp', question: 'Where can I get help near me?', label: 'guideStarterHelp' },
  { intent: 'recoverPin', question: 'I forgot my PIN', label: 'guideStarterPin' },
];

export const STARTERS = STARTER_QUESTIONS.map(({ question }) => question);

const COMMON = new Set(['what', 'does', 'where', 'when', 'which', 'with', 'this', 'that', 'have', 'there', 'your', 'about', 'mela', 'want', 'should', 'could', 'would']);
const FALLBACK = [
  "I'm a guide for using Mela. I can explain how to open it, save evidence, SOS, 731, reports to EWLA, Check-in, Navigate and where to get help.",
  'Try one of the questions below.',
];

export function detectGuideLanguage(text, preferred = 'en') {
  const question = text.toLowerCase();
  const scoreHints = (hints) => hints.filter((hint) => question.includes(hint.toLowerCase())).length;

  if (/[\u1200-\u137f]/u.test(question)) {
    const amScore = localeLanguageScore(question, GUIDE_LOCALES.am);
    const tiScore = localeLanguageScore(question, GUIDE_LOCALES.ti);
    if (amScore > tiScore) return 'am';
    if (tiScore > amScore) return 'ti';
    return preferred === 'ti' ? 'ti' : 'am';
  }

  const omScore = scoreHints(GUIDE_LOCALES.om.hints);
  if (omScore) return 'om';
  if (/[a-z]/i.test(question)) return 'en';
  return GUIDE_LOCALES[preferred] ? preferred : 'en';
}

function normalize(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function localizedScore(question, terms = []) {
  const normalized = normalize(question);
  const words = new Set(normalized.split(/\s+/));
  return terms.reduce((score, term) => {
    const normalizedTerm = normalize(term);
    if (!normalizedTerm) return score;
    const matches = normalizedTerm.includes(' ')
      ? normalized.includes(normalizedTerm)
      : words.has(normalizedTerm);
    return score + (matches ? (normalizedTerm.includes(' ') ? 4 : 2) : 0);
  }, 0);
}

function localeLanguageScore(question, locale) {
  const topicTerms = Object.values(locale.topics).flatMap((topic) => topic.terms);
  return localizedScore(question, topicTerms) + locale.hints.filter((hint) => question.includes(hint.toLowerCase())).length * 2;
}

export function answerForIntent(intent, lang = 'en') {
  if (intent === 'urgent') return GUIDE_LOCALES[lang]?.urgent ?? URGENT.a;
  const localized = GUIDE_LOCALES[lang]?.topics[intent]?.answer;
  if (localized) return localized;
  return TOPICS.find((topic) => topic.id === intent)?.a ?? GUIDE_LOCALES[lang]?.fallback ?? FALLBACK;
}

export function isUrgentQuestion(text, lang = 'en') {
  const language = detectGuideLanguage(text, lang);
  if (language === 'en') return DANGER.test(text.trim());
  return GUIDE_LOCALES[language].dangerTerms.some((term) => normalize(text).includes(normalize(term)));
}

export function answer(text, preferredLanguage = 'en') {
  const t = text.trim();
  const lang = detectGuideLanguage(t, preferredLanguage);
  if (!t) return GUIDE_LOCALES[lang]?.fallback ?? FALLBACK;
  if (isUrgentQuestion(t, lang)) return answerForIntent('urgent', lang);
  if (lang !== 'en') {
    const topics = GUIDE_LOCALES[lang].topics;
    let best = null;
    let bestScore = 0;
    for (const topic of TOPICS) {
      const score = localizedScore(t, topics[topic.id]?.terms);
      if (score > bestScore) {
        best = topic;
        bestScore = score;
      }
    }
    return best ? answerForIntent(best.id, lang) : GUIDE_LOCALES[lang].fallback;
  }

  const exact = TOPICS.find((x) => x.q.toLowerCase() === t.toLowerCase());
  if (exact) return exact.a;
  const words = t.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && !COMMON.has(w));
  let best = null;
  let bestScore = 0;
  for (const x of TOPICS) {
    const hits = (t.match(new RegExp(x.k.source, 'gi')) || []).length * 2 * (x.w || 1);
    const score = hits + words.filter((w) => x.q.toLowerCase().includes(w)).length;
    if (score > bestScore) { best = x; bestScore = score; }
  }
  return best ? best.a : FALLBACK;
}
