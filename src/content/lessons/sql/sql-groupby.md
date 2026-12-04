`GROUP BY` chia bảng thành **nhóm**, rồi hàm tổng hợp tính cho từng nhóm. `HAVING` lọc **nhóm** sau khi đã tính.

```sql
SELECT city, COUNT(*) AS so_khach
FROM customers
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY so_khach DESC;
```

### WHERE hay HAVING?

| | `WHERE` | `HAVING` |
| --- | --- | --- |
| Lọc cái gì | Từng **dòng** trước khi gộp | Từng **nhóm** sau khi gộp |
| Dùng hàm tổng hợp được không | Không | Có |
| Ví dụ | `WHERE status = 'Hoàn thành'` | `HAVING SUM(...) > 1000000` |

### Nhóm theo nhiều cột
```sql
SELECT category, COUNT(*) AS so_sp, AVG(price) AS gia_tb
FROM products
GROUP BY category;
```

### Nhóm theo tháng
Trong SQLite, `strftime('%Y-%m', order_date)` lấy năm-tháng từ ngày:
```sql
SELECT strftime('%Y-%m', order_date) AS thang, COUNT(*) AS so_don
FROM orders
GROUP BY thang
ORDER BY thang;
```

### Lỗi thường gặp
- Cột trong `SELECT` không nằm trong `GROUP BY` cũng không nằm trong hàm tổng hợp. CSDL khác sẽ báo lỗi; SQLite lấy giá trị ngẫu nhiên trong nhóm, dễ ra số sai mà không biết.
- Dùng `WHERE COUNT(*) > 2`: sai, phải là `HAVING`.
