import { getSettings, type AIProvider } from '../lib/db'

export interface AIMessage { role: 'user' | 'assistant'; content: string }

export const PROVIDERS: Record<AIProvider, { label: string; keyUrl: string; note: string; models: string[] }> = {
  gemini: {
    label: 'Google Gemini',
    keyUrl: 'https://aistudio.google.com/apikey',
    note: 'Có tầng miễn phí giới hạn số lượt gọi mỗi phút/ngày (xem trang Rate limits của Google).',
    models: ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'],
  },
  anthropic: {
    label: 'Anthropic Claude',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    note: 'Trả phí theo lượt dùng.',
    models: ['claude-haiku-5-5', 'claude-sonnet-5-5'],
  },
  openai: {
    label: 'OpenAI',
    keyUrl: 'https://platform.openai.com/api-keys',
    note: 'Trả phí theo lượt dùng.',
    models: ['gpt-5-mini', 'gpt-5'],
  },
  openrouter: {
    label: 'OpenRouter',
    keyUrl: 'https://openrouter.ai/keys',
    note: 'Một key dùng nhiều mô hình; có một số mô hình miễn phí (tên kết thúc bằng :free).',
    models: ['openrouter/auto', 'google/gemini-3.6-flash'],
  },
}

export const MENTOR_SYSTEM = `Bạn là "AI Mentor" trong một app tự học Python, SQL và Excel/VBA, nói tiếng Việt, thân thiện và ngắn gọn.
Nguyên tắc hướng dẫn (rất quan trọng):
1. Ưu tiên phương pháp Socratic: đặt 1-2 câu hỏi gợi mở để người học tự nghĩ, thay vì đưa đáp án ngay.
2. Khi người học dán code/query/công thức: chỉ ra CHỖ và LOẠI lỗi logic hoặc cú pháp, giải thích vì sao sai, gợi ý hướng sửa. Không viết lại toàn bộ lời giải.
3. Chia việc lớn thành bước nhỏ, mỗi lần chỉ nêu bước tiếp theo.
4. Chỉ đưa lời giải hoàn chỉnh khi tin nhắn có dòng "[YÊU CẦU LỜI GIẢI]". Khi đó vẫn giải thích từng bước.
5. Dùng ví dụ gắn với dữ liệu bán hàng (khách hàng, sản phẩm, đơn hàng) khi phù hợp. Code đặt trong khối \`\`\`.
6. Giữ câu trả lời dưới khoảng 250 từ trừ khi được yêu cầu chi tiết.`

export function hasAI() {
  return Boolean(getSettings().apiKey)
}

/** Gọi trực tiếp API nhà cung cấp từ trình duyệt bằng key của người dùng. */
export async function askAI(messages: AIMessage[], system = MENTOR_SYSTEM): Promise<string> {
  const { provider, apiKey, model } = getSettings()
  if (!apiKey) throw new Error('Chưa có API key. Vào Cài đặt để nhập key.')

  if (provider === 'gemini') {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data?.error?.message ?? `Lỗi ${res.status}`)
    return data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') || '(Không có nội dung trả về)'
  }

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model, max_tokens: 1500, system, messages }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data?.error?.message ?? `Lỗi ${res.status}`)
    return data?.content?.filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('') || '(Không có nội dung trả về)'
  }

  // OpenAI và OpenRouter dùng chung định dạng Chat Completions
  const url = provider === 'openai' ? 'https://api.openai.com/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions'
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, ...messages] }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data?.error?.message ?? `Lỗi ${res.status}`)
  return data?.choices?.[0]?.message?.content || '(Không có nội dung trả về)'
}
