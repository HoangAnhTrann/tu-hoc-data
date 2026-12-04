**Hàm** gói một đoạn logic thành một tên để gọi lại; **try/except** giúp chương trình không "chết" khi gặp dữ liệu xấu. Hai thứ này biến script lộn xộn thành code gọn, tái sử dụng được.

```python
def tinh_thanh_tien(so_luong, don_gia, giam_gia=0):
    """Trả về thành tiền sau giảm giá (giam_gia là tỷ lệ 0..1)."""
    return so_luong * don_gia * (1 - giam_gia)

print(tinh_thanh_tien(3, 85000))               # 255000
print(tinh_thanh_tien(3, 85000, giam_gia=0.1)) # 229500.0
```

- **Tham số mặc định** (`giam_gia=0`) cho phép bỏ qua khi gọi.
- `return` trả kết quả ra ngoài; hàm không có `return` sẽ trả `None`.

### Xử lý lỗi
```python
def doc_so(text):
    try:
        return float(text.replace(",", ""))
    except ValueError:
        return None          # dữ liệu không phải số

print(doc_so("1,250"))   # 1250.0
print(doc_so("abc"))     # None
```

Bắt **đúng loại lỗi** bạn dự đoán (`ValueError`, `KeyError`, `ZeroDivisionError`, `FileNotFoundError`). Tránh `except:` trống vì nó nuốt cả lỗi do bạn viết sai.

### Khi nào dùng
- Viết hàm khi một đoạn code lặp lại từ 2 lần trở lên, hoặc khi muốn đặt tên cho một bước xử lý.
- `try/except` khi đọc file, chuyển kiểu dữ liệu người dùng nhập, gọi API.

### Lỗi thường gặp
- `print` thay vì `return`: hàm in ra màn hình nhưng trả về `None`, nên không dùng tiếp được.
- Dùng list/dict làm giá trị mặc định (`def f(a=[])`): giá trị bị dùng chung giữa các lần gọi. Dùng `None` rồi tạo mới bên trong.
- Gọi hàm trước khi định nghĩa nó.
