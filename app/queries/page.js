import { Suspense } from "react";
import { connection } from "next/server";
import { ArticleForm } from "@/components/article-form";
import { Masthead } from "@/components/masthead";
import {
  findAllArticles,
  findAllCategories,
  findArticleById,
  findArticlesByCategory,
} from "@/queries";

export const metadata = {
  title: "Запросы — Городской вестник",
};

export default function QueriesPage() {
  return (
    <>
      <Masthead />
      <Suspense
        fallback={
          <p className="mx-auto max-w-3xl px-4 py-10 text-sm text-muted-foreground">Выполняем запросы…</p>
        }
      >
        <QueryReport />
      </Suspense>
    </>
  );
}

async function loadQueries() {
  const articles = (await findAllArticles()).map((article) => article.get({ plain: true }));
  const article = await findArticleById(articles[0] ? articles[0].id : 1);
  const sport = (await findArticlesByCategory("Спорт")).map((item) => item.get({ plain: true }));
  const categories = (await findAllCategories()).map((category) => category.get({ plain: true }));
  return {
    articles,
    one: article ? article.get({ plain: true }) : null,
    sport,
    categories,
  };
}

async function QueryReport() {
  await connection();
  const data = await loadQueries().catch((error) => {
    console.error(error);
    return null;
  });

  if (!data) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-heading text-4xl">Запросы не выполнились</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          База недоступна. Обновите страницу или запустите npm run seed локально.
        </p>
      </main>
    );
  }

  const { articles, one, sport, categories } = data;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8">
      <header>
        <p className="text-[11px] font-medium tracking-[0.22em] text-primary uppercase">Sequelize</p>
        <h1 className="font-heading text-4xl tracking-tight">Пять запросов к ленте</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Category связан с Article как один ко многим через categoryId. Таблицы создаёт sync(),
          стартовые строки кладёт seed.js. Ниже те же методы, что запускает node queries.js.
        </p>
      </header>

      <Query n="1" title="Все статьи" method="Article.findAll()">
        <ul className="flex flex-col gap-1 text-sm">
          {articles.map((item) => (
            <li key={item.id}>
              {item.id}. {item.title}
            </li>
          ))}
        </ul>
      </Query>

      <Query n="2" title="Статья по id" method={`Article.findByPk(${one ? one.id : "—"})`}>
        {one ? (
          <p className="text-sm leading-relaxed">
            <span className="font-medium">{one.title}</span>
            {one.Category ? ` · ${one.Category.name}` : ""}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Запись не найдена.</p>
        )}
      </Query>

      <Query
        n="3"
        title="Статьи рубрики «Спорт»"
        method="Article.findAll({ where: { categoryId }, include: [Category] })"
      >
        <ul className="flex flex-col gap-1 text-sm">
          {sport.map((item) => (
            <li key={item.id}>
              {item.title}
              <span className="text-muted-foreground"> — {item.Category?.name}</span>
            </li>
          ))}
        </ul>
      </Query>

      <Query n="4" title="Создать статью" method="Article.create()">
        <ArticleForm categories={categories} submitLabel="Выполнить create()" />
      </Query>

      <Query n="5" title="Все категории" method="Category.findAll()">
        <ul className="flex flex-col gap-1 text-sm">
          {categories.map((category) => (
            <li key={category.id}>
              {category.id}. {category.name}
            </li>
          ))}
        </ul>
      </Query>
    </main>
  );
}

function Query({ n, title, method, children }) {
  return (
    <section className="border-t border-foreground/15 pt-5">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Запрос {n}</p>
      <h2 className="font-heading mt-1 text-3xl">{title}</h2>
      <p className="mt-2 mb-4 font-mono text-xs leading-relaxed text-muted-foreground">{method}</p>
      {children}
    </section>
  );
}
