import { createArticle } from "@/queries";

export async function POST(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "Запрос отклонён" }, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(length) && length > 20_000) {
    return Response.json({ error: "Слишком большой запрос" }, { status: 413 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Нужен JSON" }, { status: 400 });
  }

  try {
    const article = await createArticle({
      title: body?.title,
      content: body?.content,
      categoryId: body?.categoryId,
    });
    const plain = article.get({ plain: true });
    return Response.json({
      id: plain.id,
      title: plain.title,
      categoryId: plain.categoryId,
    });
  } catch (error) {
    const status = error.status || 500;
    if (status === 500) console.error(error);
    return Response.json(
      { error: status === 500 ? "Не удалось сохранить материал" : error.message },
      { status },
    );
  }
}
