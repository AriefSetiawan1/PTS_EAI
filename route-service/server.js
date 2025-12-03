const express = require("express");
const app = express();
require("dotenv").config();

app.use(express.json());

// routes
const route = require("./src/routes");
app.use("/", route);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`Route Service running on port ${PORT}`));
