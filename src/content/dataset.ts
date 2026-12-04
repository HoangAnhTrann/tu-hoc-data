/**
 * Bộ dữ liệu bán hàng mẫu dùng chung cho cả Python, SQL và Excel.
 * Công ty giả định "Cửa hàng Minh An" bán đồ văn phòng và thiết bị.
 */

type Row = (string | number | null)[]

export const customers = {
  cols: ['customer_id', 'name', 'city', 'segment', 'signup_date'],
  rows: [
    [1, 'Nguyễn Văn An', 'Hà Nội', 'Cá nhân', '2025-01-15'],
    [2, 'Trần Thị Bình', 'TP.HCM', 'Doanh nghiệp', '2025-02-03'],
    [3, 'Lê Hoàng Cường', 'Đà Nẵng', 'Cá nhân', '2025-02-20'],
    [4, 'Phạm Minh Dũng', 'Hà Nội', 'Doanh nghiệp', '2025-03-11'],
    [5, 'Võ Thu Hà', 'TP.HCM', 'Cá nhân', '2025-04-02'],
    [6, 'Đặng Quốc Huy', 'Cần Thơ', 'Cá nhân', '2025-04-18'],
    [7, 'Bùi Thanh Lan', 'Hà Nội', 'Doanh nghiệp', '2025-05-07'],
    [8, 'Hoàng Gia Long', 'Đà Nẵng', 'Doanh nghiệp', '2025-06-21'],
    [9, 'Ngô Bảo Ngọc', 'TP.HCM', 'Cá nhân', '2025-07-09'],
    [10, 'Đỗ Minh Phúc', 'Hải Phòng', null, '2025-08-30'],
  ] as Row[],
}

export const products = {
  cols: ['product_id', 'name', 'category', 'price'],
  rows: [
    [1, 'Bút bi Thiên Long', 'Văn phòng phẩm', 5000],
    [2, 'Giấy A4 Double A', 'Văn phòng phẩm', 85000],
    [3, 'Sổ tay bìa da', 'Văn phòng phẩm', 120000],
    [4, 'Chuột không dây', 'Thiết bị', 250000],
    [5, 'Bàn phím cơ', 'Thiết bị', 1200000],
    [6, 'Màn hình 24 inch', 'Thiết bị', 3500000],
    [7, 'Ghế công thái học', 'Nội thất', 4200000],
    [8, 'Đèn bàn LED', 'Nội thất', 450000],
  ] as Row[],
}

export const employees = {
  cols: ['employee_id', 'name', 'department', 'manager_id', 'salary'],
  rows: [
    [1, 'Mai Anh Tuấn', 'Ban giám đốc', null, 40000000],
    [2, 'Lý Thu Trang', 'Kinh doanh', 1, 25000000],
    [3, 'Phan Văn Khoa', 'Kinh doanh', 2, 15000000],
    [4, 'Trịnh Mỹ Linh', 'Kinh doanh', 2, 14000000],
    [5, 'Cao Đức Minh', 'Kho vận', 1, 18000000],
    [6, 'Hồ Ngọc Yến', 'Kho vận', 5, 11000000],
  ] as Row[],
}

export const orders = {
  cols: ['order_id', 'customer_id', 'employee_id', 'order_date', 'status'],
  rows: [
    [101, 1, 3, '2026-01-05', 'Hoàn thành'],
    [102, 2, 3, '2026-01-12', 'Hoàn thành'],
    [103, 3, 4, '2026-01-20', 'Đã hủy'],
    [104, 4, 4, '2026-02-02', 'Hoàn thành'],
    [105, 2, 3, '2026-02-14', 'Hoàn thành'],
    [106, 5, 4, '2026-02-25', 'Đang giao'],
    [107, 7, 3, '2026-03-03', 'Hoàn thành'],
    [108, 1, 4, '2026-03-15', 'Hoàn thành'],
    [109, 8, 3, '2026-03-28', 'Hoàn thành'],
    [110, 9, 4, '2026-04-06', 'Đã hủy'],
    [111, 4, 3, '2026-04-19', 'Hoàn thành'],
    [112, 2, 4, '2026-05-02', 'Hoàn thành'],
    [113, 6, 3, '2026-05-17', 'Đang giao'],
    [114, 7, 4, '2026-05-30', 'Hoàn thành'],
    [115, 5, 3, '2026-06-08', 'Hoàn thành'],
  ] as Row[],
}

export const orderItems = {
  cols: ['order_id', 'product_id', 'quantity', 'unit_price'],
  rows: [
    [101, 1, 20, 5000], [101, 3, 2, 120000],
    [102, 2, 10, 85000], [102, 4, 5, 250000],
    [103, 6, 1, 3500000],
    [104, 7, 2, 4200000], [104, 8, 2, 450000],
    [105, 5, 3, 1200000], [105, 2, 5, 85000],
    [106, 4, 1, 250000],
    [107, 6, 4, 3400000], [107, 4, 4, 240000],
    [108, 1, 50, 5000],
    [109, 7, 1, 4200000], [109, 5, 1, 1200000],
    [110, 3, 1, 120000],
    [111, 2, 20, 80000],
    [112, 6, 2, 3500000], [112, 8, 3, 450000],
    [113, 5, 1, 1200000],
    [114, 7, 3, 4000000],
    [115, 3, 3, 120000], [115, 1, 10, 5000],
  ] as Row[],
}

const sqlVal = (v: string | number | null) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`)
const insert = (table: string, t: { cols: string[]; rows: Row[] }) =>
  t.rows.map((r) => `INSERT INTO ${table} (${t.cols.join(', ')}) VALUES (${r.map(sqlVal).join(', ')});`).join('\n')

export const SQL_SCHEMA = `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, segment TEXT, signup_date TEXT);
CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price INTEGER);
CREATE TABLE employees (employee_id INTEGER PRIMARY KEY, name TEXT NOT NULL, department TEXT, manager_id INTEGER REFERENCES employees(employee_id), salary INTEGER);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(customer_id), employee_id INTEGER REFERENCES employees(employee_id), order_date TEXT, status TEXT);
CREATE TABLE order_items (order_id INTEGER REFERENCES orders(order_id), product_id INTEGER REFERENCES products(product_id), quantity INTEGER, unit_price INTEGER);
${insert('customers', customers)}
${insert('products', products)}
${insert('employees', employees)}
${insert('orders', orders)}
${insert('order_items', orderItems)}
`

export const SQL_TABLES = [
  { name: 'customers', ...customers, note: 'Khách hàng' },
  { name: 'products', ...products, note: 'Sản phẩm' },
  { name: 'orders', ...orders, note: 'Đơn hàng' },
  { name: 'order_items', ...orderItems, note: 'Chi tiết đơn hàng' },
  { name: 'employees', ...employees, note: 'Nhân viên' },
]

/** Bảng phẳng "sales" (mỗi dòng là một mặt hàng trong đơn) cho Python và Excel */
export const salesFlat = (() => {
  const cols = ['order_id', 'order_date', 'customer', 'city', 'product', 'category', 'quantity', 'unit_price', 'status']
  const rows: Row[] = orderItems.rows.map(([oid, pid, qty, price]) => {
    const o = orders.rows.find((r) => r[0] === oid)!
    const c = customers.rows.find((r) => r[0] === o[1])!
    const p = products.rows.find((r) => r[0] === pid)!
    return [oid, o[3], c[1], c[2], p[1], p[2], qty, price, o[4]]
  })
  return { cols, rows }
})()

const csv = (t: { cols: string[]; rows: Row[] }) =>
  [t.cols.join(','), ...t.rows.map((r) => r.map((v) => (v === null ? '' : String(v).includes(',') ? `"${v}"` : String(v))).join(','))].join('\n')

/** Các file được ghi sẵn vào thư mục /data khi chạy Python */
export const PY_FILES: Record<string, string> = {
  'sales.csv': csv(salesFlat),
  'customers.csv': csv(customers),
  'products.csv': csv(products),
}

/** Lấy một phần bảng sales làm lưới Excel: dòng đầu là tiêu đề */
export function salesGrid(colNames: string[], n = 10): (string | number | null)[][] {
  const idx = colNames.map((c) => salesFlat.cols.indexOf(c))
  return [colNames, ...salesFlat.rows.slice(0, n).map((r) => idx.map((i) => r[i]))]
}
