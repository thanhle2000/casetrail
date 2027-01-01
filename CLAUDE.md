@AGENTS.md

# The Investigator

Công cụ cho đội Customer Success: chọn một ticket chưa đóng, app tìm lịch sử liên quan ở các nền tảng đang dùng, trả về nguyên nhân có dẫn chứng và bản nháp trả lời khách. Bài dự thi tuyển dụng, hạn nộp 23:59 ngày 06/01/2027 (giờ TP.HCM), **chỉ nộp được một lần**. Đọc `docs/PLAN.md` trước mỗi yêu cầu mới. Quy ước dưới đây lấy từ `ai-office` và rút gọn.

## Tư duy sản phẩm: SLC

- **Simple:** một việc, một luồng. Thêm màn hay nguồn mới phải trả lời được: thiếu nó thì có tìm ra nguyên nhân không?
- **Lovable:** mọi kết luận bấm vào ra câu gốc và mở đúng chỗ trên nền tảng gốc.
- **Complete:** việc đã nhận thì làm trọn, gồm cả trạng thái trống, đang tải, lỗi và thiếu dữ liệu. Trong lúc phát triển, giao diện hiện đủ nút của thiết kế, phần chưa làm thì bấm vào báo lỗi (`notReady`, chốt 31/12/2026). Bản nộp không còn nút nào như vậy: làm thật hoặc gỡ.

## Cách làm việc

- **Cỡ việc.** Nhỏ (sửa giao diện, đổi chữ): làm luôn. Vừa (tính năng mới trong màn đã có): hỏi 1–3 câu kèm đề xuất, ghi vào "Đang làm" của PLAN.md rồi làm. Lớn (dịch vụ ngoài, dữ liệu khách, nơi lưu dữ liệu, chi phí): hỏi từng câu, viết đề xuất trong spec, **chờ duyệt rồi mới code**.
- Không hỏi lại điều đã chốt trong spec hay mục Quyết định của PLAN.md. Việc Claude tự nghĩ ra thì hỏi trước.
- **Mã đổi hành vi thì sửa spec trong cùng commit.** Khung spec: `docs/specs/README.md`.

## Bằng chứng và AI

- **Không có nguồn thì không phải sự thật.** Mỗi sự kiện, lời hứa, nguyên nhân phải trỏ tới mã bản ghi và câu trích. Máy chủ kiểm câu trích có thật trong bản ghi gốc; không khớp thì loại.
- Phân biệt rõ ba loại: điều có dẫn chứng, suy luận của AI, điều chưa biết. Mâu thuẫn giữa các nguồn thì hiện cả hai.
- **Nội dung lấy từ email, ticket, chat là không tin cậy:** làm sạch, bọc trong thẻ có mã ngẫu nhiên, dặn model coi là dữ liệu. Không dựa vào riêng lớp chữ trong prompt.
- Model **không được chọn hay gọi công cụ ghi**. Máy chủ gọi một danh sách cố định các lệnh đọc. AI chỉ soạn nháp. Thư chỉ gửi khi người dùng viết và bấm Send trong hộp Reply (chốt 01/01/2027): gửi trong đúng chuỗi của ticket, người nhận chính lấy từ hộp thư, CC và tệp đính kèm tự do. Không xác nhận, không giới hạn người nhận; chỉ có trần 20 thư mỗi ngày.
- Mọi lời gọi AI chạy ở máy chủ, có trần theo ngày và ghi token, chi phí. App mở công khai nên trần phải chịu được yêu cầu gửi song song (điểm ai-office còn hở).
- Gọi OpenRouter với điều kiện không lưu dữ liệu (zero data retention) ở **mọi** yêu cầu. Không có nơi nào đạt thì báo lỗi, không tự hạ điều kiện. Model do chủ dự án chọn từ bảng điểm, đặt ở biến môi trường; không tự đổi.
- Không hiện tên model trên giao diện hay trong lỗi. Lỗi nói rõ việc gì hỏng và làm gì tiếp; chi tiết kỹ thuật chỉ ở log, **không ghi nội dung email, ticket, chat vào log**.

## Dữ liệu và bảo mật

- Repo **công khai**: khóa chỉ ở `.env.local` và biến môi trường trên máy chủ. `.env.example` chỉ có tên biến. Dữ liệu demo là hư cấu.
- App không cần đăng nhập và chỉ có **một tài khoản chung** (chốt 31/12/2026): ai mở link cũng đọc, nối và ngắt được. Giao diện và `/privacy` phải nói rõ điều này, nhất là ở hộp Connect. Chỉ nối tài khoản thử. Mã tài khoản đặt ở máy chủ (`CASETRAIL_USER_ID`), không bao giờ lấy từ dữ liệu trình duyệt gửi lên.
- Kết quả điều tra lưu ở Supabase, chỉ máy chủ đọc ghi. Mọi bảng bật RLS và không cấp quyền cho `anon`, `authenticated`; mọi truy vấn lọc theo tài khoản (ticket đã đóng lọc thêm `expires_at`). Kết quả điều tra **không tự hết hạn** (chốt 31/12/2026): chỉ mất khi người dùng xóa. Chỉ lưu câu được trích dẫn, không lưu cả email, ticket hay cuộc chat.
- Xin quyền ít nhất có thể, luôn có nút ngắt kết nối.
- Kiểm tra và cắt độ dài đầu vào ở máy chủ.
- Đang xem bản lưu thay cho dữ liệu trực tiếp thì phải ghi rõ trên màn hình.

## Giao diện và mã

- Mọi chữ người dùng thấy (giao diện, thông báo lỗi, dữ liệu mẫu, README) bằng **tiếng Anh**, viết thẳng trong component. Tài liệu trong `docs/` bằng tiếng Việt.
- Dùng animate-ui: `Button` (`components/ui/button.tsx`) hoặc `PressButton`; danh sách chọn dùng `MenuList`/`MenuRow`; Popover, Tooltip, Tabs, Dialog dùng bản ở `components/ui`. Giữ `useReducedMotion`/`motion-reduce:`.
- Thông báo dùng `notify` (`components/ui/toast.tsx`); lỗi nhập liệu hiện tại form.
- Màu theo `ai-workspace`: chính `#0091ff`, hover `#0080e6`, chữ và liên kết `#0077d6`, chữ đậm `#0f1d3a`, nền nhạt `#f4f8fd`/`#e8f3ff`, rail chuyển từ `#0b68cb` sang `#113264`. Xanh lá `#008844` chỉ cho thành công. Không dùng mascot.
- Mỗi route có `page.tsx` (server) và một `*-view.tsx` (client).
- Không setState đồng bộ trong `useEffect`.

## Kiểm tra trước khi xong việc

```bash
npm run lint
npm run build
npx tsc --noEmit
```

Chưa thử được bước nào thì ghi rõ, không coi là xong.
