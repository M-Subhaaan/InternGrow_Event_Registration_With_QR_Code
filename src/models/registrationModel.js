const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Registration = sequelize.define(
  "Registration",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    ticketId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    qrCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    checkedIn: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = Registration;
