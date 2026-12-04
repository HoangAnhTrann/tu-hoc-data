import type { ProjectTemplate } from '../types'

export const STAGES = [
  { id: 0, name: 'Ý tưởng và cấu trúc dữ liệu', goal: 'Hiểu bài toán, xác định câu hỏi cần trả lời, mô tả dữ liệu đầu vào và đầu ra.' },
  { id: 1, name: 'Xử lý, truy vấn, tự động hóa', goal: 'Làm sạch, biến đổi, tính toán để trả lời từng câu hỏi.' },
  { id: 2, name: 'Kiểm thử và tối ưu', goal: 'Đối chiếu số liệu, xử lý trường hợp biên, làm code/công thức gọn và nhanh hơn.' },
  { id: 3, name: 'Hoàn thiện báo cáo và trình bày', goal: 'Tóm tắt phát hiện, trực quan hóa, viết README hoặc slide.' },
]

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'pt-sales-sql',
    title: 'Phân tích doanh thu cửa hàng bằng SQL',
    skills: ['sql'],
    level: 'easy',
    description: 'Dùng CSDL mẫu "Minh An" trong app để trả lời 8 câu hỏi kinh doanh: doanh thu theo tháng, theo danh mục, top khách hàng, tỷ lệ hủy đơn, hiệu suất nhân viên.',
    dataset: 'CSDL mẫu trong app (customers, products, orders, order_items, employees)',
    deliverables: ['File .sql chứa 8 truy vấn có chú thích', 'Bảng kết quả và 3 nhận xét chính'],
    stages: [
      ['Liệt kê 8 câu hỏi kinh doanh', 'Vẽ sơ đồ quan hệ 5 bảng', 'Xác định công thức doanh thu'],
      ['Viết truy vấn doanh thu theo tháng và danh mục', 'Top 3 khách hàng theo doanh thu', 'Tỷ lệ hủy đơn và doanh thu theo nhân viên'],
      ['Đối chiếu tổng doanh thu giữa các truy vấn', 'Kiểm tra trường hợp đơn hủy, khách chưa mua', 'Viết lại truy vấn dài bằng CTE'],
      ['Tóm tắt 3 phát hiện quan trọng', 'Đề xuất 2 hành động cho cửa hàng'],
    ],
  },
  {
    id: 'pt-cleaning-python',
    title: 'Làm sạch và tổng hợp dữ liệu bán hàng bằng Python',
    skills: ['python'],
    level: 'medium',
    description: 'Viết script Python đọc file sales.csv, kiểm tra dữ liệu lỗi (số âm, thiếu giá trị), tính doanh thu theo thành phố và danh mục, xuất báo cáo dạng bảng.',
    dataset: 'File /data/sales.csv có sẵn trong môi trường Python của app',
    deliverables: ['Script .py có các hàm tách riêng', 'Báo cáo in ra màn hình hoặc file CSV kết quả'],
    stages: [
      ['Đọc file và in 5 dòng đầu', 'Liệt kê các cột và kiểu dữ liệu', 'Viết ra các bước xử lý dự kiến'],
      ['Viết hàm đọc số an toàn', 'Tính doanh thu từng dòng', 'Tổng hợp theo thành phố và danh mục (dict hoặc pandas)'],
      ['Thêm dòng lỗi giả để thử hàm làm sạch', 'So sánh tổng với kết quả SQL tương ứng'],
      ['In báo cáo định dạng đẹp bằng f-string', 'Viết README mô tả cách chạy'],
    ],
  },
  {
    id: 'pt-dashboard-excel',
    title: 'Dashboard bán hàng trên Excel',
    skills: ['excel'],
    level: 'medium',
    description: 'Xây dashboard 1 trang: KPI (doanh thu, số đơn, giá trị đơn trung bình), bảng tổng hợp theo thành phố/danh mục bằng SUMIFS, tra cứu thông tin khách theo mã, định dạng có điều kiện.',
    dataset: 'Xuất bảng sales từ app (Python: pandas.to_csv hoặc copy từ bài Excel) rồi mở trong Excel/Google Sheets',
    deliverables: ['File .xlsx có sheet Data và sheet Dashboard', 'Ảnh chụp dashboard'],
    stages: [
      ['Phác thảo bố cục dashboard trên giấy', 'Chuyển dữ liệu thành Table'],
      ['Ô KPI bằng SUM, COUNTIFS, AVERAGE', 'Bảng tổng hợp bằng SUMIFS', 'Ô tra cứu khách bằng XLOOKUP hoặc INDEX/MATCH'],
      ['Kiểm tra tổng dashboard khớp tổng dữ liệu', 'Thêm dòng mới, xác nhận dashboard tự cập nhật'],
      ['Định dạng có điều kiện, biểu đồ', 'Viết ghi chú cách dùng'],
    ],
  },
  {
    id: 'pt-vba-report',
    title: 'Macro tự động tạo báo cáo tuần',
    skills: ['excel'],
    level: 'hard',
    description: 'Viết macro VBA: duyệt bảng đơn hàng, tính thành tiền, tô màu đơn lớn, tạo sheet tổng hợp theo thành phố và lưu file báo cáo kèm ngày.',
    dataset: 'File .xlsm do bạn tạo từ bảng sales',
    deliverables: ['File .xlsm có macro chạy được', 'Mô tả các bước macro thực hiện'],
    stages: [
      ['Liệt kê các thao tác đang làm tay mỗi tuần', 'Ghi macro (Record Macro) để xem code mẫu'],
      ['Vòng lặp tính thành tiền', 'Tô màu đơn > 5 triệu', 'Tạo sheet tổng hợp'],
      ['Chạy thử với dữ liệu rỗng và dữ liệu lớn', 'Thêm Option Explicit và xử lý lỗi'],
      ['Thêm nút bấm chạy macro', 'Viết hướng dẫn sử dụng'],
    ],
  },
  {
    id: 'pt-combo',
    title: 'Pipeline kết hợp: SQL → Python → Excel',
    skills: ['sql', 'python', 'excel'],
    level: 'hard',
    description: 'Trích xuất dữ liệu bằng SQL, xử lý và tính chỉ số khách hàng (RFM: Recency, Frequency, Monetary) bằng Python, rồi trình bày phân khúc khách trên Excel.',
    dataset: 'CSDL mẫu trong app + file sales.csv',
    deliverables: ['Truy vấn SQL trích xuất', 'Script Python tính RFM', 'File Excel trình bày phân khúc'],
    stages: [
      ['Tìm hiểu mô hình RFM', 'Xác định cột cần cho từng chỉ số'],
      ['Truy vấn SQL lấy ngày mua gần nhất, số đơn, tổng tiền theo khách', 'Python chấm điểm 1-3 cho từng chỉ số', 'Gán phân khúc'],
      ['Kiểm tra khách chưa mua, đơn hủy', 'Đối chiếu số khách mỗi phân khúc'],
      ['Bảng và biểu đồ phân khúc trên Excel', 'Đề xuất chăm sóc cho từng phân khúc'],
    ],
    source: { label: 'Giới thiệu RFM (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RFM_(market_research)' },
  },
]
