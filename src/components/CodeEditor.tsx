import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { sql, SQLite } from '@codemirror/lang-sql'
import { StreamLanguage } from '@codemirror/language'
import { vb } from '@codemirror/legacy-modes/mode/vb'
import { useEffect, useState } from 'react'

const langs = {
  python: () => [python()],
  sql: () => [sql({ dialect: SQLite })],
  vb: () => [StreamLanguage.define(vb)],
  excel: () => [],
}

function useDark() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

export function CodeEditor({ value, onChange, lang, minHeight = '160px', onRun, readOnly }: {
  value: string
  onChange?: (v: string) => void
  lang: keyof typeof langs
  minHeight?: string
  onRun?: () => void
  readOnly?: boolean
}) {
  const dark = useDark()
  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-300 text-sm dark:border-slate-700"
      onKeyDown={(e) => {
        if (onRun && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault()
          onRun()
        }
      }}
    >
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={langs[lang]()}
        theme={dark ? 'dark' : 'light'}
        minHeight={minHeight}
        readOnly={readOnly}
        basicSetup={{ lineNumbers: lang !== 'excel', foldGutter: false, highlightActiveLine: !readOnly }}
      />
    </div>
  )
}

export function CodeBlock({ code, lang = 'python' }: { code: string; lang?: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-relaxed text-slate-100" data-lang={lang}>
      <code>{code}</code>
    </pre>
  )
}
