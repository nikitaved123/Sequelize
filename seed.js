const { Article, Category, ensureDb, sequelize } = require("./models");

const CATEGORIES = ["Спорт", "Город", "Наука", "Культура"];

const ARTICLES = [
  {
    category: "Спорт",
    title: "Сборная вырвала финал в овертайме",
    content:
      "Третья шайба пришла на 64-й минуте, когда скамейка уже смотрела в раздевалку. Зал на «Юбилейном» не садился до финальной сирены, а тренер сказал, что план на третий период сработал только потому, что четвёртое звено не сбилось с темпа.",
  },
  {
    category: "Спорт",
    title: "Лыжный марафон соберёт три тысячи участников",
    content:
      "Старт дадут у Петропавловской крепости в субботу, в 10:00. Дистанция — 15 и 30 километров, на набережной уже стоят пункты с чаем и запасными палками.",
  },
  {
    category: "Город",
    title: "На набережной открыли каток до конца марта",
    content:
      "Дорожки разметили от Биржевого моста до Стрелки. Прокат выдаёт коньки до девяти вечера, а по будням до обеда вход свободный для школьных групп.",
  },
  {
    category: "Наука",
    title: "Университетская лаборатория вывела на орбиту свой спутник",
    content:
      "Аппарат размером с обувную коробку передаёт снимки облачности раз в девяносто минут. Студенты третьего курса сами писали прошивку и теперь дежурят у приёмной станции в главном корпусе.",
  },
  {
    category: "Культура",
    title: "«Ревизор» переехал в вагон метро на две недели",
    content:
      "Спектакль идёт между «Невским проспектом» и «Площадью Восстания»: зрители заходят с билетом и выходят на конечной сцене. Гоголевские реплики не заглушает даже состав, который проходит мимо.",
  },
];

async function seedIfEmpty() {
  const categoryCount = await Category.count();
  const articleCount = await Article.count();
  if (categoryCount > 0 || articleCount > 0) {
    return { seeded: false };
  }

  await sequelize.transaction(async (transaction) => {
    const categories = await Category.bulkCreate(
      CATEGORIES.map((name) => ({ name })),
      { transaction },
    );
    const idByName = Object.fromEntries(
      categories.map((category) => [category.name, category.id]),
    );

    for (const article of ARTICLES) {
      await Article.create(
        {
          title: article.title,
          content: article.content,
          categoryId: idByName[article.category],
        },
        { transaction },
      );
    }
  });

  return { seeded: true };
}

async function main() {
  const result = await ensureDb();
  const categories = await Category.count();
  const articles = await Article.count();
  console.log(
    result.seeded
      ? `sync() создал таблицы. Добавлено категорий: ${categories}, статей: ${articles}.`
      : `Таблицы уже заполнены. Категорий: ${categories}, статей: ${articles}.`,
  );
}

module.exports = { seedIfEmpty, CATEGORIES, ARTICLES };

if (require.main === module) {
  main()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await sequelize.close();
    });
}
