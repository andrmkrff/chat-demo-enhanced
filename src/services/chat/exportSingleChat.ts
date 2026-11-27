import type { AssistantMessage, Message, Session } from './types.js'

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function sanitizeFilename(title: string): string {
  return (title || 'deepseek-chat').replace(/[<>:"/\\|?*]+/g, '_').trim()
}

function getActiveThread(session: Session): Message[] {
  const messages = session.messages || []
  if (messages.length === 0) {
    return []
  }
  if (session.rootMessageId === undefined) {
    return messages
  }
  if (session.rootMessageId === null) {
    return []
  }

  const byId = new Map<string, Message>()
  const childrenMap = new Map<string, Message[]>()

  for (const msg of messages) {
    byId.set(msg.id, msg)
    if (msg.parentId) {
      const siblings = childrenMap.get(msg.parentId) || []
      siblings.push(msg)
      childrenMap.set(msg.parentId, siblings)
    }
  }

  const thread: Message[] = []
  let current: Message | undefined = byId.get(session.rootMessageId)

  while (current) {
    thread.push(current)
    const nextId = current.selectedChildId
    if (nextId && byId.has(nextId)) {
      current = byId.get(nextId)
    } else {
      const children = childrenMap.get(current.id)
      current = children && children.length > 0 ? children[children.length - 1] : undefined
    }
  }

  return thread
}

function extractAssistantContent(msg: AssistantMessage): { thinking: string; text: string } {
  const thinkingParts: string[] = []
  const textParts: string[] = []

  for (const block of msg.blocks || []) {
    if (block.type === 'thinking' && block.thinking) {
      thinkingParts.push(block.thinking)
    } else if (block.type === 'text' && block.text) {
      textParts.push(block.text)
    }
  }

  return {
    thinking: thinkingParts.join('\n\n').trim(),
    text: textParts.join('').trim(),
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Конвертер Markdown в аккуратный HTML для автономного просмотра
function markdownToHtml(md: string): string {
  const codeBlocks: string[] = []

  // 1. Вырезаем многострочные блоки кода ```lang ... ```
  let text = md.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const langLabel = lang ? escapeHtml(lang) : 'CODE'
    const header = `<div class="code-header"><span>${langLabel}</span><button type="button" class="copy-btn" onclick="copyCode(this)">Копировать</button></div>`
    const html = `<div class="code-wrap">${header}<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre></div>`
    codeBlocks.push(html)
    return `\n@@CODEBLOCK_${codeBlocks.length - 1}@@\n`
  })

  // 2. Экранируем остальной HTML
  text = escapeHtml(text)

  // 3. Строчный код `...`
  const inlineCodes: string[] = []
  text = text.replace(/`([^`\n]+)`/g, (_, code) => {
    inlineCodes.push(`<code>${code}</code>`)
    return `@@INLINECODE_${inlineCodes.length - 1}@@`
  })

  // 4. Форматирование текста: жирный, курсив, ссылки
  text = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>'
    )

  // 5. Разбор строк: заголовки, списки, разделители, абзацы
  const lines = text.split('\n')
  const out: string[] = []
  let inUl = false
  let inOl = false

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>')
      inUl = false
    }
    if (inOl) {
      out.push('</ol>')
      inOl = false
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) {
      closeLists()
      continue
    }

    if (line.startsWith('@@CODEBLOCK_')) {
      closeLists()
      out.push(line)
      continue
    }

    if (line === '---' || line === '***') {
      closeLists()
      out.push('<hr>')
      continue
    }

    const hMatch = line.match(/^(#{1,4})\s+(.+)$/)
    if (hMatch) {
      closeLists()
      const level = hMatch[1].length
      out.push(`<h${level + 1}>${hMatch[2]}</h${level + 1}>`)
      continue
    }

    const ulMatch = line.match(/^[-*•]\s+(.+)$/)
    if (ulMatch) {
      if (inOl) {
        out.push('</ol>')
        inOl = false
      }
      if (!inUl) {
        out.push('<ul>')
        inUl = true
      }
      out.push(`<li>${ulMatch[1]}</li>`)
      continue
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/)
    if (olMatch) {
      if (inUl) {
        out.push('</ul>')
        inUl = false
      }
      if (!inOl) {
        out.push('<ol>')
        inOl = true
      }
      out.push(`<li>${olMatch[1]}</li>`)
      continue
    }

    closeLists()
    out.push(`<p>${line}</p>`)
  }

  closeLists()

  let result = out.join('\n')

  // 6. Возвращаем код на место
  result = result.replace(/@@INLINECODE_(\d+)@@/g, (_, idx) => inlineCodes[Number(idx)])
  result = result.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)])

  return result
}

// 1. Экспорт в Markdown (.md)
export function exportSessionToMarkdown(session: Session) {
  const thread = getActiveThread(session)
  const title = session.title || 'Диалог с DeepSeek'
  const lines: string[] = [`# ${title}`, '']

  for (const msg of thread) {
    if (msg.role === 'user') {
      lines.push('## Вы', '', msg.content || '', '', '---', '')
    } else {
      const { thinking, text } = extractAssistantContent(msg)
      lines.push('## DeepSeek', '')

      if (thinking) {
        lines.push(
          '<details>',
          '<summary>Размышления (Thinking)</summary>',
          '',
          thinking,
          '',
          '</details>',
          ''
        )
      }

      lines.push(text, '', '---', '')
    }
  }

  downloadFile(lines.join('\n'), `${sanitizeFilename(title)}.md`, 'text/markdown')
}

// 2. Экспорт в HTML (.html)
export function exportSessionToHtml(session: Session) {
  const thread = getActiveThread(session)
  const title = session.title || 'Диалог с DeepSeek'

  const htmlBlocks = thread.map((msg) => {
    if (msg.role === 'user') {
      return `
        <div class="msg user">
          <div class="author">Вы</div>
          <div class="body">${markdownToHtml(msg.content || '')}</div>
        </div>
      `
    }

    const { thinking, text } = extractAssistantContent(msg)
    const thinkingHtml = thinking
      ? `<details class="think"><summary>Размышления (Thinking)</summary><div class="think-body">${markdownToHtml(thinking)}</div></details>`
      : ''

    return `
      <div class="msg bot">
        <div class="author">DeepSeek</div>
        ${thinkingHtml}
        <div class="body">${markdownToHtml(text)}</div>
      </div>
    `
  })

  const fullHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --user-bg: #eff6ff;
      --user-border: #bfdbfe;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --code-bg: #1e293b;
      --code-text: #f8fafc;
      --inline-bg: #f1f5f9;
      --think-bg: #f1f5f9;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0f172a;
        --card: #1e293b;
        --user-bg: #172554;
        --user-border: #1e40af;
        --border: #334155;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --code-bg: #020617;
        --code-text: #e2e8f0;
        --inline-bg: #334155;
        --think-bg: #0f172a;
      }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      max-width: 840px;
      margin: 32px auto;
      padding: 0 20px;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
    }
    h1 {
      font-size: 24px;
      margin-bottom: 24px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .msg {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 22px;
      margin-bottom: 18px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .msg.user {
      background: var(--user-bg);
      border-color: var(--user-border);
    }
    .author {
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 10px;
      color: var(--muted);
    }
    .body > *:first-child { margin-top: 0; }
    .body > *:last-child { margin-bottom: 0; }
    h2, h3, h4 { margin: 18px 0 8px; line-height: 1.35; }
    h2 { font-size: 18px; border-bottom: 1px solid var(--border); padding-bottom: 4px; }
    h3 { font-size: 16px; }
    p { margin: 10px 0; }
    ul, ol { margin: 10px 0; padding-left: 24px; }
    li { margin: 4px 0; }
    hr { border: none; border-top: 1px solid var(--border); margin: 16px 0; }
    a { color: #3b82f6; text-decoration: none; }
    a:hover { text-decoration: underline; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.88em;
      background: var(--inline-bg);
      padding: 2px 6px;
      border-radius: 5px;
    }
    .code-wrap {
      margin: 12px 0;
      border-radius: 10px;
      overflow: hidden;
      background: var(--code-bg);
      color: var(--code-text);
    }
    .code-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      text-transform: uppercase;
      padding: 6px 14px;
      background: rgba(255, 255, 255, 0.06);
      color: #94a3b8;
      font-family: ui-monospace, monospace;
    }
    .copy-btn {
      background: transparent;
      border: 1px solid rgba(148, 163, 184, 0.3);
      color: #cbd5e1;
      border-radius: 5px;
      padding: 2px 8px;
      font-size: 11px;
      cursor: pointer;
      font-family: system-ui, sans-serif;
      transition: background 0.15s, color 0.15s;
    }
    .copy-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
    }
    .code-wrap pre {
      margin: 0;
      padding: 14px;
      overflow-x: auto;
    }
    .code-wrap code {
      background: transparent;
      padding: 0;
      color: inherit;
      font-size: 13.5px;
    }
    .think {
      background: var(--think-bg);
      border: 1px solid var(--border);
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 14px;
      font-size: 14px;
    }
    .think summary {
      cursor: pointer;
      font-weight: 600;
      color: var(--muted);
    }
    .think-body {
      margin-top: 10px;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${htmlBlocks.join('\n')}
  <script>
    function copyCode(btn) {
      const code = btn.closest('.code-wrap').querySelector('code').innerText;
      navigator.clipboard.writeText(code).then(() => {
        const orig = btn.innerText;
        btn.innerText = 'Скопировано ✓';
        setTimeout(() => { btn.innerText = orig; }, 2000);
      });
    }
  </script>
</body>
</html>`

  downloadFile(fullHtml, `${sanitizeFilename(title)}.html`, 'text/html')
}
