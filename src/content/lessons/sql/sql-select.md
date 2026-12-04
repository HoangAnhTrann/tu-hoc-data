`SELECT` là câu lệnh bạn sẽ viết nhiều nhất: **chọn cột nào, từ bảng nào**. CSDL mẫu của app là cửa hàng "Minh An" với 5 bảng `customers`, `products`, `orders`, `order_items`, `employees` (xem ở tab "Dữ liệu mẫu" khi làm bài).

```sql
SELECT name, city
FROM customers;
```

### Các dạng hay dùng

```sql
SELECT * FROM products;                       -- tất cả cột (chỉ nên dùng khi khám phá)
SELECT name, price * 1.1 AS price_vat         -- cột tính toán + đặt tên (alias)
FROM products;
SELECT DISTINCT city FROM customers;          -- các giá trị không trùng
SELECT name, price FROM products LIMIT 3;     -- giới hạn số dòng
```

### Thứ tự viết và thứ tự thực thi
Bạn **viết** `SELECT ... FROM ... WHERE ... ORDER BY`, nhưng CSDL **chạy** theo thứ tự `FROM → WHERE → SELECT → ORDER BY → LIMIT`. Vì thế alias đặt ở `SELECT` dùng được trong `ORDER BY` nhưng không dùng được trong `WHERE`.

### Khi nào dùng
- Khám phá bảng mới: `SELECT * ... LIMIT 10`.
- Báo cáo: chỉ chọn đúng các cột cần, đặt alias dễ đọc.

### Lỗi thường gặp
- Quên dấu phẩy giữa các cột: `SELECT name city` sẽ hiểu `city` là alias của `name`.
- Dùng `SELECT *` trong báo cáo chính thức: chậm và dễ vỡ khi bảng thêm cột.
- Chuỗi trong SQL dùng **nháy đơn** `'Hà Nội'`; nháy kép dành cho tên cột/bảng.
