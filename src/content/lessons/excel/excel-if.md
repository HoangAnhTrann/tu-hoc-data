Hàm `IF` cho bảng tính "ra quyết định": gắn nhãn, phân loại, tính thưởng. Kết hợp với `AND`, `OR`, `IFS` để xử lý nhiều điều kiện.

```
=IF(điều_kiện, giá_trị_nếu_đúng, giá_trị_nếu_sai)
=IF(G2>=10, "Sỉ", "Lẻ")
```

### Nhiều điều kiện
```
=IF(AND(G2>=10, H2>=100000), "Đơn lớn", "Thường")
=IF(OR(D2="Hà Nội", D2="TP.HCM"), 20000, 35000)
```

### Nhiều mức: IF lồng hoặc IFS
```
=IF(E2>=5000000, "Vàng", IF(E2>=1000000, "Bạc", "Thường"))
=IFS(E2>=5000000, "Vàng", E2>=1000000, "Bạc", TRUE, "Thường")
```
`IFS` dễ đọc hơn khi có từ 3 mức trở lên; `TRUE` ở cuối đóng vai trò "còn lại".

### Bắt lỗi: IFERROR
```
=IFERROR(D2/C2, 0)
```

### Khi nào dùng
- Phân loại theo ngưỡng (xếp hạng, mức chiết khấu), gắn cờ dữ liệu bất thường.
- `IFERROR` khi phép tính có thể lỗi (chia 0, tra cứu không thấy).

### Lỗi thường gặp
- Văn bản trong công thức phải có **nháy kép**: `"Sỉ"`. Thiếu nháy → `#NAME?`.
- Thứ tự mức trong IF lồng: đặt ngưỡng cao trước.
- Lạm dụng `IFERROR` che mất lỗi thật (sai vùng, sai kiểu dữ liệu).
- Máy cài định dạng Việt Nam có thể dùng dấu `;` thay `,` để ngăn cách đối số.
