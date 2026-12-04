**List** là danh sách có thứ tự và sửa được; **tuple** giống list nhưng **không sửa được**. Đây là cách cơ bản nhất để chứa nhiều giá trị, ví dụ danh sách doanh thu theo tháng.

```python
doanh_thu = [120, 95, 140, 180]   # list
doanh_thu.append(210)             # thêm cuối
print(doanh_thu[0])               # 120 (chỉ số bắt đầu từ 0)
print(doanh_thu[-1])              # 210 (phần tử cuối)
print(doanh_thu[1:3])             # [95, 140] (cắt lát: lấy 1, 2; không lấy 3)
print(len(doanh_thu), sum(doanh_thu), max(doanh_thu))
```

### Thao tác hay dùng

| Việc cần làm | Cú pháp |
| --- | --- |
| Thêm cuối / chèn | `a.append(x)`, `a.insert(i, x)` |
| Xóa theo giá trị / vị trí | `a.remove(x)`, `a.pop(i)` |
| Sắp xếp tại chỗ / trả bản mới | `a.sort()`, `sorted(a, reverse=True)` |
| Kiểm tra có chứa | `x in a` |

### Tuple
```python
toa_do = (10.76, 106.66)   # vĩ độ, kinh độ: không nên bị sửa
lat, lng = toa_do          # "mở gói" (unpacking)
```

### Khi nào dùng
- **List** cho dữ liệu thay đổi: giỏ hàng, danh sách kết quả.
- **Tuple** cho bản ghi cố định: tọa độ, (tên, tuổi), giá trị trả về nhiều phần từ hàm.

### Lỗi thường gặp
- `IndexError`: truy cập `a[5]` khi list chỉ có 5 phần tử (chỉ số 0 đến 4).
- `a.sort()` trả về `None`. Viết `b = a.sort()` thì `b` là `None`; muốn bản mới dùng `sorted(a)`.
- Gán `b = a` không sao chép: sửa `b` thì `a` cũng đổi. Dùng `b = a.copy()`.
