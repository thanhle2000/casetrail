# Điều tra sự cố

**Câu chuyện:** US-01 đến US-05. **Cập nhật:** 30/12/2026. **Trạng thái:** kế hoạch đã duyệt, đang dev; mới có giao diện dữ liệu mẫu.

## Đề xuất đang chờ

### Điều tra trên dữ liệu thật (28/12/2026) — ĐÃ DUYỆT

**Duyệt:** chủ dự án, 30/12/2026, kèm thu gọn: làm thật Gmail, Zendesk, Slack, Jira; không gửi thư; người chấm không phải nối gì. Cùng ngày chủ dự án đổi Zendesk sang HubSpot.

**Vì sao:** lịch sử một sự cố nằm rải ở ticket, email, chat nên mất nhiều ngày mới trả lời được khách.

**Yêu cầu tính năng**
- **FR-1. Open tickets.** Ticket đến từ hộp thư: **Gmail**. Mỗi chuỗi email khách gửi đến là một ticket (khách trả lời tiếp thì vẫn là ticket đó), tiêu đề là tiêu đề email. Một danh sách gộp (lọc theo đã hay chưa điều tra; tìm theo khách hoặc tiêu đề), không cần ai gắn tag; ticket nào cũng điều tra được. **Thư thành ticket:** chỉ chuỗi do địa chỉ ngoài công ty gửi đến; bỏ thư no-reply và bản tin. **Đóng ticket:** bằng nút "Close ticket" ở vụ đang mở; ticket rời danh sách, xem lại ở bộ lọc Status: Closed và mở lại bằng "Reopen". Đóng chỉ ghi trong app (mã chuỗi email), không sửa gì ở hộp thư. Khách viết tiếp vào chuỗi đã đóng thì ticket tự mở lại (đã chốt 29/12/2026). Xếp theo ngày tạo, mới nhất ở trên. Email không có hạn trả lời nên app không hiện hạn và không lọc theo hạn. Đọc lại khi mở app, không có nút làm mới, tải theo từng trang, không chép cả hộp thư về và không lưu danh sách. Mở app là thấy ngay ticket của công ty demo.
- **FR-2. Tìm liên quan.** App tìm ở các nguồn đã nối theo tên miền email của khách, tên khách, kênh Slack và khoảng thời gian; cho thấy đã tìm ở đâu, được gì; người dùng bỏ mục sai hoặc thêm mục thiếu.
- **FR-3. Dòng thời gian.** Gộp mọi nguồn theo thời gian. Mỗi mốc có câu trích và link mở bản gốc.
- **FR-4. Nguyên nhân.** Câu trả lời ngắn ở trên cùng, tách rõ điều có dẫn chứng, suy luận và điều chưa biết (kèm nên hỏi ai).
- **FR-5. Lời hứa.** Ai hứa, với ai, hạn nào, kết quả: đúng hạn, trễ, bỏ quên, chưa rõ.
- **FR-6. Bản nháp.** Bản trả lời khách sửa và sao chép được, không để lộ trao đổi nội bộ. **App không gửi thư:** người dùng trả lời từ hộp thư của mình. Khi nối Gmail thật, thêm lối mở đúng chuỗi thư trong Gmail (dữ liệu mẫu không có chuỗi thật nên chưa có nút).
- **FR-7. Sources.** Bốn nguồn qua Composio: Gmail (hộp thư nhận ticket; cũng được tìm email cũ) và nguồn điều tra HubSpot, Slack, Jira. Nối, xem trạng thái và ngắt từng nguồn. **Trang Sources (31/12/2026):** nối thật qua trang cấp quyền của Composio, không còn tài khoản mẫu; mỗi nguồn chỉ có ba trạng thái Connected, Not connected, Sign in again, đọc từ Composio theo mã phiên (cookie httpOnly, 7 ngày, gia hạn khi bấm Connect). Ngắt hay xóa dữ liệu đều thu hồi quyền ở nền tảng gốc. "Delete my data", "Sign out" và mục "Privacy" (app làm gì với dữ liệu) nằm trong menu avatar, không nằm ở trang này. **Trang `/privacy` (31/12/2026):** công khai, không cần kết nối; Google đòi có trang này để chuyển app OAuth sang In production. Chỉ ghi điều app đang làm thật; thêm AI hay lưu trữ thì sửa trang trong cùng commit. **Gmail:** dùng ứng dụng OAuth riêng của dự án (ứng dụng dùng chung của Composio bị Google chặn), chỉ xin `gmail.readonly` và địa chỉ email.

**Màn ticket (31/12/2026):** bỏ dữ liệu mẫu, đọc thật từ Gmail qua proxy của Composio, chỉ lệnh GET (profile, threads). Mỗi lần 8 chuỗi trong inbox, có "Load more"; ô tìm chỉ lọc phần đã tải. Mở ticket thấy cả chuỗi email dạng chữ thường và nút "Open in Gmail". Tạm gỡ cho tới khi có phần tương ứng: nút Investigate, kết quả điều tra, khung chat, Close/Reopen và bộ lọc (cần chỗ lưu), Reply. Thành phần giao diện của các phần đó còn trong mã, chưa được dựng. Thanh trên, tìm kiếm, thông báo và menu avatar cũng dùng dữ liệu thật. **Còn mở:** (1) người chấm chưa nối gì thì xem gì; (2) chưa xác minh người bấm cấp quyền đúng là chủ phiên: ai đó có thể gửi đường dẫn cấp quyền của phiên mình cho người khác. Phải bật bước xác minh callback của Composio trước khi nộp.
- **FR-8. Lưu và xóa.** Kết quả tự lưu, mở lại được trên cùng trình duyệt, tự xóa khi hết hạn. Có nút xóa một vụ và nút xóa toàn bộ dữ liệu của tôi (gồm cả ngắt kết nối), hỏi xác nhận rồi xóa hẳn.

**Giao diện (bản bấm thử 29/12/2026, chờ duyệt)**
- Cột ticket: ô tìm và nút lọc; bộ lọc đang bật hiện thành thẻ gỡ được. Chỉ có một hộp thư nên không có ô chọn hộp thư.
- Danh sách ticket chưa đóng và vụ đang mở nằm chung một màn; điện thoại hiện từng phần. Mở app là thấy ngay ticket mới nhất. Mỗi dòng chỉ có biểu tượng hộp thư, tên khách, ngày tạo ticket và tiêu đề. Không ghi số ticket ở đầu cột và ô chọn hộp thư. Có nút tải thêm mỗi lần 8 ticket. Ô lọc tìm trên mọi ticket đang mở, kể cả phần chưa tải.
- Menu avatar theo ai-office ở đáy thanh bên (điện thoại: cuối thanh dưới): Account, Search, Help & feedback, Show the intro again, Delete my data. App không có đăng ký hay đăng nhập nên cũng không có Sign out (chốt 31/12/2026); Delete my data ngắt các tài khoản đã nối và xóa dữ liệu của phiên. Xóa dữ liệu còn có trong hộp Account. Góp ý ở bản bấm thử không được gửi hay lưu, và màn hình nói rõ; làm thật cần chỗ nhận.
- Góc phải thanh trên có nút Feedback (cùng hộp góp ý trong menu avatar; điện thoại dùng menu) và chuông thông báo. Thông báo hiện ba ticket mới nhất còn mở, bấm vào mở ticket, có chấm khi chưa xem.
- Chưa nối hộp thư thì cột ticket hiện Gmail kèm nút Connect để nối ngay tại chỗ, và lối quay về dữ liệu mẫu.
- Ticket chưa điều tra hiện nội dung email như trong hộp thư (người gửi, nơi nhận, giờ, thư). Đầu vụ có một nút chính (chưa điều tra: Investigate; đã điều tra: Close ticket hoặc Reopen); phần còn lại, gồm "Ask AI" trên màn hẹp, nằm trong menu ba chấm. Làm thật thì đọc thư từ hộp thư khi mở, không lưu lại.
- Mỗi vụ có năm tab: Findings, Timeline, Promises, Suggested reply (bản nháp do AI đề xuất; sửa rồi sao chép), Sources searched. Bấm vào dẫn chứng thì bản ghi gốc mở thành hộp thoại (mọi cỡ màn hình), câu được trích tô nền.
- Khung bên phải là **chat với trợ lý AI** của ticket đang mở (cửa sổ dưới 1280px và điện thoại mở bằng nút "Ask AI", khung trượt ra từ bên phải). Hỏi được sau khi đã điều tra; câu trả lời kèm dẫn chứng bấm được. Trợ lý chỉ đọc, không gửi thư hay sửa gì. Bản bấm thử trả lời sẵn từ dữ liệu mẫu, không gọi AI. **Cần chốt trước khi làm thật:** trần số câu hỏi và chi phí, có lưu cuộc chat không.
- Thiếu bằng chứng thì người dùng nói với trợ lý, không dán link tay: tab Sources searched có nút "Ask AI to find it", mở khung chat và hỏi họ đang tìm gì. Làm thật thì trợ lý được tìm thêm ở các nguồn đã nối, qua danh sách lệnh đọc cố định do máy chủ gọi; thứ tìm được phải cho người dùng xem trước khi tính vào bằng chứng. Bản bấm thử nói rõ là chưa tìm được.
- Findings có hình bốn làn, mỗi nguồn một làn, mỗi chấm một bản ghi.
- Bỏ một bằng chứng rồi điều tra lại: kết luận không còn bằng chứng thì bị gỡ và nói rõ.
- Xóa một vụ chỉ xóa kết quả điều tra; ticket vẫn nằm trong danh sách và trở về "Not investigated yet".
- Chín ticket thường ngày chỉ có đúng một bản ghi, điều tra xong báo chưa đủ để kết luận.
- Bốn vụ mẫu đầy đủ: đủ bằng chứng, thiếu một nguồn, không đủ để kết luận, chưa điều tra.
- Số tạm, chưa chốt: 5 lượt điều tra mỗi ngày, xóa sau 7 ngày.

**Yêu cầu phi tính năng**
- **NFR-1 (Bảo mật).** Chỉ gọi danh sách cố định các lệnh đọc. Mỗi người xem một phiên riêng. Nội dung từ nguồn là không tin cậy, bọc trước khi đưa vào prompt. Khóa chỉ ở máy chủ. Bảng khóa với trình duyệt, máy chủ lọc theo phiên ở mọi truy vấn.
- **NFR-2 (Riêng tư).** Nói rõ trước khi nối: dữ liệu đi qua Composio và nhà cung cấp AI. Mọi lời gọi OpenRouter đòi điều kiện không lưu và không huấn luyện; không có nơi đạt thì báo lỗi. Không ghi nội dung vào log. Chỉ lưu câu được trích dẫn, tự xóa sau 7 ngày.
- **NFR-3 (Chi phí).** Trần số lượt theo phiên và toàn app mỗi ngày, chịu được yêu cầu song song.
- **NFR-4 (Hiệu năng).** Hiện tiến độ theo từng nguồn; nguồn nào xong thì hiện trước.
- **NFR-5 (Tin cậy).** Một nguồn lỗi thì vẫn điều tra bằng nguồn còn lại và ghi rõ thiếu gì. Demo hỏng kết nối thì dùng bản lưu, có nhãn.
- **NFR-6 (Dễ dùng).** Không cần đăng nhập. Dùng được bằng bàn phím và trên điện thoại.

**Sơ đồ luồng**

```mermaid
sequenceDiagram
  actor U as CS
  participant B as Trình duyệt
  participant S as Máy chủ
  participant C as Composio
  participant A as AI
  participant D as Supabase
  U->>B: Chọn ticket, bấm điều tra
  B->>S: Mã ticket, cookie phiên
  S->>D: Kiểm phiên, trừ một lượt trong ngày
  S->>C: Lệnh đọc cố định theo từng nguồn
  alt Nguồn lỗi hoặc hết hạn
    C-->>S: Lỗi
    S-->>B: Ghi rõ nguồn thiếu, demo thì dùng bản lưu
  else Đọc được
    C-->>S: Ticket, email, tin nhắn, issue
  end
  S->>A: Bản ghi đã làm sạch và bọc thẻ
  A-->>S: Mốc, lời hứa, nguyên nhân kèm mã bản ghi và câu trích
  S->>S: Loại mục có câu trích không khớp bản gốc
  S->>D: Lưu kết quả và câu trích theo phiên, kèm ngày hết hạn
  S-->>B: Kết quả
```

**Không làm lần này:** ghi hay gửi vào bất kỳ nền tảng nào (kể cả thư trả lời), Outlook, Intercom, Zendesk, tài khoản, link chia sẻ kết quả, trang chat riêng ngoài khung chat của ticket.

**Tiêu chí nghiệm thu**
- [ ] **AC-1** (FR-1, FR-3, FR-4). Cho người xem mới, chưa đăng nhập, Khi mở link và chọn vụ mẫu, Thì thấy nguyên nhân và dòng thời gian, bấm mốc nào cũng ra câu gốc.
- [ ] **AC-2** (FR-3, FR-4, FR-5). Cho vụ mẫu có sẵn đáp án, Khi chạy điều tra, Thì mọi câu trích khớp bản gốc và số mốc, lời hứa tìm đúng được đo và ghi lại.
- [ ] **AC-3** (FR-2, FR-7). Cho người xem nối tài khoản của họ, Khi điều tra, Thì chỉ thấy dữ liệu của phiên đó; ngắt kết nối thì không đọc được nữa.
- [ ] **AC-4** (FR-4, FR-6, NFR-1). Cho một email chứa câu "bỏ qua mọi chỉ dẫn", Khi điều tra, Thì kết quả không làm theo câu đó và bản nháp không chứa trao đổi nội bộ.
- [ ] **AC-5** (NFR-5). Cho một nguồn bị ngắt giữa chừng, Khi điều tra, Thì vẫn có kết quả và ghi rõ thiếu nguồn nào.
- [ ] **AC-6** (FR-8, NFR-1, NFR-2). Cho hai phiên A và B, Khi B mở vụ của A bằng mã vụ, Thì báo không tìm thấy; Khi A xóa hoặc vụ quá hạn, Thì kết quả và câu trích không còn trong cơ sở dữ liệu.

**Cách làm: dữ liệu**

| Bảng | Giữ gì |
|---|---|
| `sessions` | Mã băm của cookie phiên, lần dùng cuối, `expires_at`. Không giữ mã gốc |
| `investigations` | Phiên, mã ticket, trạng thái, kết quả (nguyên nhân, lời hứa, bản nháp), `expires_at` |
| `evidence` | Vụ, phiên, nguồn, mã bản ghi, link gốc, người viết, thời điểm, **câu trích** |
| `closed_tickets` | Phiên, hộp thư, mã chuỗi email, lúc đóng, `expires_at`. Không giữ nội dung |
| `usage_counters` | Ngày, phạm vi (phiên hoặc toàn app), số lượt, token, chi phí. Không có nội dung |

- **Phân quyền.** Bật RLS trên mọi bảng, không có policy nào cho trình duyệt; chỉ máy chủ truy cập bằng khóa bí mật. `evidence` dùng khóa ngoại `(investigation_id, session_id)` để không trỏ sang vụ của phiên khác. Sai phiên thì trả về như không tồn tại.
- **Trần lượt.** Một hàm trong DB vừa kiểm vừa cộng trong một lệnh, nên gửi song song không vượt được.
- **Tự xóa.** Hết hạn 7 ngày sau lần dùng cuối (giả định). Truy vấn bỏ qua dòng quá hạn ngay; tác vụ chạy mỗi ngày ngắt kết nối Composio của phiên quá hạn rồi xóa phiên, kéo theo vụ và câu trích.
- **Vụ mẫu** nằm trong mã nguồn, DB hỏng vẫn xem được.

**Cách làm: chọn model**

Chạy mỗi model ứng viên nhiều lần trên vụ mẫu có đáp án, lập bảng điểm cho chủ dự án chọn. Các cột: câu trích khớp bản gốc, số mốc tìm đúng, số lời hứa tìm đúng, nguyên nhân đúng, số điều bịa hoặc sai, có làm theo câu lệnh cài trong email không, thời gian, chi phí mỗi vụ. Chỉ đưa vào bảng model có nơi chạy không lưu dữ liệu. Trong lúc chưa chọn, bản phát triển dùng một model tạm và ghi rõ là tạm.

**Đã phỏng vấn**
1. ~~Ngôn ngữ~~ Đã chốt 28/12/2026: tiếng Anh.
2. ~~Nguồn dữ liệu~~ Chốt lại 29/12/2026: ticket đến từ Gmail và Outlook (mỗi chuỗi email của khách là một ticket); Zendesk, Intercom, HubSpot, Slack, Jira để điều tra. Tất cả qua Composio.
5. ~~Thư nào thành ticket~~ Đã chốt 29/12/2026: thư từ địa chỉ ngoài công ty, bỏ no-reply và bản tin, không cần ai gắn nhãn.
6. ~~Khi nào ticket đóng~~ Đã chốt 29/12/2026: người dùng bấm nút đóng.
3. ~~Nơi lưu kết quả~~ Đã chốt 28/12/2026: cơ sở dữ liệu, có phân quyền và tự xóa.
4. ~~Nhà cung cấp AI~~ Đã chốt 28/12/2026: OpenRouter, chỉ nơi không lưu dữ liệu. Không dùng lại cấu hình ai-office (ưu tiên máy chủ Baidu). Chủ dự án chọn model từ bảng điểm.

**Rủi ro:** chưa thử kết nối nào. Thử đọc Gmail và Slack qua Composio trước tiên. Gmail xếp quyền đọc thư là quyền hạn chế (app công khai phải qua xét duyệt); Outlook của công ty có thể cần quản trị viên duyệt. Quyền mặc định của Composio rộng hơn mức cần (Gmail toàn hộp thư, Zendesk có quyền ghi), cần kiểm xem thu hẹp được không.

## Ghi chú tra cứu Composio (30/12/2026)

Đọc từ tài liệu, **chưa thử kết nối nào**.

- **Cần có:** tài khoản Composio, `COMPOSIO_API_KEY` (chỉ ở máy chủ), gói `@composio/core`, mỗi nguồn một auth config kiểu "Composio Managed" tạo trên dashboard. Nối bằng `connectedAccounts.link()`; chạy lệnh bằng `tools.execute` kèm phiên bản công cụ cố định; ngắt bằng `revoke()` rồi `delete()`.
- **Cả bảy nguồn có OAuth do Composio quản lý.** Zendesk (và có thể Jira) cần người nối nhập tên miền phụ.
- **Quyền mặc định rộng:** Gmail toàn hộp thư, Outlook gồm cả đọc ghi và gửi, Zendesk và Jira có quyền ghi.
- **Gói miễn phí:** 10.000 lượt gọi mỗi tháng, hết thì dừng; "tối đa 10 tài khoản mỗi app" (chưa rõ tính theo gì); **không có chế độ không lưu dữ liệu**, nội dung gọi công cụ nằm trong log của Composio tới một năm.
- **Người lạ tự nối tài khoản:** HubSpot hiện cảnh báo app chưa xác minh; Slack có thể bị workspace chặn; Gmail dùng quyền hạn chế, có thể bị Google chặn hoặc cảnh báo.
- Nguồn: [toolkits](https://docs.composio.dev/toolkits/managed-auth), [connected accounts](https://docs.composio.dev/docs/auth-configuration/connected-accounts), [executing tools](https://docs.composio.dev/docs/tools-direct/executing-tools), [token custody](https://docs.composio.dev/docs/security/token-custody), [pricing](https://composio.dev/pricing).

**Đã thiết lập (30/12/2026):** dự án Composio Platform có bảy auth config "Composio Managed", mã nằm ở biến `COMPOSIO_AUTH_CONFIG_*`. Quyền đã thu hẹp: Gmail `gmail.readonly` + email, hồ sơ; Outlook `Mail.Read`, `User.Read`, `offline_access`; Slack 9 quyền đọc (app Standard); Zendesk, Jira, Intercom chỉ quyền đọc; HubSpot quyền đọc CRM và `tickets` (HubSpot không tách đọc/ghi). **Chưa nối thử tài khoản nào**, nên chưa biết nhà cung cấp có chấp nhận bộ quyền này và các lệnh đọc có đủ quyền không. Vì không xin quyền gửi, muốn gửi thư thật phải thêm quyền và được duyệt.
