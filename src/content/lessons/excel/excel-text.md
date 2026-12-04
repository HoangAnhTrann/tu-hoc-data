Dữ liệu thật thường "bẩn": mã gộp nhiều phần, khoảng trắng thừa, chữ hoa thường lẫn lộn. Nhóm hàm văn bản giúp tách, ghép và chuẩn hóa.

| Hàm | Ví dụ | Kết quả |
| --- | --- | --- |
| `LEFT(text, n)` | `=LEFT("HN-2026-042", 2)` | `HN` |
| `RIGHT(text, n)` | `=RIGHT("HN-2026-042", 3)` | `042` |
| `MID(text, bắt_đầu, n)` | `=MID("HN-2026-042", 4, 4)` | `2026` |
| `LEN(text)` | `=LEN("Excel")` | `5` |
| `FIND(tìm, text)` | `=FIND("-", "HN-2026")` | `3` |
| `TRIM(text)` | `=TRIM("  An  ")` | `An` |
| `UPPER / LOWER / PROPER` | `=PROPER("nguyễn văn an")` | `Nguyễn Văn An` |
| `&` hoặc `CONCATENATE` | `=A2&" - "&B2` | ghép chuỗi |
| `VALUE(text)` | `=VALUE("042")` | `42` |

### Tách phần sau dấu gạch đầu tiên
```
=MID(A2, FIND("-", A2) + 1, 100)
```

### Khi nào dùng
- Tách mã (vùng, năm, số thứ tự), ghép họ tên, tạo khóa tra cứu.
- `TRIM` trước khi tra cứu: khoảng trắng thừa là nguyên nhân số 1 khiến VLOOKUP báo `#N/A`.

### Lỗi thường gặp
- Kết quả của `LEFT/MID/RIGHT` là **văn bản**: `"042"` không bằng số `42`. Bọc `VALUE()` khi cần số.
- `FIND` phân biệt hoa thường; `SEARCH` thì không.
- Ghép số với chuỗi làm mất định dạng (`1234567` thay vì `1,234,567`). Dùng `TEXT(số, "#,##0")`.
