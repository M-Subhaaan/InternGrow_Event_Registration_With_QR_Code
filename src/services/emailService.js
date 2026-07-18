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

exports.sendPasswordResetEmail = async (userEmail, resetUrl) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,

    to: userEmail,

    subject: "Reset Your Password (VALID FOR 15 MIN)",

    html: `
            <h2>Password Reset</h2>

            <p>
                You requested to reset your password.
            </p>

            <p>
                Click the button below to reset your password.
            </p>

            <a
                href="${resetUrl}"
                style="
                    display: inline-block;
                    padding: 12px 20px;
                    background-color: #2563eb;
                    color: white;
                    text-decoration: none;
                    border-radius: 6px;
                "
            >
                Reset Password
            </a>

            <p>
                This link will expire in 15 minutes.
            </p>
        `,
  });
};
