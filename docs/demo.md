# Hồ sơ bối cảnh demo

**Trạng thái:** đã duyệt (30/12/2026). Toàn bộ dữ liệu demo viết bằng tiếng Anh và là hư cấu. Tệp này là nguồn gốc: dữ liệu mẫu trong app và dữ liệu trên bốn nền tảng phải khớp với nó.

## 1. Công ty

**Tidewire** bán phần mềm thuê bao đồng bộ đơn hàng từ cửa hàng online sang kho, in nhãn giao hàng và gửi báo cáo mỗi sáng. Khoảng 40 người, 180 khách doanh nghiệp.

| Phần của sản phẩm | Làm gì |
|---|---|
| Order sync | Đẩy đơn đã thanh toán sang kho, có giới hạn số đơn mỗi phút theo từng khách |
| Labels | In nhãn, ghép địa chỉ giao từ danh sách khách nhập vào |
| Reports and exports | Báo cáo sáng, xuất danh sách đơn |
| Billing and accounts | Số ghế, hóa đơn, quyền người dùng |

**Người dùng app trong demo:** Maya Chen, Head of Customer Success. Sáng 28/12, COO của một khách lớn gửi thư khiếu nại và Maya phải trả lời trong ngày.

## 2. Đội ngũ

| Người | Vai trò | Xuất hiện ở |
|---|---|---|
| Maya Chen | Head of Customer Success | Slack |
| Daniel Okafor | Customer Success Manager (Pellworth, Oakhaven) | Gmail, Slack |
| Nadia Ferro | Account Executive | Gmail, Slack |
| Leo Farrant | Support | HubSpot, Slack |
| Priya Raman | Engineer, Order sync và Labels | Jira, Slack |
| Sam Ortiz | Engineer, Reports and exports | Jira, Slack |
| Tom Beck | Engineering Manager | Jira, Slack |
| Hana Sato | Product Manager | Jira, Slack |
| Owen Hale | Billing | Slack, Jira |

## 3. Dự án và tiến độ (tính đến 28/12/2026)

| Dự án (space Jira) | Mục tiêu | Tình trạng |
|---|---|---|
| Order sync (`SYNC`) | Không mất đơn khi khách vượt giới hạn mặc định | Lỗi giới hạn bị đặt lại đã sửa trong release 5.3 (22/12) nhưng tắt mặc định, chưa bật cho Pellworth. Cảnh báo khi đơn bị bỏ (`SYNC-331`) đang làm. Chia đơn cho hai kho (`SYNC-340`) mới ở backlog. |
| Delivery labels (`LABEL`) | Ghép địa chỉ theo mã trường thay vì tên | Chạy cho dữ liệu nhập mới từ 16/12. Nhập lại dữ liệu cũ (`LABEL-81`) chưa ai nhận. |
| Billing and accounts (`BILL`) | Quản lý số ghế đã thỏa thuận | Đang làm. **Cố ý không có** issue nào về Kestrel. |

Lịch phát hành: 5.1 ngày 26/11, 5.2 ngày 10/12 (đặt lại giới hạn), 5.3 ngày 22/12 (kèm bản sửa, tắt mặc định).

## 4. Khách hàng

Tên miền `.example.com` dành riêng cho ví dụ, không tới hộp thư của ai. (HubSpot không nhận đuôi `.example`.)

| Khách | Ngành | Người liên hệ và email | Gói, số ghế | Vai trò trong demo |
|---|---|---|---|---|
| Pellworth Foods | Thực phẩm bán online | Henrik Voss (COO) henrik@pellworth.example.com; Marta Lindqvist (Operations) marta@pellworth.example.com | Scale, 60 | **Vụ 1:** đủ bằng chứng, có lời hứa trễ |
| Brackwater Hotels | Chuỗi khách sạn | Joan Pryce (GM) joan@brackwater.example.com | Growth, 18 | **Vụ 2:** không kết luận được |
| Oakhaven Schools | Cụm trường học | Imogen Tate (Facilities) imogen@oakhaven.example.com | Growth, 22 | **Vụ 3:** thiếu một nguồn |
| Kestrel Dental Supplies | Vật tư nha khoa | Ruth Adeyemi (Finance) ruth@kestrel.example.com | Growth, 25 đã thỏa thuận, 40 đang dùng | **Vụ 4:** để người xem tự bấm điều tra |
| Calloway Print | In ấn | Tessa Lowry tessa@calloway.example.com | Starter, 6 | Ticket thường |
| Merrow Cycles | Xe đạp | Finn Abara finn@merrow.example.com | Starter, 4 | Ticket thường |
| Fenwick Tools | Dụng cụ | Gail Mercer gail@fenwick.example.com | Growth, 15 | Ticket thường |
| Larkspur Florists | Hoa tươi | Noor Haddad noor@larkspur.example.com | Starter, 5 | Ticket thường |
| Sable Coffee Roasters | Cà phê | Ivo Brandt ivo@sable.example.com | Growth, 12 | Ticket thường |
| Thornbury Museum | Cửa hàng bảo tàng | Elsie Crane elsie@thornbury.example.com | Starter, 3 | Ticket thường |
| Averill Books | Sách | Colm Reyes colm@averill.example.com | Starter, 7 | Ticket thường |
| Quayside Rentals | Cho thuê thiết bị | Petra Lindholm petra@quayside.example.com | Starter, 8 | Ticket thường |

Hộp thư hỗ trợ trong dữ liệu: `support@tidewire.example.com`. Trên thực tế là một hộp Gmail demo do chủ dự án cung cấp.

## 5. Bốn vụ

| Vụ | Chuyện gì xảy ra | App phải tìm ra |
|---|---|---|
| Pellworth: mất đơn lần thứ ba | Giới hạn 60 đơn/phút bị đặt lại sau mỗi release; Support nâng tay hai lần | Bản sửa đã phát hành nhưng chưa bật; hứa 11/12 bị trễ; không thấy báo cáo sự cố đã hứa |
| Brackwater: "không như đã thỏa thuận hồi tháng 10" | Có cuộc gọi 06/10, hứa gửi tóm tắt | Chưa đủ hồ sơ; phải hỏi ai và hỏi gì |
| Oakhaven: nhãn vẫn in sai trường | Sửa chỉ áp cho dữ liệu nhập mới | Cần nhập lại; trong demo Slack bị tắt cho vụ này |
| Kestrel: bị tính 40 ghế | Sales đồng ý 25 ghế, Billing đòi ticket Jira, không ai tạo | Thỏa thuận chưa vào hệ thống; hóa đơn tháng 1 sẽ sai tiếp |

## 6. Khối lượng dữ liệu

Đã sinh (30/12): 30 thư (16 của khách và đội Tidewire, 14 thư nhiễu), 22 ticket, 57 tin Slack, 24 issue. Nội dung nền ở `scripts/demo-data.mjs`; bốn vụ ở `lib/sample/`. Slack, Jira và HubSpot đã nhập; Gmail chưa. HubSpot còn một ticket mẫu do hãng tạo sẵn.

Dữ liệu phải có cả chuyện thường ngày và chuyện gây nhiễu, để thấy app lọc được đúng thứ liên quan.

| Nguồn | Số lượng dự kiến | Gồm |
|---|---|---|
| Gmail | khoảng 30 thư | 12 ticket đang mở, các thư trả lời và thư cũ của cùng khách |
| HubSpot | 22 ticket | Lịch sử từ tháng 10: ticket của bốn vụ và ticket đã giải quyết của khách khác |
| Slack | khoảng 70 tin, 6 kênh | `general`, `support-eng`, `releases`, `cs-accounts`, `deal-desk`, `random`; phần lớn không liên quan bốn vụ |
| Jira | khoảng 24 issue, 3 space | Việc đã xong, đang làm và backlog |

Vài bẫy có chủ ý: một tin Slack nhắc Pellworth nhưng về quà cuối năm; một ticket Pellworth cũ về xuất báo cáo; một issue về "order limit" chỉ là sửa tài liệu.

## 7. Dựng trên tài khoản

- Đổi tên workspace Slack từ "IT Inc." thành "Tidewire".
- Thay dữ liệu đã nhập thử ngày 30/12: hoàn tác lần nhập 7 tin Slack và xóa `SYNC-318`, `LABEL-77` rồi nhập lại bộ đầy đủ.
- Người gửi trên Slack hiện dạng bot kèm tên, không tạo tài khoản.
- Gmail: chèn thư cũ (giữ ngày) vào hộp demo bằng quyền ghi tạm, xong thu hồi. Chưa thử.
- Email phụ của chủ dự án chỉ dùng để gửi một thư thử trực tiếp, cho thấy thư mới thành ticket; không đưa vào dữ liệu công khai.
