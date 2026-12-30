const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Đọc giờ theo UTC để máy chủ và trình duyệt ra cùng một chữ. */
const parse = (at: string) => new Date(`${at}:00Z`);
export const ms = (at: string) => parse(at).getTime();
export const day = (at: string) => { const d = parse(at); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export const longDay = (at: string) => `${DAYS[parse(at).getUTCDay()]} ${day(at)}`;
export const time = (at: string) => at.slice(11);
