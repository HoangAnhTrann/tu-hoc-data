/// <reference lib="webworker" />
// Chạy Python bằng Pyodide trong Web Worker để giao diện không bị đứng.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'

type Req = { id: number; code: string; tests?: string; files?: Record<string, string> }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pyodide: any = null
let filesWritten = false

async function getPyodide(files?: Record<string, string>) {
  if (!pyodide) {
    const mod = await import(/* @vite-ignore */ PYODIDE_URL + 'pyodide.mjs')
    pyodide = await mod.loadPyodide({ indexURL: PYODIDE_URL })
  }
  if (files && !filesWritten) {
    try { pyodide.FS.mkdir('/data') } catch { /* đã có */ }
    for (const [name, text] of Object.entries(files)) pyodide.FS.writeFile('/data/' + name, text)
    pyodide.FS.chdir('/data')
    filesWritten = true
  }
  return pyodide
}

self.onmessage = async (e: MessageEvent<Req>) => {
  const { id, code, tests, files } = e.data
  const out: string[] = []
  try {
    self.postMessage({ id, status: 'loading' })
    const py = await getPyodide(files)
    py.setStdout({ batched: (s: string) => out.push(s) })
    py.setStderr({ batched: (s: string) => out.push(s) })
    await py.loadPackagesFromImports(code + '\n' + (tests ?? ''))
    self.postMessage({ id, status: 'running' })
    const ns = py.globals.get('dict')()
    await py.runPythonAsync(code, { globals: ns })
    const stdout = out.join('\n')
    let testError: string | null = null
    if (tests) {
      try {
        // biến __output__ cho phép test kiểm tra nội dung đã in
        ns.set('__output__', stdout)
        await py.runPythonAsync(tests, { globals: ns })
      } catch (err) {
        testError = cleanError(String(err))
      }
    }
    ns.destroy()
    self.postMessage({ id, status: 'done', stdout, error: null, testError })
  } catch (err) {
    self.postMessage({ id, status: 'done', stdout: out.join('\n'), error: cleanError(String(err)), testError: null })
  }
}

function cleanError(msg: string) {
  // Bỏ phần traceback nội bộ của Pyodide, giữ các dòng liên quan code người học
  const lines = msg.split('\n')
  const start = lines.findIndex((l) => l.includes('File "<exec>"'))
  return (start >= 0 ? lines.slice(start) : lines.slice(-4)).join('\n').trim()
}
