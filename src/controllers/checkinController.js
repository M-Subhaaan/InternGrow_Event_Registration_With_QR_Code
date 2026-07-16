const checkinService = require("../services/checkinService");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");

exports.checkIn = catchAsync(async (req, res, next) => {
  const qrData = req.body;

  const registration = await checkinService.checkInAttendee(qrData, next);

  if (!registration) {
    return;
  }

  res.status(200).json({
    status: "success",
    data: {
      ticketId: registration.ticketId,
      userId: registration.userId,
      eventId: registration.eventId,
      checkedIn: registration.checkedIn,
    },
  });
});
