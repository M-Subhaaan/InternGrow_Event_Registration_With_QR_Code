const Registration = require("../models/registrationModel");
const Event = require("../models/eventModel");
const User = require("../models/userModel");

const qrService = require("../services/qrService");
const emailService = require("../services/emailService");

const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.registerForEvent = catchAsync(async (req, res, next) => {
  const eventId = req.params.eventId;
  const userId = req.user.id;

  const event = await Event.findByPk(eventId);

  if (!event) {
    return next(AppError("Event not found with this ID", 404));
  }

  if (event.status === "cancelled") {
    return next(AppError("This event has been cancelled", 400));
  }

  if (event.status === "completed") {
    return next(AppError("This event has already been completed", 400));
  }

  if (event.registeredCount >= event.capacity) {
    return next(AppError("Event capacity has been reached", 400));
  }

  const existingRegistration = await Registration.findOne({
    where: { userId, eventId },
  });

  if (existingRegistration) {
    return next(AppError("You have already registered for this event", 400));
  }

  const registration = await Registration.create({
    userId,
    eventId,
  });

  registration.ticketId = `EVT-${String(registration.id).padStart(6, "0")}`;

  await registration.save();

  const qrPath = await qrService.generateQRCode(registration);
  console.log(qrPath);

  registration.qrCode = qrPath;

  await registration.save();

  event.registeredCount += 1;

  await event.save();

  const user = await User.findByPk(userId);

  await emailService.sendRegistrationEmail(
    user.email,
    event,
    registration.ticketId,
    registration.qrCode,
  );

  await res.status(201).json({
    status: "success",
    data: {
      registration,
    },
  });
});
