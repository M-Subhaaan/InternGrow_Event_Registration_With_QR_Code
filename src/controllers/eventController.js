const Event = require("../models/eventModel");
const User = require("../models/userModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.createEvent = catchAsync(async (req, res) => {
  const newEvent = await Event.create({
    title: req.body.title,
    description: req.body.description,
    venue: req.body.venue,
    date: req.body.date,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    capacity: req.body.capacity,
    image: req.file ? req.file.path : null,

    createdBy: req.user.id,
  });

  res.status(201).json({
    status: "success",
    data: {
      event: newEvent,
    },
  });
});

exports.getAllEvents = catchAsync(async (req, res, next) => {
  const events = await Event.findAll({
    include: [
      {
        model: User,
        attributes: ["id", "name", "email"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  if (!events) {
    return next(AppError("No events found", 404));
  }

  res.status(200).json({
    status: "success",
    count: events.length,
    data: events,
  });
});

exports.getEventById = catchAsync(async (req, res, next) => {
  const id = req.params.id;

  const event = await Event.findByPk(id, {
    include: [
      {
        model: User,
        attributes: ["id", "name", "email"],
      },
    ],
  });

  if (!event) {
    return next(AppError("Event not found with This ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      event,
    },
  });
});

exports.updateEvent = catchAsync(async (req, res, next) => {
  const id = req.params.id;

  const event = await Event.findByPk(id);

  if (!event) {
    return next(AppError("Event not found with This ID", 404));
  }

  const updatedEvent = await event.update(req.body);

  res.status(200).json({
    status: "success",
    data: {
      event: updatedEvent,
    },
  });
});

exports.deleteEvent = catchAsync(async (req, res, next) => {
  const id = req.params.id;

  const event = await Event.findByPk(id);

  if (!event) {
    return next(AppError("Event not found with This ID", 404));
  }

  await event.destroy();

  res.status(200).json({
    status: "success",
    message: "Event deleted successfully",
  });
});
