`LEFT JOIN` giữ **toàn bộ** dòng của bảng bên trái, dòng nào không khớp thì các cột bên phải là `NULL`. Đây là cách tìm "những thứ **chưa** có": khách chưa mua, sản phẩm chưa bán.

```sql
SELECT c.name, o.order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id;
```

### Mẫu "anti join": tìm dòng không khớp
```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL;      -- khách chưa từng đặt hàng
```

### Đếm kể cả số 0
```sql
SELECT c.name, COUNT(o.order_id) AS so_don   -- COUNT(cột) bỏ NULL nên khách chưa mua = 0
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.name;
```

### INNER hay LEFT?

| Câu hỏi | Dùng |
| --- | --- |
| Chỉ cần dữ liệu có ở cả hai bảng | `JOIN` |
| Cần giữ đủ danh sách gốc (mọi khách, mọi sản phẩm) | `LEFT JOIN` |
| Tìm cái không có cặp | `LEFT JOIN ... WHERE phải.khóa IS NULL` |

### Lỗi thường gặp
- `LEFT JOIN` rồi lọc cột bảng phải trong `WHERE` (ví dụ `WHERE o.status = 'Hoàn thành'`) làm mất dòng NULL, biến thành INNER JOIN. Đưa điều kiện đó vào `ON`.
- Dùng `COUNT(*)` thay vì `COUNT(o.order_id)`: khách chưa mua bị đếm thành 1.
