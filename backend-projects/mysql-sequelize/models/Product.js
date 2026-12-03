const { DataTypes } = require('sequelize');

function defineProductModel(sequelize) {
  return sequelize.define(
    'Product',
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      category: {
        type: DataTypes.STRING(50),
        defaultValue: 'General',
      },
    },
    {
      tableName: 'products',
      timestamps: true,
    }
  );
}

module.exports = { defineProductModel };
