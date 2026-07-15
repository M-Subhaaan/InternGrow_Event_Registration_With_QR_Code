const { body } = require("express-validator");

exports.createEventValidation = [
  body("title").notEmpty().withMessage("Title is required"),

  body("description").notEmpty().withMessage("Description is required"),

  body("venue").notEmpty().withMessage("Venue is required"),

  body("date").notEmpty().withMessage("Event date is required"),

  body("startTime").notEmpty().withMessage("Start time is required"),

  body("endTime").notEmpty().withMessage("End time is required"),

  body("capacity")
    .isInt({ min: 1 })
    .withMessage("Capacity must be greater than 0"),
];
