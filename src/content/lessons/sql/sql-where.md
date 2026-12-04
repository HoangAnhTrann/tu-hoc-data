`WHERE` lọc **dòng**, `ORDER BY` sắp xếp kết quả. Hai mệnh đề này biến một bảng lớn thành đúng phần dữ liệu bạn cần.

```sql
SELECT name, price
FROM products
WHERE category = 'Thiết bị' AND price < 2000000
ORDER BY price DESC;
```

### Toán tử lọc

| Toán tử | Ví dụ |
| --- | --- |
| `= <> > < >= <=` | `price >= 1000000` |
| `AND`, `OR`, `NOT` | `city = 'Hà Nội' OR city = 'TP.HCM'` |
| `IN (...)` | `city IN ('Hà Nội', 'TP.HCM')` |
| `BETWEEN a AND b` | `order_date BETWEEN '2026-01-01' AND '2026-03-31'` (gồm 2 đầu) |
| `LIKE` | `name LIKE 'Bút%'` (`%` = chuỗi bất kỳ, `_` = 1 ký tự) |
| `IS NULL` | `segment IS NULL` |

### Sắp xếp nhiều cột
```sql
SELECT name, category, price
FROM products
ORDER BY category ASC, price DESC;   -- theo danh mục, trong mỗi danh mục giá giảm dần
```

### Khi nào dùng
- Lọc theo khoảng thời gian, trạng thái, nhóm khách hàng.
- `ORDER BY ... LIMIT n` để lấy top N.

### Lỗi thường gặp
- **So sánh với NULL bằng `=`**: `segment = NULL` luôn không trả dòng nào. Phải dùng `IS NULL`.
- Trộn `AND` và `OR` không có ngoặc: `AND` được tính trước. Viết `WHERE (a OR b) AND c`.
- Ngày lưu dạng chuỗi `'YYYY-MM-DD'` mới so sánh đúng thứ tự.
