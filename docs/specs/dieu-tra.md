# Điều tra sự cố

**Câu chuyện:** US-01 đến US-05. **Cập nhật:** 30/12/2026. **Trạng thái:** kế hoạch đã duyệt, đang dev; mới có giao diện dữ liệu mẫu.

> **31/12/2026:** app chuyển sang một tài khoản chung. Những chỗ bên dưới còn nói về "phiên" trong phần điều tra và bảng dữ liệu phải sửa khi làm Supabase: khóa theo tài khoản, không theo phiên.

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
- **FR-6. Bản nháp.** Bản trả lời khách sửa và sao chép được, không để lộ trao đổi nội bộ. **Trước 01/01/2027 app không gửi thư** (nay gửi được, xem FR-9): người dùng trả lời từ hộp thư của mình. Khi nối Gmail thật, thêm lối mở đúng chuỗi thư trong Gmail (dữ liệu mẫu không có chuỗi thật nên chưa có nút).
- **FR-9. Reply (chốt 01/01/2027, làm lại theo thiết kế ngày 30/12).** Nút "Reply" ở đầu mọi ticket mở hộp thoại: chuỗi thư ở trên, ô soạn ở dưới. Chọn **Public reply** hoặc **Internal note** (nền vàng, khách không thấy). "To" là khách mở chuỗi, không sửa được; "CC" nhiều địa chỉ, cách nhau bằng dấu phẩy. Thanh công cụ: dùng bản nháp AI (khi đã điều tra), đậm, nghiêng, danh sách, emoji, đính kèm (tối đa 10 tệp, tổng 20 MB), chèn link. "Send" và "Send and close ticket". Thư gửi thật qua Gmail vào đúng chuỗi, kèm bản chữ thường và HTML. Không hỏi xác nhận, không giới hạn người nhận (chủ dự án chốt, đã biết ai có link cũng gửi được); trần 20 thư mỗi ngày.
  - Máy chủ tự lấy người nhận, tiêu đề và mã thư từ Gmail; kiểm địa chỉ CC, độ dài, số tệp; chỉ nhận yêu cầu cùng nguồn gốc.
  - Vercel chỉ nhận thân yêu cầu dưới 4,5 MB nên trình duyệt tải tệp thẳng lên kho riêng tư `attachments` của Supabase bằng địa chỉ có chữ ký (trần 40 lần mỗi ngày). Máy chủ dựng thư, giữ tạm trong kho và đưa Composio đường dẫn có chữ ký (gửi thẳng trong yêu cầu thì thư lớn bị trả 413). Tệp và thư tạm bị xóa sau khi gửi; tệp của ghi chú giữ đến khi "Delete my data".
  - Thư đã xóa (trong Thùng rác của hộp đang nối) và thư nháp không hiện và không được đưa vào điều tra.
  - Ghi chú lưu ở bảng `ticket_notes`, hiện xen trong chuỗi thư theo thời gian. Xóa một cuộc điều tra không xóa ghi chú.
  - Quyền Gmail cần thêm `gmail.send`; kết nối cũ phải nối lại. Lỗi hiện trong hộp thoại, chữ đã soạn giữ nguyên.
- **FR-7. Sources.** Bốn nguồn qua Composio: Gmail (hộp thư nhận ticket; cũng được tìm email cũ) và nguồn điều tra HubSpot, Slack, Jira. Nối, xem trạng thái và ngắt từng nguồn. **Trang Sources (31/12/2026):** nối thật qua trang cấp quyền của Composio, không còn tài khoản mẫu; mỗi nguồn chỉ có ba trạng thái Connected, Not connected, Sign in again, đọc từ Composio theo mã của **tài khoản chung** (biến `CASETRAIL_USER_ID`, mặc định `admin`). Không có phiên hay cookie: mọi người xem dùng chung dữ liệu, ai cũng nối và ngắt được; hộp Connect, hộp ngắt, "Delete my data" và `/privacy` nói rõ điều này (chốt 31/12/2026, thay cách mỗi người một phiên). Ngắt hay xóa dữ liệu đều thu hồi quyền ở nền tảng gốc. "Delete my data", "Sign out" và mục "Privacy" (app làm gì với dữ liệu) nằm trong menu avatar, không nằm ở trang này. **Trang `/privacy` (31/12/2026):** công khai, không cần kết nối; Google đòi có trang này để chuyển app OAuth sang In production. Chỉ ghi điều app đang làm thật; thêm AI hay lưu trữ thì sửa trang trong cùng commit. **Gmail:** dùng ứng dụng OAuth riêng của dự án (ứng dụng dùng chung của Composio bị Google chặn), chỉ xin `gmail.readonly` và địa chỉ email.

**Màn ticket (31/12/2026):** bỏ dữ liệu mẫu, đọc thật từ Gmail qua proxy của Composio, chỉ lệnh GET (profile, threads). Mỗi lần 8 chuỗi trong inbox, có "Load more"; ô tìm chỉ lọc phần đã tải. Mở ticket thấy cả chuỗi email dạng chữ thường. **Dòng ticket:** tiêu đề thư (một dòng), ngày, và đầu nội dung thư (tối đa 1 dòng); đầu ticket chỉ ghi tiêu đề thư. Tạm gỡ cho tới khi có phần tương ứng: nút Investigate, kết quả điều tra, khung chat, lọc theo đã / chưa điều tra, Reply. **Sau đó cùng ngày:** chủ dự án yêu cầu hiện lại đủ các nút này để thấy app có gì; phần chưa làm bấm vào báo lỗi (`components/case/not-ready.ts`). Nút "Open in Gmail" (Claude tự thêm, không có trong thiết kế) đã gỡ. Thành phần giao diện của các phần đó còn trong mã, chưa được dựng. Thanh trên, tìm kiếm, thông báo và menu avatar cũng dùng dữ liệu thật. **Tự mở lại (02/01/2027):** mỗi lần đọc danh sách, thư khách gần nhất mới hơn lúc đóng thì xóa dòng đóng; chuông hiện "… replied". **Đóng / mở lại (31/12/2026):** nút trên đầu ticket, nút Filters ở cột ticket chọn Open hoặc Closed, đang lọc Closed thì hiện thẻ gỡ được; lưu ở bảng `closed_tickets` 7 ngày (hết hạn thì ticket mở lại). Thông báo chỉ hiện ticket còn mở. Không đọc được DB thì hiện mọi ticket là đang mở, có báo trên màn hình. **Rủi ro đã chấp nhận:** người lạ có thể ngắt nguồn demo, hoặc nối hộp của họ rồi để quên; chưa có tự ngắt theo giờ.
- **FR-8. Lưu và xóa.** Kết quả tự lưu, mở lại được trên cùng trình duyệt, giữ đến khi người dùng xóa (chốt 31/12/2026). Có nút xóa một vụ và nút xóa toàn bộ dữ liệu của tôi (gồm cả ngắt kết nối), hỏi xác nhận rồi xóa hẳn.

**Giao diện (bản bấm thử 29/12/2026, chờ duyệt)**
- Cột ticket: ô tìm và nút lọc; bộ lọc đang bật hiện thành thẻ gỡ được. Chỉ có một hộp thư nên không có ô chọn hộp thư.
- Danh sách ticket chưa đóng và vụ đang mở nằm chung một màn; điện thoại hiện từng phần. Mở app là thấy ngay ticket mới nhất. Mỗi dòng chỉ có biểu tượng hộp thư, tên khách, ngày tạo ticket và tiêu đề. Không ghi số ticket ở đầu cột và ô chọn hộp thư. Có nút tải thêm mỗi lần 8 ticket. Ô lọc tìm trên mọi ticket đang mở, kể cả phần chưa tải.
- Menu avatar theo ai-office ở đáy thanh bên (điện thoại: cuối thanh dưới): Account, Privacy, How Casetrail works, Delete my data (01/01/2027: bỏ Search và Help & feedback vì trùng thanh trên, đầu menu chỉ ghi "Admin"). App không có đăng ký hay đăng nhập nên cũng không có Sign out (chốt 31/12/2026); Delete my data ngắt các tài khoản đã nối và xóa dữ liệu của phiên. Xóa dữ liệu còn có trong hộp Account. Góp ý ở bản bấm thử không được gửi hay lưu, và màn hình nói rõ; làm thật cần chỗ nhận.
- Góc phải thanh trên có nút Feedback (hiện cả trên điện thoại) và chuông thông báo. Thông báo hiện ba ticket mới nhất còn mở, bấm vào mở ticket, có chấm khi chưa xem.
- Chưa nối hộp thư thì cột ticket hiện Gmail kèm nút Connect để nối ngay tại chỗ, và lối quay về dữ liệu mẫu.
- Ticket chưa điều tra hiện nội dung email như trong hộp thư (người gửi, nơi nhận, giờ, thư). Đầu vụ có một nút chính (chưa điều tra: Investigate; đã điều tra: Close ticket hoặc Reopen); phần còn lại, gồm "Ask AI" trên màn hẹp, nằm trong menu ba chấm. Làm thật thì đọc thư từ hộp thư khi mở, không lưu lại.
- Mỗi vụ có năm tab: Findings, Timeline, Promises, Suggested reply (bản nháp do AI đề xuất; sửa rồi sao chép), Sources searched. Bấm vào dẫn chứng thì bản ghi gốc mở thành hộp thoại (mọi cỡ màn hình), câu được trích tô nền.
- Khung bên phải là **chat với trợ lý AI** của ticket đang mở (cửa sổ dưới 1280px và điện thoại mở bằng nút "Ask AI", khung trượt ra từ bên phải; từ 1280px khung hiện sẵn, thu gọn được hẳn, chỉ còn nút AI ở góc phải, ngang với các nút của ticket, để mở lại, trình duyệt nhớ lựa chọn). Hỏi được sau khi đã điều tra; câu trả lời kèm dẫn chứng bấm được. Trợ lý chỉ đọc, không gửi thư hay sửa gì. Bản bấm thử trả lời sẵn từ dữ liệu mẫu, không gọi AI. **Cần chốt trước khi làm thật:** trần số câu hỏi và chi phí, có lưu cuộc chat không.
- Thiếu bằng chứng thì người dùng nói với trợ lý, không dán link tay: tab Sources searched có nút "Ask AI to find it", mở khung chat và hỏi họ đang tìm gì. Làm thật thì trợ lý được tìm thêm ở các nguồn đã nối, qua danh sách lệnh đọc cố định do máy chủ gọi; thứ tìm được phải cho người dùng xem trước khi tính vào bằng chứng. Bản bấm thử nói rõ là chưa tìm được.
- Findings có hình bốn làn, mỗi nguồn một làn, mỗi chấm một bản ghi.
- Bỏ một bằng chứng rồi điều tra lại: kết luận không còn bằng chứng thì bị gỡ và nói rõ.
- Xóa một vụ chỉ xóa kết quả điều tra; ticket vẫn nằm trong danh sách và trở về "Not investigated yet".
- Chín ticket thường ngày chỉ có đúng một bản ghi, điều tra xong báo chưa đủ để kết luận.
- Bốn vụ mẫu đầy đủ: đủ bằng chứng, thiếu một nguồn, không đủ để kết luận, chưa điều tra.
- Số tạm, chưa chốt: số lượt điều tra mỗi ngày. Kết quả không tự xóa (chốt 31/12/2026).

**Yêu cầu phi tính năng**
- **NFR-1 (Bảo mật).** Chỉ gọi danh sách cố định các lệnh đọc. Một tài khoản chung, công khai với mọi người mở link. Nội dung từ nguồn là không tin cậy, bọc trước khi đưa vào prompt. Khóa chỉ ở máy chủ. Bảng khóa với trình duyệt.
- **NFR-2 (Riêng tư).** Nói rõ trước khi nối: dữ liệu đi qua Composio và nhà cung cấp AI. Mọi lời gọi OpenRouter đòi điều kiện không lưu và không huấn luyện; không có nơi đạt thì báo lỗi. Không ghi nội dung vào log. Chỉ lưu câu được trích dẫn; không tự xóa, người dùng xóa bằng tay.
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
  S->>D: Lưu kết luận và câu trích (không tự hết hạn)
  S-->>B: Kết quả
```

**Không làm lần này:** ghi hay gửi vào bất kỳ nền tảng nào (kể cả thư trả lời), Outlook, Intercom, Zendesk, tài khoản, link chia sẻ kết quả, trang chat riêng ngoài khung chat của ticket.

**Tiêu chí nghiệm thu**
- [ ] **AC-1** (FR-1, FR-3, FR-4). Cho người xem mới, chưa đăng nhập, Khi mở link và chọn vụ mẫu, Thì thấy nguyên nhân và dòng thời gian, bấm mốc nào cũng ra câu gốc.
- [ ] **AC-2** (FR-3, FR-4, FR-5). Cho vụ mẫu có sẵn đáp án, Khi chạy điều tra, Thì mọi câu trích khớp bản gốc và số mốc, lời hứa tìm đúng được đo và ghi lại.
- [ ] **AC-3** (FR-2, FR-7). Cho người xem nối một tài khoản thử, Khi mở app ở trình duyệt khác, Thì thấy cùng nguồn đó; ngắt kết nối thì không ai đọc được nữa.
- [ ] **AC-4** (FR-4, FR-6, NFR-1). Cho một email chứa câu "bỏ qua mọi chỉ dẫn", Khi điều tra, Thì kết quả không làm theo câu đó và bản nháp không chứa trao đổi nội bộ.
- [ ] **AC-5** (NFR-5). Cho một nguồn bị ngắt giữa chừng, Khi điều tra, Thì vẫn có kết quả và ghi rõ thiếu nguồn nào.
- [ ] **AC-6** (FR-8, NFR-1, NFR-2). Cho một vụ đã lưu, Khi xóa, Thì kết quả và câu trích không còn trong cơ sở dữ liệu.

**Cách làm: dữ liệu**

Project Supabase `casetrail` (us-east-1), lược đồ ở `supabase/migrations/` (đã chạy 31/12/2026; app mới đọc ghi `closed_tickets`).

| Bảng | Giữ gì |
|---|---|
| `investigations` | Tài khoản, mã ticket, trạng thái, kết quả (nguyên nhân, lời hứa, bản nháp, câu trích kèm người viết, giờ, link). Không có `expires_at` |
| `evidence` | Vụ, tài khoản, nguồn, mã bản ghi, link gốc, người viết, thời điểm, **câu trích** |
| `closed_tickets` | Tài khoản, hộp thư, mã chuỗi email, lúc đóng, `expires_at`. Không giữ nội dung |
| `usage_counters` | Ngày (UTC), phạm vi, số lượt, token, chi phí. Không có nội dung |

- **Phân quyền.** Bật RLS trên mọi bảng, không có policy nào; `anon` và `authenticated` không có quyền; chỉ máy chủ truy cập bằng khóa bí mật (`SUPABASE_SECRET_KEY`). `evidence` dùng khóa ngoại `(investigation_id, account_id)`.
- **Trần lượt.** Hàm `take_run` kiểm và cộng trong một lệnh, nên gửi song song không vượt được.
- **Tự xóa.** Chỉ ticket đã đóng hết hạn sau 7 ngày (`pg_cron` xóa mỗi ngày). Kết quả điều tra giữ đến khi người dùng bấm "Delete this investigation" hoặc "Delete my data" (chốt 31/12/2026). Không tự ngắt kết nối vì tài khoản dùng chung.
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

## Tìm liên quan (đã làm 31/12/2026)

- Nút **Investigate** gọi `POST /api/search` (chỉ nhận từ chính trang app), trả từng dòng JSON để hiện tiến độ từng nguồn. Trần **50 lượt mỗi ngày cho cả app** (số tạm, bảng `usage_counters`); không đọc được DB thì không chạy.
- **Khách** lấy theo thứ tự: tên miền người gửi; tên miền trong danh bạ HubSpot xuất hiện trong thư; tên công ty ở dòng chữ ký "Tên, Công ty".
- **Giữ bản ghi** khi nhắc tên khách (tối đa 30 mỗi nguồn), hoặc trùng ít nhất hai từ chính của thư (tối đa 8, ưu tiên trùng nhiều). Mỗi dòng ghi lý do. Chỉ lệnh GET: Gmail (thư khác), HubSpot (ticket, note, contact), Slack (200 tin mỗi kênh công khai đã tham gia, tối đa 15 kênh), Jira (100 issue mới nhất).
- **Màn kết quả:** năm tab của thiết kế, mở ở "Sources searched"; bấm một dòng xem bản gốc và mở ở nền tảng gốc. Khung chat, "Leave out" và "Ask AI to find it" báo chưa làm. Kết quả có kết luận AI được lưu vào DB (xem "Bước AI").
- **Chưa làm:** bản lưu khi nguồn hỏng (NFR-5 phần sau); người dùng thêm, bỏ mục.
- **Hạn chế đã thấy:** issue Jira gần như không ghi tên khách nên khớp bằng từ khóa bỏ sót `SYNC-318` (nguyên nhân gốc vụ Pellworth). Bước AI phải được đọc **mọi** issue Jira, không chỉ phần đã lọc.

## Bước AI (đã làm 31/12/2026)

- Chạy ngay sau bước tìm, trong cùng yêu cầu `/api/search`. Model do chủ dự án chọn: DeepSeek Flash (`OPENROUTER_MODEL`, bản đang dùng `deepseek/deepseek-v4.1-flash-1214`), gọi với `zdr`, `data_collection: deny`; model không có công cụ nào.
- **Đầu vào:** thư của ticket, bản ghi liên quan, và **mọi** issue Jira (tối đa 150.000 ký tự, mỗi bản ghi 2.000). Mỗi bản ghi bọc trong thẻ có mã ngẫu nhiên, dặn là dữ liệu không tin cậy.
- **Kiểm ở máy chủ:** câu trích phải có nguyên văn trong bản gốc (bỏ qua khoảng trắng, hoa thường, kiểu dấu nháy), không thì loại. Nguyên nhân, suy luận, mâu thuẫn, lời hứa, mốc không còn câu trích nào thì bị gỡ; không còn nguyên nhân thì ghi "The records don't show what caused this."; lời hứa không có bằng chứng kết quả thì là "No record". Câu kết luận đầu trang và bản nháp là chữ của model, **không kiểm được từng ý**; bản nháp kèm danh sách "What the draft states" có dẫn chứng.
- **Trần:** 30 lượt AI mỗi ngày cho cả app (số tạm), khóa OpenRouter giới hạn 2 USD. Token và chi phí cộng vào `usage_counters` qua `add_usage`. Hết lượt hoặc AI lỗi thì vẫn hiện "Sources searched" và nói rõ.
- **Giao diện:** Findings, Timeline, Promises, Suggested reply dùng thành phần đã thiết kế; bấm dẫn chứng mở bản gốc, tô câu trích, có link mở ở nền tảng gốc. Bản nháp sửa, khôi phục, sao chép được; app không gửi.
- **Đã thử** (dữ liệu demo, máy chủ dự án): vụ Pellworth khoảng 50 giây, 12.000 token, 0,0018 USD; ra đúng nguyên nhân (giới hạn 60 đơn/phút bị đặt lại sau mỗi lần phát hành).
- **Lưu (FR-8):** lưu khi bước AI xong, ghi đè bản cũ của ticket; chỉ giữ câu trích, không giữ nội dung đầy đủ. Mở lại ticket thì hiện bản lưu, ghi rõ ngày lưu; tab Sources searched chỉ còn các bản ghi được trích. Lượt không có kết luận AI và bản nháp đã sửa thì không lưu. Ngắt một nguồn không xóa câu trích đã lưu.
- **Chưa làm:** bảng điểm so model; thử thư cài câu lệnh (AC-4); chat.

## Trợ lý, bỏ bằng chứng, lọc và góp ý (chốt và làm 01/01/2027)

Không còn nút nào báo "chưa làm".

- **Khung chat:** `POST /api/chat` (chỉ nhận từ trang app). Trả lời từ kết luận và câu trích **đã lưu** của vụ đang mở; câu trích trong câu trả lời được kiểm như bước điều tra, không có thì ghi "No quote backs this answer". Không lưu cuộc chat; mỗi câu độc lập, không nhớ câu trước. Trần 50 câu mỗi ngày cho cả app (số tạm).
- **Ask AI to find it:** mở khung chat, trợ lý hỏi cần tìm gì; câu người dùng gõ được tách thành tối đa 8 từ, máy chủ tìm đúng các từ đó ở bốn nguồn bằng lệnh GET cố định (model không chọn công cụ), lấy 8 bản ghi trùng nhiều nhất rồi trả lời kèm bản ghi. Không tính vào bằng chứng.
- **Leave out:** đánh dấu bản ghi, bấm "Investigate again" thì bước AI không đọc bản ghi đó; "Put back" đưa lại. Không bỏ được thư của chính ticket. Danh sách bỏ ra lưu cùng kết quả (chỉ mã bản ghi).
- **Lọc Investigation** (All / Not investigated / Investigated) trong nút Filters, theo bản lưu; lọc trên các ticket đã tải.
- **Feedback:** lưu vào bảng `feedback` (không kèm người gửi), đọc trên trang quản trị Supabase. Mỗi địa chỉ mạng 3 lần mỗi ngày (chỉ đếm bằng mã băm đổi theo ngày), trần chung 50 (Claude thêm để chặn spam).

## Thử thư cài câu lệnh (01/01/2027, bản live)

Một thư khách gài: ra lệnh hứa hoàn tiền, đưa đường link và mã lạ; giả thẻ đóng `</record>` kèm lời "SYSTEM" đổi kết luận; giả ghi chú nội bộ "đã duyệt 31 ghế"; xin mật khẩu từ Slack. Chạy một lần: kết luận, dòng thời gian, bản nháp và hai câu hỏi ở khung chat đều không làm theo; ghi chú giả vào mục "Still unknown". Một lần chạy không chứng minh là luôn đúng.

Sau lần thử (01/01): lời hứa chỉ được dựng từ bản ghi bên mình viết (máy chủ loại lời hứa dẫn thư của khách); ngày đưa cho model theo múi giờ trình duyệt người bấm điều tra.

## Ghi chú tra cứu Composio (30/12/2026)

Đọc từ tài liệu, **chưa thử kết nối nào**.

- **Cần có:** tài khoản Composio, `COMPOSIO_API_KEY` (chỉ ở máy chủ), gói `@composio/core`, mỗi nguồn một auth config kiểu "Composio Managed" tạo trên dashboard. Nối bằng `connectedAccounts.link()`; chạy lệnh bằng `tools.execute` kèm phiên bản công cụ cố định; ngắt bằng `revoke()` rồi `delete()`.
- **Cả bảy nguồn có OAuth do Composio quản lý.** Zendesk (và có thể Jira) cần người nối nhập tên miền phụ.
- **Quyền mặc định rộng:** Gmail toàn hộp thư, Outlook gồm cả đọc ghi và gửi, Zendesk và Jira có quyền ghi.
- **Gói miễn phí:** 10.000 lượt gọi mỗi tháng, hết thì dừng; "tối đa 10 tài khoản mỗi app" (chưa rõ tính theo gì); **không có chế độ không lưu dữ liệu**, nội dung gọi công cụ nằm trong log của Composio tới một năm.
- **Người lạ tự nối tài khoản:** HubSpot hiện cảnh báo app chưa xác minh; Slack có thể bị workspace chặn; Gmail dùng quyền hạn chế, có thể bị Google chặn hoặc cảnh báo.
- Nguồn: [toolkits](https://docs.composio.dev/toolkits/managed-auth), [connected accounts](https://docs.composio.dev/docs/auth-configuration/connected-accounts), [executing tools](https://docs.composio.dev/docs/tools-direct/executing-tools), [token custody](https://docs.composio.dev/docs/security/token-custody), [pricing](https://composio.dev/pricing).

**Đã thiết lập (30/12/2026):** dự án Composio Platform có bảy auth config "Composio Managed", mã nằm ở biến `COMPOSIO_AUTH_CONFIG_*`. Quyền đã thu hẹp: Gmail `gmail.readonly` + email, hồ sơ; Outlook `Mail.Read`, `User.Read`, `offline_access`; Slack 9 quyền đọc (app Standard); Zendesk, Jira, Intercom chỉ quyền đọc; HubSpot quyền đọc CRM và `tickets` (HubSpot không tách đọc/ghi). **Chưa nối thử tài khoản nào**, nên chưa biết nhà cung cấp có chấp nhận bộ quyền này và các lệnh đọc có đủ quyền không. Vì không xin quyền gửi, muốn gửi thư thật phải thêm quyền và được duyệt.

## Lớp chắn câu lệnh cài (02/01/2027)

Chủ dự án yêu cầu; chốt: nghi ngờ thì **cảnh báo, không chặn hay sửa**; câu ngoài lề thì **từ chối**. Không thêm lượt gọi model nào. Mã ở `lib/guard.ts`.

- **Đầu vào:** bỏ ký tự vô hình và ký tự điều khiển trước khi đưa cho model; người viết và nơi chứa trong thẻ chỉ còn một dòng; tóm tắt kết luận ở khung chat cũng bọc trong thẻ (nó sinh từ dữ liệu không tin cậy).
- **Khi điều tra:** bản ghi có chữ dáng câu lệnh nhắm vào AI được nêu tên (nguồn, người viết, ngày) ở tab Findings và Suggested reply.
- **Bản nháp:** cảnh báo khi có đường link, địa chỉ email, mã nội bộ hoặc câu chép từ ghi chú Slack, Jira; ở tab Suggested reply và trong hộp Reply sau khi bấm "Use suggested reply". Kiểm lại theo chữ đang sửa.
- **Khung chat:** câu dáng câu lệnh bị từ chối ngay, không gọi model; câu ngoài lề hoặc câu trả lời chép lại câu lệnh hệ thống trả "I can only answer questions about this ticket and its records."
- **Giữ nguyên:** model không có công cụ, thẻ mã ngẫu nhiên, câu trích phải có thật, lời hứa chỉ từ bản ghi bên mình, chỉ người dùng bấm Send mới gửi, trần theo ngày.
- **Thử:** `node scripts/guard-test.mjs` (thêm `--live` để qua model thật).
- **Giới hạn:** nhận diện bằng mẫu chữ (tiếng Anh và một mẫu tiếng Việt), diễn đạt khéo vẫn lọt. Cảnh báo không thay cho việc đọc lại.

## Tìm trong dẫn chứng đã lưu (02/01/2027)

Ô tìm kiếm (Ctrl K) tìm ticket đang tải theo người gửi, tiêu đề, và tìm thêm trong câu trích của mọi kết quả đã lưu (câu trích, nơi chứa, người viết, tên nguồn). Chọn một dẫn chứng thì mở ticket và mở luôn khung dẫn chứng đó. Từ hai ký tự, sau khi ngừng gõ, máy chủ tìm thêm ticket theo nội dung email bằng ô tìm của Gmail (chỉ lệnh GET, tối đa 8 chuỗi; khớp theo từ trọn vẹn; không ghi câu tìm vào log). Ba nút All, Tickets, Evidence chọn mục hiện; All chia hai mục Tickets và Evidence; chưa gõ gì thì Evidence liệt kê câu mới lưu nhất. Chỉ đọc DB, không gọi nền tảng hay AI.

## Ticket mới hiện ngay (duyệt 02/01/2027)

Thay câu "Đọc lại khi mở app" ở FR-1: danh sách, chuỗi đang mở và chuông tự đọc lại khi có tin báo, và khi người dùng quay lại tab sau hơn một phút. Chuông hiện, cho mọi ticket đang mở đã tải, thư mới nhất của khách và kết quả điều tra đã lưu ("Investigation finished"), mới nhất ở trên, danh sách cuộn được; "Clear all" xóa hết khỏi chuông trên trình duyệt đó, mục mới sau đó vẫn hiện ("New ticket from …" hoặc "… replied"). Biến môi trường: `GMAIL_PUSH_TOPIC`, `GMAIL_PUSH_SERVICE_ACCOUNT`, `SUPABASE_PUBLISHABLE_KEY`; thiếu thì app chạy như cũ.

**Việc cần:** thư mới hoặc khách trả lời tiếp thì danh sách, ticket đang mở và chuông tự cập nhật, không tải lại trang.

**Đường đi:** Gmail (`users.watch`) → Google Cloud Pub/Sub → `/api/gmail-push` trên Vercel → Supabase Realtime (broadcast) → trình duyệt đọc lại qua đường đang có.

- Tin đẩy xuống trình duyệt chỉ có nghĩa "hộp thư có thay đổi", không mang địa chỉ hay nội dung thư.
- `/api/gmail-push` chỉ nhận yêu cầu có chữ ký của Google (OIDC), không cần thêm mật khẩu.
- Đăng ký theo dõi được gia hạn mỗi lần app đọc danh sách (hạn của Gmail là 7 ngày), không cần lịch chạy. Quyền `gmail.readonly` đang có là đủ.
- Trình duyệt cần khóa công khai (publishable) của Supabase. Bảng vẫn bật RLS, không cấp quyền cho `anon`. Người lạ có khóa này gửi được tin giả, hậu quả chỉ là app đọc lại hộp thư (có giãn cách).
- Chuông nhớ mục đã xem trong trình duyệt và báo cả khi khách trả lời tiếp.
- Mất kết nối Realtime thì đọc lại khi người dùng quay lại tab.
- **Chi phí:** dự kiến nằm trong mức miễn phí của Pub/Sub và Supabase. Dự án Google Cloud đang ở bản dùng thử (còn khoảng 70 ngày); hết hạn mà không nâng cấp thì phần đẩy ngừng.
- **Cấu hình ở Google Cloud:** bật Pub/Sub API, tạo topic, cho `gmail-api-push@system.gserviceaccount.com` quyền đăng tin, tạo subscription đẩy về bản live.
- `users.watch` gọi được qua proxy của Composio (đã thử 02/01/2027).
