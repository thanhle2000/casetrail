# Kế hoạch Casetrail

Giữ câu chuyện, quyết định và việc đang làm. Chi tiết từng tính năng ở `docs/specs/`.

## 1. Sản phẩm

**Người dùng:** trưởng nhóm Customer Success vừa nhận khiếu nại và phải trả lời khách trong ngày.
**Việc duy nhất:** chọn một ticket chưa đóng → app tìm lịch sử liên quan → nguyên nhân có dẫn chứng và bản nháp trả lời.
**Hạn nộp:** 23:59 ngày 06/01/2027 (giờ TP.HCM). Cần link app mở được không cần đăng nhập và repo GitHub công khai. Nộp một lần.

## 2. Câu chuyện

| Mã | Câu chuyện | Trạng thái | Spec |
|---|---|---|---|
| US-01 | Là CS, tôi muốn chọn một ticket khách đang khiếu nại và thấy điều gì đã xảy ra, vì sao, kèm câu gốc | Đang làm | [dieu-tra](specs/dieu-tra.md) |
| US-02 | Là CS, tôi muốn thấy đã hứa gì với khách và lời hứa nào bị trễ hay bỏ quên | Đang làm | [dieu-tra](specs/dieu-tra.md) |
| US-03 | Là CS, tôi muốn có bản nháp trả lời khách dựa trên bằng chứng để sửa và sao chép | Đang làm | [dieu-tra](specs/dieu-tra.md) |
| US-04 | Là CS, tôi muốn nối các nền tảng tôi đang dùng, chỉ cho quyền đọc và ngắt được bất cứ lúc nào | Đang làm | [dieu-tra](specs/dieu-tra.md) |
| US-05 | Là người chấm, tôi muốn mở link là xem được ngay một vụ mẫu trên dữ liệu của công ty demo | Đang làm | [dieu-tra](specs/dieu-tra.md) |

## 3. Quyết định

| Ngày | Quyết định | Lý do |
|---|---|---|
| 28/12/2026 | Màu theo `ai-workspace`, bỏ mascot | Chủ dự án yêu cầu |
| 28/12/2026 | Làm theo SLC, nối dữ liệu thật từ nền tảng CS hay dùng | Chủ dự án yêu cầu |
| 28/12/2026 | Theo nguyên tắc xây dựng app của `ai-office` (đã rút gọn trong `CLAUDE.md`) | Chủ dự án yêu cầu |
| 28/12/2026 | Toàn bộ chữ trên giao diện, dữ liệu mẫu, bản nháp trả lời và README bằng **tiếng Anh**; tài liệu nội bộ trong `docs/` giữ tiếng Việt | Đề bài và cổng nộp bằng tiếng Anh; chủ dự án chọn |
| 30/12/2026 | Trả lời khách ngay trong app qua nút "Reply"; chỉ người dùng bấm Send mới gửi (trước đó: chỉ soạn nháp) | Chủ dự án chọn, giống Zendesk |
| 28/12/2026 | Nối **Zendesk, Gmail, Slack, Jira qua Composio**; dùng tài khoản demo riêng, không dùng tài khoản thật | Đủ ticket, email, chat và nguyên nhân kỹ thuật; không phải tự đăng ký app OAuth với từng nền tảng; chủ dự án chọn |
| 31/12/2026 | **Một tài khoản chung**, không phiên riêng: ai mở link cũng thấy, nối và ngắt được; có cảnh báo ở hộp Connect | Chủ dự án chọn để người chấm mở là thấy ngay và tự nối được; chấp nhận dữ liệu nối vào là công khai |
| 31/12/2026 | Kết quả điều tra **lưu không thời hạn**, chỉ mất khi người dùng xóa (bỏ tự xóa sau 7 ngày) | Chủ dự án chọn |
| 31/12/2026 | Hiện đủ nút của thiết kế; phần chưa làm bấm vào báo lỗi. Trước khi nộp phải làm thật hoặc gỡ | Chủ dự án muốn thấy app có những tính năng nào |
| 28/12/2026 | Kết quả điều tra **lưu ở cơ sở dữ liệu**, gắn với phiên của người xem, tự xóa khi hết hạn (phần phiên và hết hạn đã thay ngày 31/12) | Chủ dự án chọn (thay đề xuất chỉ lưu trong trình duyệt) |
| 28/12/2026 | AI qua **OpenRouter, chỉ nơi không lưu và không huấn luyện bằng dữ liệu**. Claude chấm điểm các model trên vụ mẫu, **chủ dự án chọn model** | Dữ liệu là email, ticket, chat của khách; chủ dự án chọn |
| 28/12/2026 | Thiết kế **toàn bộ giao diện bấm thử được trước**, dùng dữ liệu mẫu, rồi mới làm tính năng | Chủ dự án yêu cầu |
| 29/12/2026 | Cột ticket **đa nền tảng**: Zendesk, Intercom, HubSpot, có chọn nền tảng và bộ lọc | Đội CS nhận ticket ở nhiều hệ thống; chủ dự án yêu cầu |
| 29/12/2026 | Danh sách lấy **mọi ticket chưa đóng**, không dựa vào tag `escalated` | Nhiều đội không gắn tag nên sẽ bỏ sót; chủ dự án yêu cầu |
| 29/12/2026 | Ticket đến từ **email (Gmail, Outlook)**, mỗi chuỗi email của khách là một ticket; Zendesk, Intercom, HubSpot, Slack, Jira là nguồn điều tra (thay hai dòng về Zendesk làm nơi nhận ticket) | Chủ dự án yêu cầu |
| 29/12/2026 | Ticket email đóng bằng **nút bấm**, mở lại được; chỉ ghi trong app, không sửa hộp thư | Chủ dự án chọn |
| 31/12/2026 | Tên app là **Casetrail**, logo hồ sơ vụ việc (trước: The Investigator); tên repo giữ nguyên, địa chỉ live là https://casetrail.vercel.app; app Google OAuth đã chuyển In production (chưa xác minh, tối đa 100 người) | Chủ dự án chọn |
| 31/12/2026 | Màn ticket **bỏ dữ liệu mẫu, đọc Gmail thật**; phần điều tra hiện lại khi làm được thật | Chủ dự án yêu cầu |
| 31/12/2026 | Trang Sources **bỏ tài khoản mẫu, nối thật** qua Composio; xóa dữ liệu chỉ ở menu avatar | Chủ dự án yêu cầu |
| 30/12/2026 | Đổi **Zendesk sang HubSpot** làm nguồn ticket cũ (thay chữ Zendesk ở các dòng trước) | Zendesk khó dùng, tài khoản demo bị khóa; HubSpot miễn phí lâu dài và nhập được ngày cũ; chủ dự án chọn |
| 30/12/2026 | Làm thật **Gmail, Zendesk, Slack, Jira**; gỡ Outlook, Intercom, HubSpot, còn giờ ngày 04/01 mới thêm | Kịp hạn; chủ dự án duyệt |
| 30/12/2026 | **Không gửi thư** (thay quyết định trả lời trong app cùng ngày): sửa, sao chép, mở chuỗi thư trong Gmail | Không phải xin quyền gửi, app công khai không bị lợi dụng; chủ dự án duyệt |
| 01/01/2027 | **Gửi thư trả lời trong app** như thiết kế ban đầu (thay "Không gửi thư"), đủ CC và đính kèm, không chặn người nhận | Chủ dự án chốt, đã biết app công khai nên ai có link cũng gửi được |
| 30/12/2026 | Người chấm **không phải nối gì**: tài khoản demo nối sẵn ở máy chủ, có bản lưu | Mở link là xem được; chủ dự án duyệt |

## 4. Đang làm

- 02/01: lớp chắn câu lệnh cài cho bước điều tra, bản nháp và khung chat (cảnh báo, từ chối câu ngoài lề); đã thử ở máy chủ dự án. Chi tiết trong [dieu-tra](specs/dieu-tra.md).
- 01/01: chat bản gọn, Ask AI to find it, Leave out, lọc điều tra, Feedback gửi thật (3 lần/ngày/người); đã thử ở máy chủ dự án, chưa thử điện thoại và bàn phím.
- 31/12 (việc của 02/01, làm sớm): tìm lịch sử liên quan và bước AI (DeepSeek Flash, chủ dự án chọn) đã chạy ở bản live (commit `9827f34`, đã thử vụ Pellworth). Lưu kết quả (không tự hết hạn) chạy ở máy chủ dự án, chưa commit. Còn: bản lưu khi nguồn hỏng.
- 31/12: đã tạo project Supabase `casetrail` và bốn bảng (RLS, trần lượt, tự xóa). Đóng / mở lại ticket đã chạy ở máy chủ dự án. Còn: `SUPABASE_SECRET_KEY` trên Vercel; lưu kết quả điều tra.

- US-01 đến US-05: chủ dự án duyệt kế hoạch 30/12/2026, đang làm việc ngày 30/12: đã có repo công khai và bản giao diện tại https://casetrail.vercel.app (tự deploy khi push `main`); còn nối thử bốn nguồn (Gmail, HubSpot, Slack, Jira). Dữ liệu demo sinh bằng `node scripts/seed.mjs` vào `seed/`; theo hồ sơ [demo](demo.md) đã duyệt 30/12; Slack (57 tin, workspace Tidewire) và Jira (24 issue) và HubSpot (22 ticket) đã nhập; Gmail chờ hộp demo. 31/12: trang Sources nối, ngắt, xóa thật (đã thử tới trang đăng nhập Google, chưa cấp quyền tài khoản nào); màn ticket đã viết phần đọc Gmail nhưng **chưa chạy với hộp thư thật nào**; còn: hộp Gmail demo, đặt biến Composio trên Vercel, xác minh callback, trần số lượt nối, tự xóa kết nối sau 7 ngày. Đề xuất nằm trong [dieu-tra](specs/dieu-tra.md).
- **Giao diện bấm thử** (29/12/2026): xong bản đầu, đã thu còn bốn nguồn và bỏ gửi thư (30/12/2026). Hai khu vực: Cases (danh sách và vụ đang mở) và Sources. Chưa nối nguồn, AI hay cơ sở dữ liệu; mọi thay đổi nằm trong bộ nhớ trình duyệt (`components/preview-store.tsx`), tải lại trang là về như đầu. Đã bỏ nút Preview (30/12/2026); mã cho màn trống, đang tải, lỗi và hết lượt vẫn còn, chờ nối với tình huống thật.

### Kế hoạch dev (30/12/2026) — ĐÃ DUYỆT

Mốc: nộp trong ngày 06/01, không để tới tối. Rủi ro lớn làm trước.

| Ngày | Việc | Xong khi | Cần chủ dự án |
|---|---|---|---|
| 30/12 | Commit đầu, repo GitHub công khai, deploy Vercel bản giao diện. Nối thử Gmail, Slack, HubSpot, Jira và đọc một bản ghi mỗi nguồn | Có link công khai; biết nguồn nào đọc được với quyền hiện tại | Bốn tài khoản demo, bấm cấp quyền |
| 31/12 | Bộ dữ liệu công ty demo có đáp án (ticket, email, chat, issue hư cấu), đưa lên bốn nguồn | 4 vụ: đủ bằng chứng, thiếu một nguồn, không kết luận được, chưa điều tra | Đăng dữ liệu (Composio chỉ có quyền đọc nên không đăng qua app được) |
| 01/01 | Phiên, bảng Supabase có RLS, nối và ngắt nguồn thật, danh sách ticket và chuỗi email từ Gmail | AC-3 phần kết nối, AC-6 phần hai phiên | Dự án Supabase |
| 02/01 | Tìm liên quan ở các nguồn, tiến độ theo nguồn, bản lưu khi nguồn hỏng | AC-5 | |
| 03/01 | Điều tra bằng AI, kiểm câu trích, trần lượt, lưu kết quả; chấm điểm model | AC-1, AC-2; bảng điểm | Khóa OpenRouter, chọn model |
| 04/01 | Xóa và tự hết hạn, khung chat (nếu kịp) | AC-6 | |
| 05/01 | Thử email cài lệnh, điện thoại, bàn phím, mở link ẩn danh, README. Khóa tính năng | AC-4; lint, build, tsc sạch | Quay video 2–3 phút (không bắt buộc) |
| 06/01 | Dự phòng và nộp | Đã nộp | Bấm nộp, số điện thoại |

**Phạm vi đã thu gọn (duyệt 30/12/2026):**
- Làm thật Gmail, HubSpot, Slack, Jira. Gỡ Outlook, Intercom, Zendesk khỏi giao diện; còn giờ ngày 04/01 mới thêm.
- Gửi thư trả lời trong app (chốt 01/01/2027), xem FR-9 ở đặc tả điều tra.
- Chat là việc cắt đầu tiên nếu trễ, cắt thì gỡ cả khung.
- Người xem mới thấy công ty demo, không cần nối gì (tài khoản demo nối sẵn ở máy chủ, có bản lưu).

**Rủi ro cần xử lý sớm:**
- **Thư demo trong Gmail.** Khách hư cấu dùng tên miền `.example.com` nên không gửi thư thật vào được. Đề xuất: một script chạy một lần chèn thư vào hộp demo bằng quyền ghi tạm (cấu hình Composio riêng), xong thì thu hồi. Chưa thử; thử ngay 30–31/12.
- **Dữ liệu HubSpot, Slack, Jira.** Claude soạn sẵn nội dung và tệp nhập; phần đăng làm cùng chủ dự án qua Chrome để không mất cả ngày gõ tay.
- **Tài khoản dùng thử hết hạn.** Người chấm có thể mở sau hạn nộp nhiều ngày; bản dùng thử của Slack Pro hết ngày 27/01/2027. Vụ mẫu và bản lưu phải chạy được khi mọi nguồn đã tắt.

## 5. Để sau

Freshdesk, Salesforce, Teams, Linear; tài khoản và làm việc nhóm; tự theo dõi ticket mới.
