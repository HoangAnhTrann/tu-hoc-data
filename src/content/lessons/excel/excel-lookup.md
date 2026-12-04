Tra cứu là kỹ năng Excel quan trọng nhất trong công việc văn phòng: lấy giá từ bảng giá, tên khách từ mã khách, mức thưởng từ bảng bậc.

### VLOOKUP
```
=VLOOKUP(giá_trị_tìm, bảng, số_thứ_tự_cột, FALSE)
=VLOOKUP("Chuột không dây", A2:C9, 3, FALSE)
```
- Tìm ở **cột đầu tiên** của bảng, trả về cột thứ n.
- `FALSE` (hoặc 0) = khớp chính xác. **Luôn ghi rõ** khi tra mã/tên.

### INDEX + MATCH: linh hoạt hơn
```
=INDEX(C2:C9, MATCH("Chuột không dây", A2:A9, 0))
```
`MATCH` tìm **vị trí**, `INDEX` lấy giá trị tại vị trí đó. Tra được sang **trái**, không phụ thuộc số thứ tự cột, không vỡ khi chèn cột.

### XLOOKUP (Excel 365/2021)
```
=XLOOKUP("Chuột không dây", A2:A9, C2:C9, "Không thấy")
```

### Tra cứu gần đúng: bảng bậc
Với bảng ngưỡng **sắp tăng dần** (0 → 5%, 1,000,000 → 7%, 5,000,000 → 10%):
```
=VLOOKUP(E2, $H$2:$I$4, 2, TRUE)
```
trả về mức của ngưỡng lớn nhất ≤ E2.

### Lỗi thường gặp
- Quên đối số cuối → Excel tra **gần đúng**, ra kết quả sai mà không báo lỗi.
- `#N/A` do khoảng trắng thừa hoặc số lưu dạng văn bản ở một bên.
- Không khóa vùng bảng bằng `$` → kéo xuống bị lệch vùng.
- Đếm sai số thứ tự cột trong VLOOKUP (đếm từ cột đầu của vùng, không phải cột A).
