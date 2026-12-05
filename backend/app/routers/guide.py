"""Private, server-side version of the Mela app-use guide.

Questions are matched against the same curated topics as the phone prototype. They are never
stored, logged, or sent to an outside AI service.
"""
import re

from fastapi import APIRouter

from app.models import GuideAskIn

router = APIRouter(prefix="/api/guide", tags=["AI guide (Dagi)"])

_DANGER = re.compile(
    r"danger|hit|hurt|attack|kill|rape|beat|threat|scared|afraid|help me|emergency|abuse|follow",
    re.IGNORECASE,
)
_URGENT = [
    "If you are in danger now:",
    "• Hold the red SOS button on Home for 3 seconds. Mela goes back to the calculator, records sound for 3 minutes and sends it to the police and EWLA.",
    "• Coming soon: 731, a number to call from any phone when you can't open the app. Not working yet.",
    "• You can also call the police on 991, or the GBV line 7711 (free).",
]
_FALLBACK = [
    "I'm a guide for using Mela. I can explain how to open it, save evidence, SOS, 731, reports to EWLA, Check-in, Navigate and where to get help.",
    "Try one of the questions below.",
]
_LANGUAGE_NOTICES = {
    "am": "ለጊዜው መልሶቹ በእንግሊዝኛ ናቸው።",
    "om": "Ammaaf deebiin Afaan Ingiliziin.",
    "ti": "ንሕጂ መልስታት ብእንግሊዝኛ እዮም።",
}

# Keep these curated answers in sync with frontend/src/guide/answers.js.
_TOPICS = [
    (r"open|enter|calculator|find (the )?app|get in|start", 1, [
        "Mela looks like a calculator.",
        "• Hold + for 1 second, or tap + three times quickly.",
        "• Type your PIN, then press =.",
        "While you use it, Mela asks for your PIN again every 3 minutes, in the middle of the screen. This keeps you safe if someone takes the phone. Type it within 30 seconds, or Mela closes.",
        "Don't forget your PIN. Choose one you will remember. If you do forget it, only your recovery code can set a new one.",
    ]),
    (r"close|exit|leave|quit|quick|fast|hide|someone (is )?coming|see(s|ing)? my (phone|screen)|panic", 2, [
        "If someone comes, you can hide Mela in one second. Any of these goes straight back to the calculator and locks Mela:",
        "• Tap ✕ at the top right.",
        "• Press the Back button.",
        "• Shake the phone.",
        "• Turn the screen off.",
        "Mela also closes by itself: after 1 minute without touching it, and when it asks for your PIN in the middle and no one types it within 30 seconds.",
        "Nothing is lost: everything you saved stays locked with your PIN.",
    ]),
    (r"photo|picture|camera|video|voice|record|audio|evidence|save|note|gallery|capture", 1, [
        'On Home, under "Save evidence", tap Photo, Video, Voice or Note. It saves by itself, locked with your PIN.',
        '• Already have a photo in your gallery? Tap "Add from gallery". Mela keeps a locked copy; you can then delete it from your gallery.',
        '• Your files are in "My files" on Home. Tap it and type your PIN to see them.',
    ]),
    (r"delete|remove|trash|erase", 3, [
        'Open "My files", then tap the small trash icon on the file and type your PIN.',
        "Deleted files cannot be brought back.",
    ]),
    (r"sos|alarm|alert|red button|record.*police", 1, [
        "Hold SOS on Home for 3 seconds.",
        "• Mela goes back to the calculator so no one sees it.",
        "• It records sound for 3 minutes and sends it with your location to the police and EWLA.",
        "• To stop, open Mela and choose: send now, keep recording, or don't send (needs your PIN).",
    ]),
    (r"731|short code|can'?t speak|cannot speak|silent|call code", 1, [
        "731 is coming soon. It does not work yet. When it does, it is for when you can't open the app or can't speak.",
        "• You will call 731 from any phone. No one answers and you do not need to talk.",
        "• Like SOS, it will record sound for 3 minutes and send it to the police and EWLA.",
    ]),
    (r"report|ewla|lawyer|legal|court|send|case", 1, [
        "Reports go only to EWLA (Ethiopian Women Lawyers Association). The police do not get your report.",
        "• EWLA gives women free legal help: advice, a lawyer and support in court.",
        '• Tap "Report to EWLA" on Home or open the Report tab, choose the files to attach, write what happened if you want, and send.',
        "• After sending you can add a phone number if you want EWLA to call you. This is optional.",
        "• EWLA: +251 11 550 8394. Head office: Bulgaria Mazoria, behind St. Michael Church, Addis Ababa.",
    ]),
    (r"my reports|withdraw|status|sent|offline|saved on this phone", 1, [
        'On the Report tab, tap "My reports" and type your PIN.',
        '• "Saved on this phone" means it will be sent when you have internet.',
        "• To take a report back, tap the trash icon and type your PIN.",
    ]),
    (r"check.?in|timer|trip|contact|late|arrive|safe home", 1, [
        "Use Check-in when you go somewhere and want someone to know.",
        "• Add the people to tell, and choose how long (30 min to 3 hours, or your own time).",
        "• If you don't check in before the time ends, an SMS goes to your contacts and the police with your last known place.",
        "• When you are safe, tap 'I'm OK: check in' and type your PIN.",
    ]),
    (r"navigate|route|walk|way|direction|map|road|go to", 1, [
        "Open Navigate.",
        "• Start from your location or another place, then search where you are going.",
        '• Tap "Find walking routes", pick one and tap Navigate. Mela shows each turn.',
    ]),
    (r"near|hospital|clinic|health|police station|place|72|pregnan|hiv|pep|medicine", 1, [
        'Open Help and look at "Where to get help". It shows real hospitals, health centres and police stations near you, nearest first, with a Call button when a number is listed.',
        "• Hurt or attacked in the last 72 hours? Go to a midwife or health centre first. Medicine taken within 72 hours can prevent HIV and pregnancy.",
    ]),
    (r"emergency pin|duress|force|second pin|fake pin", 1, [
        "The emergency PIN is a second PIN you choose when you first set up Mela.",
        "• If someone forces you to open Mela, type it instead of your PIN.",
        "• Mela opens an empty page and silently sends an alert.",
    ]),
    (r"forgot|forget|lost.*pin|reset|change.*pin|recovery|pin", 1, [
        "Use your 16-digit recovery code (you saw it when you first set up Mela):",
        "• On the calculator, hold + (or tap it 3 times), type the 16-digit code, then press =.",
        "• Choose a new PIN. All your files stay.",
        "No code? Try the PINs you might have used. After 5 wrong tries, wait 5 minutes.",
        "Without the PIN or the code, no one can open the files on this phone, not even Mela. Reports you already sent are safe with EWLA (+251 11 550 8394).",
        "Lost your code but still know your PIN? Open Settings and make a new recovery code.",
    ]),
    (r"privacy|private|safe|see|secret|who knows|server|data|spy|husband|partner", 1, [
        "Your files stay on this phone, locked with your PIN.",
        "• Nothing leaves the phone unless you send a report, use SOS, or start a Check-in.",
        "• This guide does not send your question to an outside AI service or keep it.",
    ]),
    (r"language|amharic|oromo|tigrinya|english|አማርኛ", 1, [
        "Tap the gear icon at the top (Settings) and choose your language.",
    ]),
]
def _answer(question: str, lang: str) -> list[str]:
    text = question.strip()
    if not text:
        answer = _FALLBACK
    elif _DANGER.search(text):
        answer = _URGENT
    else:
        best_score = 0
        answer = None
        for pattern, weight, lines in _TOPICS:
            hits = len(re.findall(pattern, text, flags=re.IGNORECASE))
            score = hits * 2 * weight
            if score > best_score:
                best_score, answer = score, lines
        if answer is None:
            answer = _FALLBACK

    notice = _LANGUAGE_NOTICES.get(lang)
    return [notice, *answer] if notice else list(answer)


@router.post("/ask")
def ask(body: GuideAskIn):
    return {"answer": _answer(body.question, body.lang)}
