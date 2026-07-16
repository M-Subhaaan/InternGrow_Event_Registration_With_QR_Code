// src/services/eventService.js
const { Op } = require("sequelize");
const Event = require("../models/eventModel");

exports.updateCompletedEvents = async () => {
  const now = new Date();

  const events = await Event.findAll({
    where: { status: "upcoming" },
  });

  const idsToComplete = events
    .filter((event) => new Date(`${event.date}T${event.endTime}`) <= now)
    .map((event) => event.id);

  if (idsToComplete.length === 0) return;

  await Event.update(
    { status: "completed" },
    { where: { id: { [Op.in]: idsToComplete } } },
  );

  console.log(`Marked ${idsToComplete.length} event(s) as completed.`);
};
