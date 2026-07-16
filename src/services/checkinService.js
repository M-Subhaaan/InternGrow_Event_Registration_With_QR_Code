const Registration = require("../models/registrationModel");
const Event = require("../models/eventModel");
const User = require("../models/userModel");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.checkInAttendee = async (qrData, next) => {
  const registration = await Registration.findOne({
    where: {
      ticketId: qrData.ticketId,
    },
  });

  if (!registration) {
    return next(AppError("Invalid ticket", 400));
  }

  const { userId, eventId, checkedIn } = registration;

  if (userId !== Number(qrData.userId)) {
    return next(AppError("This Ticket Does not Belong to That User", 400));
  }

  if (eventId !== Number(qrData.eventId)) {
    return next(AppError("This ticket is not for this Event", 400));
  }

  if (checkedIn) {
    return next(AppError("Attendee already checked in", 400));
  }

  registration.checkedIn = true;
  await registration.save();

  return registration;
};
