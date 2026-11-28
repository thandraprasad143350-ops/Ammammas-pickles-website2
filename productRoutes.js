const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ inStock: true }).sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch products." });
  }
});

module.exports = router;
