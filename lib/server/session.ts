import "server-only";

/* Một tài khoản chung cho mọi người xem (chốt 31/12/2026): không đăng nhập, không cookie.
 * Đây là `user_id` ở Composio; ai mở app cũng đọc, nối và ngắt được các nguồn của nó. */
export const USER_ID = process.env.CASETRAIL_USER_ID || "admin";
