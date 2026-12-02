// DEMO DATA: where to get help, by need. Names are generic and phone numbers are placeholders.
// TODO(team): replace with the real midwives, health centres, police stations and EWLA offices
// you partner with (name, area, location, phone). Later the backend serves this list.
// at = [lng, lat]
export const PLACES = {
  health: [
    { kind: 'midwife', name: { en: 'Mela midwife on call', am: 'የመላ አዋላጅ ነርስ' }, area: { en: 'Comes to you or meets you nearby', am: 'ወደ እርስዎ ትመጣለች' }, at: null, phone: '+251900000010' },
    { kind: 'healthCentre', name: { en: 'Arat Kilo Health Centre (demo)', am: 'አራት ኪሎ ጤና ጣቢያ (ማሳያ)' }, area: { en: 'Arat Kilo', am: 'አራት ኪሎ' }, at: [38.7642, 9.0336], phone: '+251900000011' },
    { kind: 'healthCentre', name: { en: 'Piassa Health Centre (demo)', am: 'ፒያሳ ጤና ጣቢያ (ማሳያ)' }, area: { en: 'Piassa', am: 'ፒያሳ' }, at: [38.7524, 9.0352], phone: '+251900000012' },
    { kind: 'hospital', name: { en: 'Referral Hospital, one-stop centre (demo)', am: 'ሪፈራል ሆስፒታል፣ የተቀናጀ አገልግሎት (ማሳያ)' }, area: { en: 'Lideta', am: 'ልደታ' }, at: [38.7468, 9.0196], phone: '+251900000013' },
  ],
  police: [
    { kind: 'policeStation', name: { en: 'Arat Kilo Police Station (demo)', am: 'አራት ኪሎ ፖሊስ ጣቢያ (ማሳያ)' }, area: { en: 'Arat Kilo', am: 'አራት ኪሎ' }, at: [38.7619, 9.0318], phone: '+251900000020' },
    { kind: 'policeStation', name: { en: 'Piassa Police Station (demo)', am: 'ፒያሳ ፖሊስ ጣቢያ (ማሳያ)' }, area: { en: 'Piassa', am: 'ፒያሳ' }, at: [38.7508, 9.0336], phone: '+251900000021' },
  ],
  legal: [
    { kind: 'legalOffice', name: { en: 'EWLA Legal Aid', am: 'EWLA የሕግ ድጋፍ' }, area: { en: 'Addis Ababa', am: 'አዲስ አበባ' }, at: null, phone: '+251115508394' }, // EWLA Legal Aid line (office location: TODO)
  ],
};

// Metres between two [lng, lat] points (good enough inside a city).
export function metres(a, b) {
  const x = (b[0] - a[0]) * 111_320 * Math.cos(((a[1] + b[1]) / 2) * (Math.PI / 180));
  const y = (b[1] - a[1]) * 110_540;
  return Math.hypot(x, y);
}
