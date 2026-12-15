const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define("Article", {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });
