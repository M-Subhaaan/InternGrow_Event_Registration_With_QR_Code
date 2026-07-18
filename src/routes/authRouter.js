const express = require("express");

const authController = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const {
  registerValidation,
  loginValidation,
} = require("../validations/authValidation");

const validate = require("../middlewares/validateMiddleware");

const router = express.Router();

router.post("/register", registerValidation, validate, authController.register);
router.post("/login", loginValidation, validate, authController.login);

router.post(
  "/register/admin",
  registerValidation,
  validate,
  protect,
  roleMiddleware("admin"),
  authController.createAdmin,
);

router.post(
  "/users/:userId/promote",
  protect,
  roleMiddleware("admin"),
  authController.promoteUser,
);

router.post(
  "/users/:userId/demote",
  protect,
  roleMiddleware("admin"),
  authController.demoteAdmin,
);

router.post("/forgotPassword", authController.forgotPassword);
router.post("/reset/password/:token", authController.resetPassword);

module.exports = router;
