# Портфоліо — статичний сайт

## Структура

```
portfolio-site/
├── index.html          Розмітка сторінки
├── css/
│   └── styles.css      Стилі, токени кольорів і типографіки
├── js/
│   └── main.js         Рендер проєктів, фільтри, кейс, тема
├── data/
│   └── projects.json   Ім’я, роль, контакти та список проєктів
└── assets/
    └── projects/       Обкладинки та зображення кейсів
```

## Запуск локально

`data/projects.json` завантажується через `fetch`, тому відкривати `index.html` подвійним кліком не можна. Запусти локальний сервер із папки проєкту:

```bash
python3 -m http.server 8000
```

Потім відкрий http://localhost:8000.

## Додати проєкт

1. Експортуй обкладинку з Figma (див. нижче) і поклади файл у `assets/projects/`.
2. Додай запис у масив `projects` у `data/projects.json`:

```json
{
  "id": "unique-slug",
  "title": "Назва проєкту",
  "year": "2026",
  "role": "Lead UX/UI",
  "tags": ["Product", "Web"],
  "cover": "assets/projects/unique-slug-cover.webp",
  "description": "Проблема, рішення, результат.",
  "link": "https://www.behance.net/...",
  "featured": false
}
```

Поле `id` має бути унікальним і без пробілів. Теги зі свого списку автоматично стають фільтрами.

## Публікація

Підійдуть будь-які статичні хостинги:

- **Netlify.** Перетягни папку на app.netlify.com/drop.
- **Vercel.** Імпортуй папку або репозиторій.
- **GitHub Pages.** Завантаж у репозиторій і увімкни Pages у налаштуваннях.
