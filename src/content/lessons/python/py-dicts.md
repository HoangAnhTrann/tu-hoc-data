**Dict** lưu cặp *khóa: giá trị*, tra cứu cực nhanh theo khóa. **Set** là tập hợp không trùng lặp. Trong phân tích dữ liệu, dict là "bảng tra" và set là công cụ lọc trùng.

```python
gia = {"Bút bi": 5000, "Giấy A4": 85000}
gia["Sổ tay"] = 120000          # thêm/sửa
print(gia["Giấy A4"])          # 85000
print(gia.get("Chuột", 0))     # 0: không có khóa thì trả mặc định

for ten, don_gia in gia.items():
    print(ten, don_gia)
```

### Đếm tần suất: mẫu kinh điển
```python
thanh_pho = ["Hà Nội", "TP.HCM", "Hà Nội", "Đà Nẵng", "Hà Nội"]
dem = {}
for tp in thanh_pho:
    dem[tp] = dem.get(tp, 0) + 1
print(dem)   # {'Hà Nội': 3, 'TP.HCM': 1, 'Đà Nẵng': 1}
```

### Set
```python
khach_thang_1 = {"An", "Bình", "Cường"}
khach_thang_2 = {"Bình", "Dũng"}
print(khach_thang_1 & khach_thang_2)   # {'Bình'}: mua cả 2 tháng
print(khach_thang_2 - khach_thang_1)   # {'Dũng'}: khách mới
print(len(set(thanh_pho)))             # 3 thành phố khác nhau
```

### Khi nào dùng
- **Dict**: tra cứu theo mã/tên, đếm, gom nhóm, lưu một bản ghi (`{"id": 1, "ten": "An"}`).
- **Set**: loại trùng, kiểm tra thành viên nhanh, so sánh hai tập (giao, hợp, hiệu).

### Lỗi thường gặp
- `KeyError` khi đọc khóa không tồn tại bằng `d[k]`. Dùng `d.get(k, mac_dinh)`.
- Khóa dict phải là kiểu bất biến (str, int, tuple); list không làm khóa được.
- `{}` là **dict rỗng**, không phải set rỗng. Set rỗng viết `set()`.
