`JOIN` ghép các bảng theo cột chung (khóa). Dữ liệu thật luôn nằm rải rác ở nhiều bảng: đơn hàng chỉ lưu `customer_id`, muốn có tên khách thì phải nối sang `customers`.

```sql
SELECT o.order_id, o.order_date, c.name, c.city
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id;
```

- `JOIN` (= `INNER JOIN`) chỉ giữ các dòng **khớp ở cả hai bảng**.
- Đặt alias ngắn (`o`, `c`) và luôn ghi rõ `bảng.cột` để tránh nhầm cột trùng tên.

### Nối nhiều bảng
```sql
SELECT c.name, p.name AS san_pham, oi.quantity
FROM order_items oi
JOIN orders    o ON o.order_id = oi.order_id
JOIN customers c ON c.customer_id = o.customer_id
JOIN products  p ON p.product_id = oi.product_id;
```

### Self join: bảng nối với chính nó
Bảng `employees` có `manager_id` trỏ về chính bảng đó:
```sql
SELECT e.name AS nhan_vien, m.name AS quan_ly
FROM employees e
JOIN employees m ON m.employee_id = e.manager_id;
```

### Lỗi thường gặp
- **Quên điều kiện ON** hoặc ghi sai cột: mỗi dòng bảng A ghép với mọi dòng bảng B (tích Descartes), số dòng tăng vọt.
- Nối bảng 1-nhiều rồi `SUM` cột của bảng "1": số bị nhân lên theo số dòng con.
- `ambiguous column name`: hai bảng cùng có cột `name`, phải ghi `c.name`.
