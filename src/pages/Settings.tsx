import { useState } from 'react'
import { askAI, PROVIDERS } from '../ai/mentor'
import { PageHeader } from '../components/ui'
import { DEFAULT_MODELS, exportAll, importAll, saveSettings, seedDemo, wipeAll, type AIProvider } from '../lib/db'
import { useSettings } from '../lib/stats'

export default function Settings() {
  const s = useSettings()
  const [msg, setMsg] = useState('')
  const [dataMsg, setDataMsg] = useState('')
  const [testing, setTesting] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const prov = PROVIDERS[s.provider]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Cài đặt" />

      <section className="card space-y-4">
        <h2 className="font-semibold">Học tập</h2>
        <label className="block text-sm">
          Mục tiêu điểm hoạt động mỗi ngày
          <input type="number" min={1} max={50} className="input mt-1 w-32" value={s.dailyGoal} onChange={(e) => saveSettings({ dailyGoal: Math.max(1, Number(e.target.value) || 1) })} />
        </label>
        <p className="text-xs text-slate-500">Cách tính điểm (dùng cho heatmap): 1 điểm mỗi bài giảng hoặc bài tập hoàn thành, 2 điểm mỗi bài test, 1 điểm mỗi 20 thẻ flashcard, 1 điểm mỗi 15 phút học.</p>
        <div className="flex items-center gap-3 text-sm">
          Giao diện:
          {(['light', 'dark'] as const).map((t) => (
            <button key={t} className={`btn-ghost ${s.theme === t ? 'ring-2 ring-indigo-400' : ''}`} onClick={() => { saveSettings({ theme: t }); document.documentElement.classList.toggle('dark', t === 'dark') }}>{t === 'light' ? '☀️ Sáng' : '🌙 Tối'}</button>
          ))}
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">AI Mentor</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">App gọi thẳng API của nhà cung cấp bạn chọn, bằng key của bạn. Key chỉ lưu trong trình duyệt này và không được đưa vào file sao lưu. Đừng nhập key trên máy dùng chung.</p>
        <label className="block text-sm">
          Nhà cung cấp
          <select className="input mt-1" value={s.provider} onChange={(e) => { const p = e.target.value as AIProvider; saveSettings({ provider: p, model: DEFAULT_MODELS[p] }) }}>
            {(Object.keys(PROVIDERS) as AIProvider[]).map((p) => <option key={p} value={p}>{PROVIDERS[p].label}</option>)}
          </select>
        </label>
        <p className="text-xs text-slate-500">{prov.note} <a className="text-indigo-600 underline" href={prov.keyUrl} target="_blank" rel="noreferrer">Lấy API key</a></p>
        <label className="block text-sm">
          API key
          <div className="mt-1 flex gap-2">
            <input className="input font-mono" type={showKey ? 'text' : 'password'} value={s.apiKey} onChange={(e) => saveSettings({ apiKey: e.target.value.trim() })} placeholder="Dán key vào đây" autoComplete="off" />
            <button className="btn-ghost" onClick={() => setShowKey(!showKey)}>{showKey ? 'Ẩn' : 'Hiện'}</button>
          </div>
        </label>
        <label className="block text-sm">
          Mô hình
          <input className="input mt-1 font-mono" list="models" value={s.model} onChange={(e) => saveSettings({ model: e.target.value.trim() })} />
          <datalist id="models">{prov.models.map((m) => <option key={m} value={m} />)}</datalist>
          <span className="text-xs text-slate-500">Tên mô hình thay đổi theo thời gian; nếu báo lỗi "model not found", hãy chọn tên khác trong danh sách hoặc theo tài liệu của nhà cung cấp.</span>
        </label>
        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={!s.apiKey || testing} onClick={async () => {
            setTesting(true); setMsg('')
            try { const r = await askAI([{ role: 'user', content: 'Trả lời đúng một câu: "Kết nối thành công!"' }], 'Bạn là trợ lý kiểm tra kết nối.'); setMsg('✓ ' + r.slice(0, 120)) } catch (e) { setMsg('✗ ' + (e as Error).message) } finally { setTesting(false) }
          }}>{testing ? 'Đang thử...' : 'Thử kết nối'}</button>
          {s.apiKey && <button className="btn-ghost" onClick={() => saveSettings({ apiKey: '' })}>Xóa key</button>}
        </div>
        {msg && <p className={`text-sm ${msg.startsWith('✓') ? 'text-emerald-600' : 'text-rose-600'}`}>{msg}</p>}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Dữ liệu và sao lưu</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Toàn bộ tiến độ lưu trong trình duyệt (IndexedDB). Xóa dữ liệu trình duyệt hoặc đổi máy sẽ mất tiến độ, nên thỉnh thoảng hãy xuất file sao lưu.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={async () => {
            const data = await exportAll()
            const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
            const a = document.createElement('a')
            a.href = url
            a.download = `tu-hoc-data-backup-${new Date().toISOString().slice(0, 10)}.json`
            a.click()
            URL.revokeObjectURL(url)
          }}>⬇ Xuất sao lưu (JSON)</button>
          <label className="btn-ghost cursor-pointer">
            ⬆ Nhập sao lưu
            <input type="file" accept="application/json" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              try { await importAll(JSON.parse(await f.text())); setDataMsg('✓ Đã nhập dữ liệu sao lưu.') } catch (err) { setDataMsg('✗ ' + (err as Error).message) }
              e.target.value = ''
            }} />
          </label>
          <button className="btn-ghost text-rose-600" onClick={async () => { if (confirm('Xóa toàn bộ tiến độ, lịch sử, flashcard và project? Không thể hoàn tác.')) { await wipeAll(); setDataMsg('✓ Đã xóa dữ liệu.') } }}>🗑 Xóa toàn bộ dữ liệu</button>
          <button className="btn-ghost" onClick={async () => { if (confirm('Thêm lịch sử học giả lập 4 tháng để xem thử heatmap? (Có thể xóa bằng nút Xóa toàn bộ dữ liệu)')) { await seedDemo(); setDataMsg('✓ Đã thêm dữ liệu demo. Xem trang Tổng quan.') } }}>✨ Thêm dữ liệu demo</button>
        </div>
        {dataMsg && <p className={`text-sm ${dataMsg.startsWith('✓') ? 'text-emerald-600' : 'text-rose-600'}`}>{dataMsg}</p>}
      </section>

      <p className="text-center text-xs text-slate-400">Ứng dụng miễn phí, mã nguồn mở. Chạy Python bằng Pyodide, SQL bằng sql.js (SQLite), công thức Excel bằng HyperFormula.</p>
    </div>
  )
}
