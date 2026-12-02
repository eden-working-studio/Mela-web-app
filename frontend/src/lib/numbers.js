// Every phone number the app dials, in one place.
// TODO(team): replace the placeholders before the demo.
export const POLICE = '991';
export const GBV_LINE = '7711';
export const HELP_LINE = '+251900000000'; // TODO: Mela's 24-hour line (people answer and talk with her)
export const SHORT_CODE = '731'; // TODO: the real short code that answers silently and records
export const EWLA_PHONE = '+251115508394'; // EWLA Legal Aid, as listed on the hackathon page

// Written the way people read and remember it.
export const pretty = (n) => (n.startsWith('+251') && n.length === 13 ? `+251 ${n.slice(4, 6)} ${n.slice(6, 9)} ${n.slice(9)}` : n);
