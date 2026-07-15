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
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    eventId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ticketId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: "registrations_ticket_id_unique",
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
