Mọi công thức Excel bắt đầu bằng dấu `=` và tham chiếu tới **ô**. Hiểu tham chiếu tương đối và tuyệt đối là chìa khóa để kéo (fill) một công thức cho hàng nghìn dòng mà không sai.

### Ô, vùng và công thức cơ bản
- Ô: `B2` (cột B, dòng 2). Vùng: `B2:B11`.
- Công thức: `=B2*C2`, `=SUM(D2:D11)`, `=AVERAGE(D2:D11)`, `=MAX(...)`, `=MIN(...)`, `=COUNT(...)`.

### Tương đối, tuyệt đối, hỗn hợp

| Kiểu | Viết | Khi kéo công thức |
| --- | --- | --- |
| Tương đối | `B2` | Cột và dòng đều dịch theo |
| Tuyệt đối | `$B$2` | Đứng yên |
| Hỗn hợp | `$B2` / `B$2` | Khóa cột / khóa dòng |

Ví dụ: thuế suất nằm ở ô `F1`. Ở `E2` viết `=D2*$F$1` rồi kéo xuống: `D2` thành `D3, D4...` nhưng `$F$1` giữ nguyên. Nếu viết `=D2*F1`, dòng 3 sẽ thành `=D3*F2` (ô trống) và ra 0.

Phím tắt: chọn tham chiếu trong thanh công thức rồi nhấn **F4** để xoay vòng `B2 → $B$2 → B$2 → $B2`.

### Khi nào dùng
- `$` cho ô tham số dùng chung: thuế suất, tỷ giá, mục tiêu.
- Hỗn hợp cho bảng 2 chiều (bảng cửu chương, ma trận giá theo vùng × khối lượng).

### Lỗi thường gặp
- Quên `$` → kết quả các dòng dưới sai hoặc bằng 0.
- Số lưu dạng văn bản (căn trái, có dấu tam giác xanh) → `SUM` bỏ qua. Đổi về số bằng *Text to Columns* hoặc `=VALUE()`.
- `#REF!` khi xóa dòng/cột mà công thức đang tham chiếu.

> Bài tập trong app: bạn nhập công thức vào một ô được chỉ định trên lưới dữ liệu mẫu; app tính bằng thư viện HyperFormula (tương thích cú pháp Excel, dấu phân cách đối số là dấu phẩy).
