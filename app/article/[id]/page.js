import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { Masthead } from "@/components/masthead";
import { formatWhen } from "@/lib/format";
import { findArticleById } from "@/queries";

export default function ArticlePage({ params }) {
  return (
    <>
      <Masthead />
      <Suspense
        fallback={
          <p className="mx-auto max-w-2xl px-4 py-10 text-sm text-muted-foreground">Открываем материал…</p>
        }
      >
        <ArticleBody params={params} />
      </Suspense>
    </>
  );
}

async function ArticleBody({ params }) {
  await connection();
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();

  let article;
  try {
    article = await findArticleById(id);
  } catch (error) {
    console.error(error);
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-heading text-4xl">Материал не открылся</h1>
        <p className="mt-3 text-sm text-muted-foreground">База недоступна. Вернитесь в ленту и обновите страницу.</p>
      </main>
    );
  }

  if (!article) notFound();
  const plain = article.get({ plain: true });

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <Link href="/" className="text-sm underline-offset-4 hover:underline">
        Вся лента
      </Link>
      <p className="mt-6 text-xs font-medium tracking-[0.18em] text-primary uppercase">
        {plain.Category?.name}
      </p>
      <h1 className="font-heading mt-2 text-4xl leading-tight tracking-tight sm:text-5xl">{plain.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{formatWhen(plain.createdAt)}</p>
      <div className="mt-8 text-lg leading-relaxed whitespace-pre-wrap">{plain.content}</div>
    </main>
  );
}
