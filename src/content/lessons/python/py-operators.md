Toán tử giúp tính toán và so sánh; **f-string** giúp in kết quả đẹp. Đây là hai thứ bạn dùng trong gần như mọi dòng code xử lý dữ liệu.

### Toán tử số học

| Toán tử | Ý nghĩa | Ví dụ | Kết quả |
| --- | --- | --- | --- |
| `+ - *` | Cộng, trừ, nhân | `3 * 4` | `12` |
| `/` | Chia (luôn ra float) | `7 / 2` | `3.5` |
| `//` | Chia lấy phần nguyên | `7 // 2` | `3` |
| `%` | Chia lấy dư | `7 % 2` | `1` |
| `**` | Lũy thừa | `2 ** 10` | `1024` |

### So sánh và logic
`==  !=  >  <  >=  <=` trả về `True/False`. Kết hợp điều kiện bằng `and`, `or`, `not`.

```python
so_luong = 25
la_khach_vip = True
duoc_giam = so_luong >= 20 and la_khach_vip
print(duoc_giam)   # True
```

### f-string: in kết quả có định dạng

```python
doanh_thu = 12345678.9
ty_le = 0.256
print(f"Doanh thu: {doanh_thu:,.0f} đ")   # Doanh thu: 12,345,679 đ
print(f"Tỷ lệ: {ty_le:.1%}")              # Tỷ lệ: 25.6%
print(f"{'Mã':<6}|{42:>5}")               # căn trái/phải
```

### Khi nào dùng
- `//` và `%` để chia nhóm, tính số thùng/số trang, kiểm tra chẵn lẻ (`n % 2 == 0`).
- f-string mỗi khi cần ghép biến vào chuỗi: gọn và dễ đọc hơn dùng `+`.

### Lỗi thường gặp
- Quên chữ `f` trước dấu nháy: `"{x}"` sẽ in nguyên văn `{x}`.
- Dùng `/` khi cần số nguyên: `10 / 2` là `5.0`, không phải `5`.
- Thứ tự ưu tiên: `2 + 3 * 4` là `14`. Dùng ngoặc khi không chắc.
