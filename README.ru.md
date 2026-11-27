#### chat-demo-enhanced

Улучшенный форк репозитория [deepseek-ai/chat-demo](/goto?url=CAESYAHEIkXXeNMTtp6uSCim-F68Uy_srrc-cstKFXBkIOXwC3f5fxakSunmsXnqVvCPs5xhTqK8vwPfowHprSMhG3vEygT9F_NNfVuMIOdgwsh900kSVxU5U_WrtM50CwSjlA) с поддержкой экспорта отдельного чата в **Markdown (.md)** и автономный **HTML (.html)**. 

**Живая демо-версия:** [andrmkrff.github.io/chat-demo-enhanced](/goto?url=CAESZwHEIkXXKDLk5sN5UsVHmI8SY920YWPvog1nhwb7urx7WsmMoLOeHj0qOGpMvaiaX91bG7Xbxj_WlHNOy_Ro4VxkS9BwNbkoRuwIVI8MpEBWYHw9YyI3RUveByeMo-q78AjSlQnc23o) 

Статический веб-клиент на базе API DeepSeek, не требующий серверной части: браузер подключается напрямую к API, а история переписки и ключи хранятся локально. 

#### Что нового в этом форке

- **Экспорт чата (.md и .html):** выгрузка активной ветки диалога в один клик прямо из шапки чата.
- **Автономный HTML-просмотрщик:** выгруженные файлы .html содержат удобное форматирование списков и кода, поддержку темной/светлой темы, сворачиваемые блоки рассуждений (Thinking) и кнопки копирования кода.
- **Чистый заголовок:** обновленный тайтл вкладки браузера для локального использования.

#### Быстрый старт

Установите **Node.js 22.12+** и **pnpm**, затем выполните: 

bash

git clone https://github.com/andrmkrff/chat-demo-enhanced.git
cd chat-demo-enhanced
pnpm install
pnpm dev

Используйте код с осторожностью.

Скопировать код в буфер обмена.

Откройте http://localhost:8090 и укажите ваш API-ключ DeepSeek в разделе **Settings**. 

Для сборки статического сайта: 

bash

pnpm build

Используйте код с осторожностью.

Скопировать код в буфер обмена.

Результат будет собран в директорию dist/. 

#### Основные возможности

- Экспорт диалогов в .md и .html с сохранением веток и блоков Thinking.
- Управление историей чатов, редактирование промптов, перегенерация ответов.
- Потоковый вывод ответов, глубокое мышление, поиск, цитирование источников.
- Работа с вложениями, голосовой ввод и озвучка ответов.
- Поддержка Markdown, KaTeX и диаграмм Mermaid.
- Резервное копирование и восстановление через ZIP-архивы в **Settings → Data**.

#### Данные и хранение

Ключ API и настройки хранятся в localStorage браузера, а чаты и вложения — в IndexedDB. Данные изолированы по профилям и происхождению сайта. 

#### Разработка

КомандаОписание
**pnpm dev**
Запуск сервера разработки
**pnpm build**
Сборка в dist/
**pnpm type**
Проверка типов TypeScript
**pnpm lint**
Проверка линтером oxlint
**pnpm format**
Форматирование через oxfmt

#### Лицензия

MIT — унаследовано от [deepseek-ai/chat-demo](/goto?url=CAESYAHEIkXXeNMTtp6uSCim-F68Uy_srrc-cstKFXBkIOXwC3f5fxakSunmsXnqVvCPs5xhTqK8vwPfowHprSMhG3vEygT9F_NNfVuMIOdgwsh900kSVxU5U_WrtM50CwSjlA).
