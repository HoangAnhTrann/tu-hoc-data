# Tự học Data: Python · SQL · Excel/VBA

Ứng dụng web **miễn phí 100%** cho người tự học 3 kỹ năng dữ liệu. Không cần đăng ký, không có server riêng: code chạy ngay trong trình duyệt, tiến độ lưu trên máy người học.

## Tính năng

- **3 kỹ năng, 30 module**: mỗi chủ đề có bài giảng (ví dụ thực tế, "khi nào dùng", "lỗi thường gặp"), bài tập trọng tâm có 3 nấc gợi ý, bài tự rèn luyện chia Dễ / Trung bình / Khá.
- **Chạy và chấm bài tự động**:
  - Python chạy thật bằng [Pyodide](https://pyodide.org) (có pandas), chấm bằng so output hoặc test ẩn.
  - SQL chạy trên SQLite ([sql.js](https://sql.js.org)) với CSDL bán hàng mẫu, chấm bằng so tập kết quả.
  - Công thức Excel tính bằng [HyperFormula](https://hyperformula.handsontable.com) trên lưới dữ liệu mẫu.
  - VBA: đọc hiểu, dự đoán kết quả, điền khuyết, sắp xếp dòng code (VBA không chạy được trong trình duyệt).
- **Tổng quan**: bản đồ nhiệt học tập 12 tháng kiểu GitHub (rê chuột xem nhanh, bấm xem chi tiết ngày), chuỗi ngày học, mục tiêu ngày, "Học tiếp", danh sách "Cần ôn lại".
- **Bài test**: theo chủ đề hoặc tổng hợp kỹ năng; 5 dạng câu (một đáp án, nhiều đáp án, đọc output/query/code, điền khuyết, sắp xếp); hẹn giờ tùy chọn; giải thích từng đáp án; lịch sử điểm.
- **Flashcard**: thẻ lật 2 mặt, lọc theo kỹ năng/chủ đề/trạng thái, xáo trộn, đánh dấu "Cần ôn lại / Đã nhớ" (lịch ôn kiểu Leitner), phím tắt.
- **Project cuối khóa + AI Mentor**: 5 đề mẫu hoặc tự đặt đề tài; 4 chặng có checklist và ghi chú; AI Mentor hỏi gợi mở, chỉ ra lỗi logic trước khi đưa lời giải.
- Tìm kiếm toàn văn (gõ không dấu được), dark mode, giao diện điện thoại, xuất/nhập file sao lưu JSON, dữ liệu demo để xem thử heatmap.

## AI Mentor dùng key của ai?

Của chính người học. App gọi thẳng API từ trình duyệt bằng key người dùng nhập trong **Cài đặt** (Google Gemini có tầng miễn phí; hỗ trợ thêm Claude, OpenAI, OpenRouter). Key chỉ lưu trong trình duyệt và không nằm trong file sao lưu. Không có key thì mọi tính năng khác vẫn dùng bình thường.

## Chạy trên máy

Cần Node.js 20 trở lên.

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test         # kiểm tra nội dung: id không trùng, mọi lời giải SQL/Excel chấm đúng
npm run build    # build ra thư mục dist/
```

## Deploy lên GitHub Pages

Repo đã có sẵn workflow `.github/workflows/deploy.yml`: mỗi lần push lên `main` sẽ chạy test, build và đăng.

1. GitHub Pages miễn phí yêu cầu repo **public** (repo private cần gói GitHub trả phí): Settings → General → Danger Zone → Change visibility.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Vào tab Actions, chạy lại workflow "Deploy lên GitHub Pages" (hoặc push một commit). App sẽ có ở `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

Cũng có thể deploy thư mục `dist/` lên Netlify, Vercel hoặc Cloudflare Pages (đều có gói miễn phí).

## Thêm nội dung

Nội dung nằm trong `src/content/`:

```
src/content/
  lessons/<kỹ năng>/<id chủ đề>.md   bài giảng (Markdown)
  python.ts, sql.ts, excel.ts        module, chủ đề, bài tập, câu test, flashcard
  dataset.ts                         dữ liệu bán hàng mẫu dùng chung
  projects.ts                        đề project mẫu và 4 chặng
```

Mỗi chủ đề cần: 1 bài giảng, ít nhất 2 bài trọng tâm, 3 bài tự rèn luyện, 4 câu test, 4 flashcard. Module chưa có chủ đề sẽ hiện "Đang biên soạn". Chạy `npm test` sau khi thêm để kiểm tra lời giải.

## Công nghệ

Vite, React, TypeScript, Tailwind CSS, Dexie (IndexedDB), CodeMirror 6, Pyodide, sql.js, HyperFormula 3.5 (GPLv3), MiniSearch, react-markdown.

## Giấy phép

GPL-3.0, vì app dùng HyperFormula theo giấy phép GPLv3.
