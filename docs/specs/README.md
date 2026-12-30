# Spec theo tính năng

Spec là bản mô tả sống: đúng cái đang chạy. Việc lớn chưa làm thì nằm ở mục "Đề xuất đang chờ".

| Spec | Tính năng |
|---|---|
| [dieu-tra.md](dieu-tra.md) | Kết nối nguồn, điều tra, lời hứa, bản nháp trả lời |

Mỗi spec và mỗi đề xuất **bắt buộc có đủ bốn phần**:

1. **Yêu cầu tính năng** (FR): người dùng thấy gì, mỗi yêu cầu một câu kiểm tra được.
2. **Yêu cầu phi tính năng** (NFR), đủ sáu nhóm: bảo mật, riêng tư, chi phí, hiệu năng, tin cậy, dễ dùng. Nhóm không áp dụng thì ghi lý do.
3. **Sơ đồ luồng** Mermaid `sequenceDiagram`.
4. **Tiêu chí nghiệm thu** (AC), khoảng 5 cái, dạng Cho/Khi/Thì, ghi FR được kiểm. `[x]` chỉ khi đã thử thật, kèm ngày.

Đề xuất có thêm: Không làm lần này, Chưa rõ, Cách làm, Rủi ro và chi phí. Được duyệt thì ghi ngày duyệt rồi mới code; làm xong thì gộp vào thân spec và thêm một dòng "Lịch sử thay đổi".
