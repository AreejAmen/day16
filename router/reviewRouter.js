const express = require("express")
const router = express.Router()
const  {review  }= require("../controllers/reviewordercontroller");

router.post("/review/:id", review);

module.exports = router