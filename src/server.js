require("dotenv").config();

const app = require("./app");

const { sequelize } = require("./models");

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL Connected");

    await sequelize.sync({ alter: true });
    //await sequelize.sync({ force: true });
    console.log("✅ Tables Synced");

    app.listen(PORT, () => {
      console.log(`🚀 Server Running on Port ${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
})();
