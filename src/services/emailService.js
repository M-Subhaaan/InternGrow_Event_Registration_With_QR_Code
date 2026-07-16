const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendRegistrationEmail = async (userEmail, event, ticketId, qrPath) => {
  const emailTemplatePath = path.join(
    __dirname,
    "../templates/confirmationEmail.html",
  );

  let html = fs.readFileSync(emailTemplatePath, "utf-8");

  html = html
    .replace("${event.title}", event.title)
    .replace("${event.venue}", event.venue)
    .replace("${event.date}", event.date)
    .replace("${ticketId}", ticketId);

  await transporter.sendMail({
    from: process.env.EMAIL_USER,

    to: userEmail,

    subject: "Event Registration Confirmation",

    html,

    attachments: [
      {
        filename: "ticket.png",
        path: qrPath,
      },
    ],
  });
};
