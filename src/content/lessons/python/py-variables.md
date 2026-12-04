Biến là **cái nhãn** gắn vào một giá trị để dùng lại. Python tự đoán kiểu dữ liệu từ giá trị bạn gán, nên không cần khai báo kiểu.

```python
ten_san_pham = "Giấy A4"   # str: chuỗi
so_luong = 10              # int: số nguyên
don_gia = 85000.0          # float: số thực
con_hang = True            # bool: đúng/sai
giam_gia = None            # NoneType: "chưa có giá trị"

print(type(so_luong))      # <class 'int'>
```

### 4 kiểu cơ bản cần nhớ

| Kiểu | Ví dụ | Dùng cho |
| --- | --- | --- |
| `int` | `42`, `-7` | Đếm, số lượng, mã số |
| `float` | `3.14`, `85000.0` | Tiền, tỷ lệ, đo lường |
| `str` | `"Hà Nội"` | Tên, mô tả, mã có chữ |
| `bool` | `True`, `False` | Cờ trạng thái, kết quả so sánh |

### Chuyển kiểu (casting)

Dữ liệu đọc từ file hay từ `input()` luôn là **chuỗi**. Muốn tính toán phải chuyển kiểu:

```python
gia_text = "85000"
gia = int(gia_text)        # 85000
tong = gia * 3             # 255000
print("Tổng: " + str(tong))
```

### Khi nào dùng
- Đặt tên biến **có nghĩa** (`doanh_thu`, không phải `x`), dùng `snake_case`.
- Dùng `float` cho số có phần thập phân; dùng `int` cho số đếm.

### Lỗi thường gặp
- **Cộng chuỗi với số**: `"Tổng: " + 5` gây `TypeError`. Sửa: `"Tổng: " + str(5)` hoặc dùng f-string.
- **Tên biến bắt đầu bằng số** hoặc có dấu cách: `2tien`, `so luong` đều sai cú pháp.
- **Nhầm `=` và `==`**: `=` là gán, `==` là so sánh.
- Số thực có sai số nhỏ: `0.1 + 0.2` ra `0.30000000000000004`. Dùng `round()` khi hiển thị.
