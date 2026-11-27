#### chat-demo-enhanced

English | [Русский](./README.ru.md) 

An enhanced fork of [deepseek-ai/chat-demo](https://andrmkrff.github.io/chat-demo-enhanced/) adding one-click single-chat export to **Markdown (.md)** and standalone **HTML (.html)**. 

**Live Demo:** [andrmkrff.github.io/chat-demo-enhanced](https://andrmkrff.github.io/chat-demo-enhanced/) 

A static web chat client utilizing the DeepSeek API directly from the browser with local storage for keys and history. 

#### What's New & Core Features

- **Single-Chat Export:** Export active branches to .md or standalone .html (with dark/light themes, collapsible Thinking blocks, and code copy buttons) directly from the header.
- **Full Functionality:** Multi-conversation management, streaming replies, deep thinking, web search, source citations, file attachments, voice input, KaTeX math, and Mermaid diagrams.
- **Backup & Storage:** Settings and keys reside in localStorage; chat history is kept in IndexedDB. Full workspace backup/restore via ZIP is available in **Settings → Data**.

#### Getting Started

bash

git clone https://github.com/andrmkrff/chat-demo-enhanced.git
cd chat-demo-enhanced
pnpm install
pnpm dev

Используйте код с осторожностью.

Скопировать код в буфер обмена.

Open http://localhost:8090 and configure your DeepSeek API key in **Settings**. Run pnpm build to compile the static site into dist/. 

#### Development Commands

CommandDescription
**pnpm dev**
Start development server
**pnpm build**
Build production bundle into dist/
**pnpm type**
Run TypeScript type checks
**pnpm lint**
Lint code with oxlint
**pnpm format**
Format code with oxfmt

#### License

MIT — inherited from [deepseek-ai/chat-demo](https://andrmkrff.github.io/chat-demo-enhanced/).
