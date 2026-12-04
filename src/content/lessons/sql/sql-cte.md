**Subquery** là truy vấn lồng trong truy vấn; **CTE** (`WITH ... AS`) là cách viết subquery có tên, đọc từ trên xuống như các bước. Khi truy vấn dài hơn 10 dòng, CTE giúp bạn (và đồng nghiệp) hiểu được logic.

### Subquery trong WHERE
```sql
SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);   -- sản phẩm đắt hơn giá trung bình
```

### Subquery với IN
```sql
SELECT name FROM customers
WHERE customer_id IN (SELECT customer_id FROM orders WHERE status = 'Đã hủy');
```

### CTE: chia bài toán thành bước
```sql
WITH doanh_thu_don AS (
  SELECT order_id, SUM(quantity * unit_price) AS tong
  FROM order_items
  GROUP BY order_id
)
SELECT o.order_id, c.name, d.tong
FROM doanh_thu_don d
JOIN orders o    ON o.order_id = d.order_id
JOIN customers c ON c.customer_id = o.customer_id
WHERE d.tong > 5000000
ORDER BY d.tong DESC;
```

Bước 1 tính tổng từng đơn; bước 2 ghép tên khách và lọc. Có thể khai báo nhiều CTE, cách nhau bằng dấu phẩy.

### Khi nào dùng
- Cần tổng hợp **hai tầng** (tổng theo đơn, rồi trung bình theo khách).
- So sánh từng dòng với một con số tổng (trung bình, max).

### Lỗi thường gặp
- Subquery dùng với `=` nhưng trả về nhiều dòng → lỗi. Dùng `IN`.
- `NOT IN` với subquery có `NULL` trả về rỗng. Dùng `NOT EXISTS` hoặc LEFT JOIN anti join.
- Quên dấu phẩy giữa hai CTE, hoặc thêm dấu phẩy thừa trước `SELECT` cuối.
