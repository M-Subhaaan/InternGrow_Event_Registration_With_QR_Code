const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendRegistrationEmail = async (userEmail, event, ticketId, qrPath) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,

    to: userEmail,

    subject: "Event Registration Confirmation",

    html: `
            <h2>Registration Successful</h2>

            <p>Your registration is confirmed.</p>

            <p><b>Event:</b> ${event.title}</p>

            <p><b>Venue:</b> ${event.venue}</p>

            <p><b>Date:</b> ${event.date}</p>

            <p><b>Ticket:</b> ${ticketId}</p>
        `,

    attachments: [
      {
        filename: "ticket.png",
        path: qrPath,
      },
    ],
  });
};
