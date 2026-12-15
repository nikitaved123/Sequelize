# Городской вестник

Новостной портал на Next.js и Sequelize. Две модели и одна связь один-ко-многим:

| Модель | Поля |
| --- | --- |
| Category | `name` (string, not null, unique) |
| Article | `title` (string, not null), `content` (text), `categoryId` (внешний ключ) |

`Category.hasMany(Article)` и `Article.belongsTo(Category)` объявлены в `models/index.js`. Таблицы создаёт `sequelize.sync()`.

Локально база — файл SQLite `data/news.sqlite`. Если задан `DATABASE_URL`, те же модели работают с Postgres.

## Запуск

```bash
npm install
npm run seed
npm run dev
```

Сайт откроется на [http://127.0.0.1:3457](http://127.0.0.1:3457).

- `/` — лента, фильтр по рубрике и форма новой заметки
- `/article/[id]` — один материал
- `/queries` — пять запросов контрольной: `findAll`, `findByPk`, фильтр с `include`, `create`, все категории

## Скрипты

`npm run seed` вызывает `sync()` и, если таблицы пустые, кладёт 4 категории через `bulkCreate` и 5 статей через `create`.

`npm run queries` выполняет запросы и печатает результат. Четвёртый запрос каждый раз добавляет статью «Ночная тренировка перед финалом» в рубрику «Спорт».
