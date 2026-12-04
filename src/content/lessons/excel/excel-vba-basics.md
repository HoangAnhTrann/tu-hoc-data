**VBA** (Visual Basic for Applications) tự động hóa những việc lặp đi lặp lại trong Excel: định dạng báo cáo, gộp sheet, xuất file. Mở trình soạn thảo bằng **Alt + F11**, chèn *Module*, viết `Sub`, chạy bằng **F5**. File phải lưu dạng **.xlsm**.

```vb
Sub ChaoMung()
    MsgBox "Xin chào, " & Application.UserName
End Sub
```

### Biến và kiểu
```vb
Dim soDong As Long
Dim ten As String
Dim tongTien As Double
soDong = 10
```
Thêm `Option Explicit` ở đầu module để bắt buộc khai báo biến (tránh lỗi gõ sai tên).

### Đọc và ghi ô
```vb
Range("A1").Value = "Báo cáo"
Cells(2, 3).Value = 100            ' dòng 2, cột 3 = C2
Range("D2").Formula = "=B2*C2"
tongTien = Range("E10").Value
```

### Vòng lặp qua các dòng
```vb
Sub TinhThanhTien()
    Dim i As Long, cuoi As Long
    cuoi = Cells(Rows.Count, "A").End(xlUp).Row   ' dòng cuối có dữ liệu
    For i = 2 To cuoi
        Cells(i, "D").Value = Cells(i, "B").Value * Cells(i, "C").Value
    Next i
End Sub
```

### If trong VBA
```vb
If Cells(i, "D").Value > 5000000 Then
    Cells(i, "D").Interior.Color = vbYellow
ElseIf Cells(i, "D").Value = 0 Then
    Cells(i, "D").Font.Color = vbRed
End If
```

### Khi nào dùng
- Việc lặp lại hằng ngày/tuần với cùng các bước; thao tác trên nhiều sheet/file.
- Công thức hoặc Power Query đã làm được thì ưu tiên chúng: dễ bảo trì hơn macro.

### Lỗi thường gặp
- Lưu thành `.xlsx` → **mất toàn bộ macro**.
- Không khai báo biến (thiếu `Option Explicit`) → gõ sai tên biến vẫn chạy, ra kết quả sai.
- Dùng `Integer` cho số dòng (tối đa 32,767) → lỗi *Overflow*. Dùng `Long`.
- Macro không thể *Undo* (Ctrl + Z). Hãy sao lưu file trước khi chạy thử.

> VBA không chạy được trong trình duyệt, nên bài tập VBA trong app là dạng đọc hiểu, dự đoán kết quả, điền khuyết và sắp xếp dòng code. Hãy mở Excel thật để chạy thử các ví dụ.
