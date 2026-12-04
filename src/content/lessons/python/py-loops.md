Vòng lặp giúp làm một việc cho **từng phần tử**. `for` dùng khi biết trước tập cần duyệt; `while` dùng khi lặp đến lúc điều kiện sai.

```python
don_hang = [250000, 1200000, 85000, 3500000]
tong = 0
for gia_tri in don_hang:
    if gia_tri < 100000:
        continue          # bỏ qua đơn nhỏ
    tong += gia_tri
print(tong)               # 4950000
```

### `range` và `enumerate`
```python
for i in range(1, 4):          # 1, 2, 3
    print("Tháng", i)

for stt, ten in enumerate(["An", "Bình"], start=1):
    print(stt, ten)            # 1 An / 2 Bình
```

### `zip`: duyệt song song
```python
thang = ["T1", "T2", "T3"]
doanh_thu = [120, 95, 140]
for t, d in zip(thang, doanh_thu):
    print(f"{t}: {d}")
```

### List comprehension: vòng lặp một dòng
```python
gia = [5000, 85000, 120000, 250000]
gia_sau_thue = [g * 1.1 for g in gia]
gia_cao = [g for g in gia if g >= 100000]     # lọc
```

### Khi nào dùng
- `for` cho hầu hết bài toán dữ liệu; `while` cho bài toán "lặp đến khi đạt mục tiêu".
- Comprehension khi biến đổi/lọc list đơn giản; nếu logic dài, viết `for` thường cho dễ đọc.

### Lỗi thường gặp
- `while` quên cập nhật biến điều kiện → **vòng lặp vô hạn** (app sẽ tự dừng sau 20 giây).
- Sửa (xóa/thêm) list trong khi đang duyệt chính list đó.
- `range(1, 10)` không gồm 10.
