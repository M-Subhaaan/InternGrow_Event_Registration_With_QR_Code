const cron = require("node-cron");
const eventService = require("../services/eventService");

cron.schedule("*/5 * * * *", () => {
  eventService
    .updateCompletedEvents()
    .catch((err) => console.error("Failed to update event statuses:", err));
});
