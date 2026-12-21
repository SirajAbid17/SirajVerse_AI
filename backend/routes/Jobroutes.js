const express = require("express");
const jobController = require("../controler/Jobcontroler");

const router = express.Router();

router.use("/", jobController);

module.exports = router;