/** Ticket là một chuỗi email khách gửi vào hộp thư. Giờ ở dạng ISO đầy đủ. */
export type Ticket = { id: string; contact: string; email: string; subject: string; preview: string; opened: string; /** Giờ thư gần nhất khách gửi vào chuỗi */ latest: string };
export type Mail = { id: string; name: string; email: string; to: string; cc: string; files: string[]; at: string; body: string };
/** `off`: chưa nối hộp thư. `expired`: hết quyền. `error`: hộp thư không trả lời. */
export type Unavailable = { state: "off" | "expired" | "error" };
/** `closed`: mã các chuỗi đã đóng; `null` là chưa đọc được cơ sở dữ liệu. */
export type TicketPage = { state: "ready"; mailbox: string; tickets: Ticket[]; next: string | null; closed: string[] | null } | Unavailable;
export type Thread = { state: "ready"; subject: string; mails: Mail[] } | { state: "missing" } | Unavailable;
