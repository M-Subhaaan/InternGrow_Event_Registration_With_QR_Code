const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

const AppError = require("./utils/appError");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors());
app.use(helmet());
app.use(cookieParser());

const eventService = require("./services/eventService");
eventService.updateCompletedEvents();
require("./jobs/eventStatusJob");

const authRouter = require("./routes/authRouter");
app.use("/api/auth", authRouter);

const eventRouter = require("./routes/eventRouter");
app.use("/api/events", eventRouter);

const registrationRouter = require("./routes/registrationRouter");
app.use("/api/events", registrationRouter);

const checkInRouter = require("./routes/checkinRouter");
app.use("/api/checkin", checkInRouter);

app.use((req, res, next) => {
  return next(
    AppError(`Unable to find ${req.originalUrl} on this Server`, 404),
  );
});

const globalErrorHandler = require("./controllers/errorController");
app.use(globalErrorHandler);

module.exports = app;
