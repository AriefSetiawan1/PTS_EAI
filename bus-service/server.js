require("dotenv").config();
const express = require("express");
const app = express();

app.use(express.json());

const routes = require("./src/routes");

// IMPORTANT → prefix routes
app.use("/", routes);

app.listen(process.env.PORT, () => {
     console.log(`Bus Service running on port ${process.env.PORT}`);
});
