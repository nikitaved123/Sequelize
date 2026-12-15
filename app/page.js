import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArticleForm } from "@/components/article-form";
import { Masthead } from "@/components/masthead";
import { excerpt, formatIssueDate, formatWhen } from "@/lib/format";
import { findAllArticles, findAllCategories, findArticlesByCategory } from "@/queries";

export default function Home({ searchParams }) {
  return (
    <>
      <Masthead />
      <Suspense fallback={<FeedFallback />}>
        <HomeFeed searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function FeedFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm text-muted-foreground">Собираем ленту из базы…</p>
    </div>
  );
}

async function loadFeed(requested) {
  const categories = (await findAllCategories()).map((category) => category.get({ plain: true }));
  const known = categories.find((category) => category.name === requested) ?? null;
  const rows = known
    ? await findArticlesByCategory(known.name)
    : await findAllArticles({ withCategory: true, order: "DESC" });
  const articles = rows.map((article) => article.get({ plain: true }));
  if (known) articles.reverse();
  return { categories, known, articles };
}

async function HomeFeed({ searchParams }) {
  await connection();
  const params = await searchParams;
  const requested = typeof params.category === "string" ? params.category.slice(0, 80) : "";
  const data = await loadFeed(requested).catch((error) => {
    console.error(error);
    return null;
  });

  if (!data) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Empty
          title="База сейчас недоступна"
          text="Обновите страницу. Если это повторится, проверьте, что sync() смог открыть SQLite или Postgres."
        />
      </main>
    );
  }

  const { categories, known, articles } = data;

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section>
        <div className="mb-6 flex flex-col gap-4 border-b border-foreground/15 pb-4">
          <p className="text-sm text-muted-foreground">{formatIssueDate()} · МСК</p>
          <nav className="flex gap-2 overflow-x-auto pb-1">
            <CategoryLink href="/" active={!known}>
              Все
            </CategoryLink>
            {categories.map((category) => (
              <CategoryLink
                key={category.id}
                href={`/?category=${encodeURIComponent(category.name)}`}
                active={known?.id === category.id}
              >
                {category.name}
              </CategoryLink>
            ))}
          </nav>
        </div>

        {requested && !known ? (
          <Empty
            title="Такой рубрики нет"
            text="Выберите раздел в полосе сверху — в базе только те, что заведены моделью Category."
          />
        ) : articles.length === 0 ? (
          <Empty
            title="В этой рубрике пока пусто"
            text="Поставьте короткий материал в номер — он появится здесь через Article.create()."
          />
        ) : (
          <div className="flex flex-col gap-8">
            <Lead article={articles[0]} />
            {articles.length > 1 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {articles.slice(1).map((article) => (
                  <Story key={article.id} article={article} />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>
      <aside className="h-fit border border-foreground/15 bg-card p-4 lg:sticky lg:top-6">
        <p className="text-[11px] font-medium tracking-[0.22em] text-primary uppercase">В номер</p>
        <h2 className="font-heading mt-1 mb-4 text-2xl">Новая заметка</h2>
        <ArticleForm categories={categories} />
      </aside>
    </main>
  );
}

function CategoryLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full border px-3 py-1 text-sm ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-foreground/15 hover:bg-muted"
      }`}
    >
      {children}
    </Link>
  );
}

function Lead({ article }) {
  return (
    <article>
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
        {article.Category?.name}
      </p>
      <h2 className="font-heading mt-2 text-4xl leading-tight tracking-tight sm:text-5xl">
        <Link href={`/article/${article.id}`} className="hover:text-primary">
          {article.title}
        </Link>
      </h2>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">{excerpt(article.content, 280)}</p>
      <p className="mt-3 text-sm text-muted-foreground">{formatWhen(article.createdAt)}</p>
    </article>
  );
}

function Story({ article }) {
  return (
    <article className="border-t border-foreground/15 pt-4">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
        {article.Category?.name}
      </p>
      <h3 className="font-heading mt-2 text-2xl leading-snug">
        <Link href={`/article/${article.id}`} className="hover:text-primary">
          {article.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{excerpt(article.content)}</p>
    </article>
  );
}

function Empty({ title, text }) {
  return (
    <div className="border border-dashed border-foreground/20 px-4 py-8">
      <h2 className="font-heading text-3xl">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}
