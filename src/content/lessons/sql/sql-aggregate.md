Hàm tổng hợp gộp nhiều dòng thành **một con số**: tổng doanh thu, số đơn, giá trung bình. Đây là nền tảng của mọi báo cáo.

```sql
SELECT COUNT(*)            AS so_dong,
       COUNT(segment)      AS co_phan_khuc,   -- không đếm NULL
       COUNT(DISTINCT city) AS so_thanh_pho
FROM customers;
```

| Hàm | Ý nghĩa |
| --- | --- |
| `COUNT(*)` | Đếm số dòng |
| `COUNT(cot)` | Đếm giá trị **khác NULL** |
| `SUM`, `AVG` | Tổng, trung bình (bỏ qua NULL) |
| `MIN`, `MAX` | Nhỏ nhất, lớn nhất (dùng được cho cả ngày, chuỗi) |

### Tính doanh thu
Doanh thu một dòng chi tiết = `quantity * unit_price`. Tổng doanh thu:

```sql
SELECT SUM(quantity * unit_price) AS doanh_thu
FROM order_items;
```

### Khi nào dùng
- Số liệu tổng quan (KPI): tổng, đếm, trung bình, cao nhất/thấp nhất.
- Kết hợp `WHERE` để tính cho một tập con (ví dụ chỉ đơn "Hoàn thành").

### Lỗi thường gặp
- `COUNT(cot)` và `COUNT(*)` khác nhau khi cột có NULL.
- `AVG` của số nguyên trong SQLite vẫn ra số thực, nhưng phép chia `a / b` giữa hai số nguyên thì **chia nguyên**. Viết `a * 1.0 / b`.
- Chọn thêm cột thường cạnh hàm tổng hợp mà không `GROUP BY` (xem bài sau).
