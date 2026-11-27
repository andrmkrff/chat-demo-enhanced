import type { Session } from './types.js'

const DEMO_SEEDED_KEY = 'deepseek_demo_chat_seeded_v1'

export function shouldSeedDemoSession(existingCount: number): boolean {
  if (existingCount > 0) {
    return false
  }
  try {
    return localStorage.getItem(DEMO_SEEDED_KEY) !== '1'
  } catch {
    return false
  }
}

export function markDemoSessionSeeded(): void {
  try {
    localStorage.setItem(DEMO_SEEDED_KEY, '1')
  } catch {
    // ignore storage errors
  }
}

export function createDemoSession(): Session {
  const now = Date.now()
  const userMsgId = 'demo-msg-user-1'
  const botMsgId = 'demo-msg-assistant-1'

  return {
    id: 'demo-welcome-session',
    title: 'Welcome & Export Demo',
    createdAt: now - 1000,
    updatedAt: now,
    rootMessageId: userMsgId,
    messages: [
      {
        id: userMsgId,
        role: 'user',
        content:
          'How do I export a chat to Markdown or HTML, and how can I load my own DeepSeek history?',
        files: [],
        createdAt: now - 1000,
        parentId: null,
        selectedChildId: botMsgId,
      },
      {
        id: botMsgId,
        role: 'assistant',
        createdAt: now,
        parentId: userMsgId,
        model: 'deepseek-flash',
        thinking: true,
        search: false,
        prefix: true,
        status: 'done',
        blocks: [
          {
            type: 'thinking',
            thinking:
              'The user is exploring the enhanced DeepSeek Chat Demo.\n' +
              '1. Explain the new "Экспорт .md" and "Экспорт .html" buttons in the top-right header.\n' +
              '2. Show a sample code block so they can test syntax formatting and the copy button in the exported HTML.\n' +
              '3. Explain how to import their real DeepSeek ZIP archive or configure an API key.',
          },
          {
            type: 'text',
            text:
              'Welcome to **chat-demo-enhanced**! This sample conversation is preloaded so you can immediately test the single-chat export features.\n\n' +
              '### 1. Export This Chat\n' +
              'Look at the top-right corner of the header and click:\n' +
              '- **Экспорт .md** — downloads the active conversation branch as a clean Markdown file.\n' +
              '- **Экспорт .html** — downloads a standalone HTML page with automatic dark/light themes, collapsible **Thinking** blocks, and one-click code copy buttons.\n\n' +
              '### 2. Sample Code Block\n' +
              'Export this chat to `.html` and open the downloaded file to test the **Копировать** button on this snippet:\n\n' +
              '```bash\n' +
              'git clone https://github.com\n' +
              'cd chat-demo-enhanced && pnpm install && pnpm dev\n' +
              '```\n\n' +
              '### 3. Using Your Own Data\n' +
              '- **Import DeepSeek History:** Open **Settings (⚙️) → Data → Import** and select your official DeepSeek export `.zip` archive.\n' +
              '- **Live Chat:** Enter your DeepSeek API key in **Settings** to start new conversations directly from your browser.',
          },
        ],
      },
    ],
  }
}
