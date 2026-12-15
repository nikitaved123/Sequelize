const { Article, Category, ensureDb, sequelize } = require("./models");

class QueryError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function articleInput({ title, content, categoryId }) {
  if (typeof title !== "string" || title.trim().length < 1 || title.trim().length > 200) {
    throw new QueryError("Заголовок должен быть от 1 до 200 символов");
  }
  if (typeof content !== "string" || content.trim().length < 1 || content.length > 5000) {
    throw new QueryError("Текст должен быть от 1 до 5000 символов");
  }
  const id = Number(categoryId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new QueryError("Выберите рубрику");
  }
  return {
    title: title.trim(),
    content: content.trim(),
    categoryId: id,
  };
}

async function findAllArticles({ withCategory = false, order = "ASC" } = {}) {
  await ensureDb();
  return Article.findAll({
    include: withCategory ? [{ model: Category }] : [],
    order: [["id", order === "DESC" ? "DESC" : "ASC"]],
  });
}

async function findArticleById(id) {
  await ensureDb();
  return Article.findByPk(id, {
    include: [{ model: Category }],
  });
}

async function findArticlesByCategory(name) {
  await ensureDb();
  const category = await Category.findOne({ where: { name } });
  if (!category) return [];
  return Article.findAll({
    where: { categoryId: category.id },
    include: [{ model: Category }],
    order: [["id", "ASC"]],
  });
}

async function createArticle(input) {
  await ensureDb();
  const data = articleInput(input);
  const category = await Category.findByPk(data.categoryId);
  if (!category) {
    throw new QueryError("Такой рубрики нет");
  }
  return Article.create(data);
}

async function findAllCategories() {
  await ensureDb();
  return Category.findAll({ order: [["id", "ASC"]] });
}

async function runQueries() {
  const articles = await findAllArticles();
  console.log("1. Article.findAll() — все статьи");
  console.log(articles.map((article) => article.toJSON()));

  const article = await findArticleById(articles[0] ? articles[0].id : 1);
  console.log("2. Article.findByPk() — статья по id");
  console.log(article ? article.toJSON() : null);

  const sport = await findArticlesByCategory("Спорт");
  console.log("3. findAll({ where, include }) — статьи рубрики «Спорт»");
  console.log(sport.map((item) => item.toJSON()));

  const categories = await findAllCategories();
  const sportCategory = categories.find((category) => category.name === "Спорт");
  const created = await createArticle({
    title: "Ночная тренировка перед финалом",
    content:
      "Команда закрыла арену на час и повторила комбинации, которые не зашли в третьем периоде. Утром на лёд выйдут только вратари.",
    categoryId: sportCategory.id,
  });
  console.log("4. Article.create() — новая статья");
  console.log(created.toJSON());

  console.log("5. Category.findAll() — все категории");
  console.log((await findAllCategories()).map((category) => category.toJSON()));
}

if (require.main === module) {
  runQueries()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await sequelize.close();
    });
}

module.exports = {
  QueryError,
  findAllArticles,
  findArticleById,
  findArticlesByCategory,
  createArticle,
  findAllCategories,
  runQueries,
};
