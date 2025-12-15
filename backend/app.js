require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const searchRoutes = require("./routes/search");

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use("/api/search", searchRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
