const { sendEmail } = require("../utils/mailSender");
const {usersData} = require('../models/users')
const { ordersData } = require("../models/order");
const { reviews } = require("../models/review");
const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const review = async (req, res) => {
  let token = req.session.token;
  if (!token) {
    return res.status(401).json({ message: "you're not authenticated, login first!" });
  }

  let plainToken;
  try {
    plainToken = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: "invalid token!" });
  }

  let foundUser = await usersData.findOne({ email: plainToken.email });
  if (!foundUser) {
    return res.status(400).json({ message: "sorry, try register first!" });
  }

  let id = req.params.id;
  let { stars, description } = req.body;

  if (!id || !stars) {
    return res.status(400).json({ message: "orderId and evaluation stars are required!" });
  }

  let foundOrder = await ordersData.findOne({ _id: id });
  if (!foundOrder) {
    return res.status(400).json({ message: `sorry, product with id: ${id} isn't found` });
  }

  let foundReview = await reviews.findOne({ orderId: id, ownerusername: foundUser.username });
  if (foundReview) {
    return res.status(400).json({ message: "you already submitted your review on this order" });
  }

  if (stars < 1 || stars > 5) {
    return res.status(400).json({ message: "stars num must be between 1 and 5" });
  }

  await reviews.create({ ownerusername: foundUser.username, orderId: id, stars, description });

  
  if (stars === 1 || stars === 2) {
    await sendEmail(
      plainToken.email,
      "bad review",
      "we're sorry for this review, we'll exert more efforts on enhancing this product"
    );
  } else if (stars === 3) {
    await sendEmail(
      plainToken.email,
      "good review",
      "thanks for your review and we will try to make it better later"
    );
  } else {
    await sendEmail(
      plainToken.email,
      "excellent review",
      "we're so happy to hear that the order admire you, we hope to keep this level of quality"
    );
  }

  return res.json({ message: "review submitted successfully" });
};

module.exports = { review };