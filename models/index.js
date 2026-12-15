const fs = require("fs");
const path = require("path");
const { Sequelize } = require("sequelize");

const GLOBAL_KEY = "__vestnikSequelize";

function databaseUrl() {
  return (process.env.DATABASE_URL || "").trim();
}

function assertDatabaseConfigured() {
  const published = (process.env.CURSOR_APP_ID || "").trim() !== "";
  const building =
    process.env.npm_lifecycle_event === "build" ||
    process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building && !databaseUrl()) {
    throw new Error(
      "DATABASE_URL is not set: declare the database in cursor-app.json and publish again",
    );
  }
}

function createSequelize() {
  assertDatabaseConfigured();
  const url = databaseUrl();
  if (url) {
    return new Sequelize(url, {
      dialect: "postgres",
      logging: false,
      pool: { max: 5 },
    });
  }

  const storage = path.join(process.cwd(), "data", "news.sqlite");
  fs.mkdirSync(path.dirname(storage), { recursive: true });
  return new Sequelize({
    dialect: "sqlite",
    storage,
    logging: false,
  });
}

function getDb() {
  if (!global[GLOBAL_KEY]) {
    const sequelize = createSequelize();
    const Category = require("./Category")(sequelize);
    const Article = require("./Article")(sequelize);

    Category.hasMany(Article, { foreignKey: "categoryId" });
    Article.belongsTo(Category, { foreignKey: "categoryId" });

    global[GLOBAL_KEY] = { sequelize, Category, Article, ready: null };
  }
  return global[GLOBAL_KEY];
}

async function ensureDb() {
  const db = getDb();
  if (!db.ready) {
    db.ready = (async () => {
      if (db.sequelize.getDialect() === "sqlite") {
        await db.sequelize.query("PRAGMA foreign_keys = ON");
      }
      await db.sequelize.sync();
      const { seedIfEmpty } = require("../seed");
      return seedIfEmpty();
    })().catch((error) => {
      db.ready = null;
      throw error;
    });
  }
  return db.ready;
}

module.exports = {
  get sequelize() {
    return getDb().sequelize;
  },
  get Category() {
    return getDb().Category;
  },
  get Article() {
    return getDb().Article;
  },
  ensureDb,
};
