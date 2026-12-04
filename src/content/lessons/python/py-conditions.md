Câu lệnh **if/elif/else** cho chương trình ra quyết định: phân loại khách hàng, gắn nhãn đơn hàng, kiểm tra dữ liệu hợp lệ.

```python
tong_tien = 3_500_000
if tong_tien >= 5_000_000:
    hang = "Vàng"
elif tong_tien >= 1_000_000:
    hang = "Bạc"
else:
    hang = "Thường"
print(hang)   # Bạc
```

Python xét từ trên xuống và **dừng ở nhánh đúng đầu tiên**. Vì vậy hãy đặt điều kiện chặt nhất lên trước.

### Biểu thức điều kiện một dòng
```python
trang_thai = "Đủ hàng" if ton_kho > 0 else "Hết hàng"
```

### Giá trị "truthy/falsy"
`0`, `""`, `[]`, `{}`, `None` được coi là `False`. Có thể viết `if danh_sach:` thay vì `if len(danh_sach) > 0:`.

### Khi nào dùng
- Phân loại theo ngưỡng (xếp hạng, mức thuế, mức chiết khấu).
- Kiểm tra dữ liệu trước khi xử lý (giá trị rỗng, âm, sai định dạng).

### Lỗi thường gặp
- **Sai thụt lề**: code trong nhánh phải thụt vào 4 dấu cách, nếu không sẽ gặp `IndentationError`.
- Quên dấu `:` cuối dòng `if`, `elif`, `else`.
- Đặt điều kiện rộng trước: `if x >= 1_000_000` đứng trước `if x >= 5_000_000` thì nhánh "Vàng" không bao giờ chạy.
- Viết `if x == 1 or 2` (luôn đúng). Đúng phải là `if x == 1 or x == 2` hoặc `if x in (1, 2)`.
