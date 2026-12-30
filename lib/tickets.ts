/** Ticket là một chuỗi email khách gửi vào hộp thư. Giờ ở dạng ISO đầy đủ. */
export type Ticket = { id: string; contact: string; email: string; subject: string; opened: string };
export type Mail = { id: string; name: string; email: string; to: string; at: string; body: string };
/** `off`: chưa nối hộp thư. `expired`: hết quyền. `error`: hộp thư không trả lời. */
export type Unavailable = { state: "off" | "expired" | "error" };
export type TicketPage = { state: "ready"; mailbox: string; tickets: Ticket[]; next: string | null } | Unavailable;
export type Thread = { state: "ready"; subject: string; mails: Mail[] } | { state: "missing" } | Unavailable;
