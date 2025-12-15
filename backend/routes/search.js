const express = require("express");
const router = express.Router();
const { autoComplete, searchData } = require("../controllers/search");

router.post("/", searchData);
router.get("/auto-complete", autoComplete);

module.exports = router;
