const sequelize = require("../config/db");

const User = require("./userModel");
const Event = require("./eventModel");
const Registration = require("./registrationModel");

/*
    Relationships
*/

User.hasMany(Event, {
  foreignKey: "createdBy",
});

Event.belongsTo(User, {
  foreignKey: "createdBy",
});

User.hasMany(Registration, {
  foreignKey: "userId",
});

Registration.belongsTo(User, {
  foreignKey: "userId",
});

Event.hasMany(Registration, {
  foreignKey: "eventId",
});

Registration.belongsTo(Event, {
  foreignKey: "eventId",
});

module.exports = {
  sequelize,
  User,
  Event,
  Registration,
};
