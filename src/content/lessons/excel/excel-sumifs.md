`SUMIFS`, `COUNTIFS`, `AVERAGEIFS` tính tổng/đếm/trung bình **có điều kiện**. Đây là cách nhanh nhất làm báo cáo tổng hợp mà không cần PivotTable.

```
=SUMIFS(vùng_tính_tổng, vùng_điều_kiện_1, điều_kiện_1, [vùng_2, điều_kiện_2], ...)
=SUMIFS(H2:H24, D2:D24, "Hà Nội")
=SUMIFS(H2:H24, D2:D24, "Hà Nội", F2:F24, "Thiết bị")
=COUNTIFS(I2:I24, "Hoàn thành")
=AVERAGEIFS(H2:H24, F2:F24, "Văn phòng phẩm")
```

### Điều kiện dạng so sánh
Điều kiện là **chuỗi**; ghép với ô bằng `&`:
```
=COUNTIFS(G2:G24, ">=10")
=SUMIFS(H2:H24, B2:B24, ">="&K1, B2:B24, "<="&K2)   -- khoảng ngày trong K1, K2
=COUNTIFS(E2:E24, "Bút*")                           -- ký tự đại diện * và ?
```

### Khi nào dùng
- Bảng tổng hợp theo tiêu chí: doanh thu theo vùng, theo tháng, theo nhân viên.
- Dashboard cập nhật tự động khi dữ liệu thêm dòng (kết hợp Table).

### Lỗi thường gặp
- Các vùng có **kích thước khác nhau** → `#VALUE!`.
- Viết `">=K1"` (so với chữ "K1") thay vì `">="&K1`.
- Nhầm thứ tự đối số giữa `SUMIF` (vùng điều kiện trước) và `SUMIFS` (vùng tính tổng trước). Nên dùng luôn `SUMIFS` cho thống nhất.
