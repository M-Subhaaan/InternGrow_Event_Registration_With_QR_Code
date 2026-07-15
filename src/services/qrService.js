const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");
const catchAsync = require("../utils/catchAsync");

exports.generateQRCode = async (registration) => {
  try {
    const uploadPath = path.join(__dirname, "../uploads/qr");

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    const ticketId = registration.ticketId;
    const fileName = `${ticketId}.png`;

    const filePath = path.join(uploadPath, fileName);

    const qrData = JSON.stringify({
      ticketId: registration.ticketId,
      userId: registration.userId,
      eventId: registration.eventId,
    });

    await QRCode.toFile(filePath, qrData);

    return `src/uploads/qr/${fileName}`;
  } catch (error) {
    throw error;
  }
};
