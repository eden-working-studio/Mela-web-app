"""The JSON bodies the app sends, exactly as in docs/BACKEND.md §3.

They match what frontend/src already sends today. Unknown extra fields are ignored (not an error),
so a small change in the app never makes the server refuse her report.
Change a model only together with the front end, and say so in the pull request.
"""
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class Body(BaseModel):
    model_config = ConfigDict(extra="ignore")


class Location(Body):
    lat: float
    lng: float
    accuracy: Optional[float] = None  # metres


# ---------- Alerts (Turkeet) — docs/BACKEND.md §3.1 ----------

AlertSource = Literal["sos", "duress_pin", "duress_pin_files", "duress_pin_recheck"]


class AlertIn(Body):
    id: Optional[str] = None  # only SOS sends one (so it can be cancelled); otherwise make one
    source: AlertSource
    deviceId: Optional[str] = None
    location: Optional[Location] = None
    at: str


class AlertCancelIn(Body):
    id: str
    at: str


# ---------- Reports (Tsio) — docs/BACKEND.md §3.2 ----------

class ReportItem(Body):
    id: str
    type: Literal["photo", "audio", "video", "note"]
    mime: Optional[str] = None
    note: Optional[str] = ""
    capturedAt: Optional[str] = None
    timeZone: Optional[str] = None
    location: Optional[Location] = None
    sha256: Optional[str] = None
    size: Optional[int] = None
    imported: Optional[str] = None


class Contact(Body):
    method: Literal["call", "sms", "visit", "app"] = "app"
    phone: Optional[str] = ""
    safeTime: Optional[str] = "anytime"
    visitDate: Optional[str] = ""  # YYYY-MM-DD
    codeWord: Optional[str] = ""


class ReportIn(Body):
    id: str
    createdAt: str
    receivers: list[Literal["ewla", "police"]] = Field(min_length=1)
    description: str = ""
    items: list[ReportItem] = []
    contact: Optional[Contact] = None
    deviceId: Optional[str] = None


class ReportContactIn(Body):
    contact: Contact


# ---------- Check-in (Eden) — docs/BACKEND.md §3.4 ----------

class TripContact(Body):
    name: str = ""
    phone: str


class TripIn(Body):
    id: str
    mode: Literal["car", "place"]
    plate: Optional[str] = ""
    colour: Optional[str] = ""
    vehicleType: Optional[str] = ""  # vtTaxi | vtRide | vtBajaj | vtBus | vtOther
    place: Optional[str] = ""
    person: Optional[str] = ""
    note: Optional[str] = ""
    contacts: list[TripContact] = []
    minutes: int
    startedAt: str
    deadlineAt: str
    location: Optional[Location] = None
    lang: Literal["en", "am", "om", "ti"] = "en"  # language of the SMS
    myName: Optional[str] = ""  # optional: the name her contacts know her by (SMS only; cut to 40 letters)
    myPhone: Optional[str] = ""  # optional: her number, so they can call her (cut to 20)
    deviceId: Optional[str] = None


class TripExtendIn(Body):
    deadlineAt: str  # the NEW deadline (absolute, so receiving it twice changes nothing)
    minutes: Optional[int] = None  # for information only


class TripLocationIn(Body):
    location: Location


class TripCancelIn(Body):
    duress: bool = False  # True = she typed the emergency PIN: send the SMS now
    location: Optional[Location] = None
    at: Optional[str] = None


# ---------- AI guide (Dagi) — new ----------

class GuideAskIn(Body):
    question: str = Field(max_length=500)
    lang: Literal["en", "am", "om", "ti"] = "en"
