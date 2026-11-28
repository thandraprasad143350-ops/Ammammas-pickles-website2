const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { customerName, phone, address, items } = req.body;
    if (!customerName || customerName.trim().length < 2 ||
        !phone || !address || address.trim().length < 8 ||
        !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Please provide valid customer details and at least one item." });
    }

    let total = 0;
    const orderItems = [];
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId) ||
          !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
        return res.status(400).json({ message: "Invalid product or quantity." });
      }
      const product = await Product.findById(item.productId);
      if (!product || !product.inStock) {
        return res.status(400).json({ message: "One of the selected products is unavailable." });
      }
      const quantity = Number(item.quantity);
      total += product.price * quantity;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity
      });
    }

    const order = await Order.create({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: orderItems,
      total
    });
    res.status(201).json({ message: "Order received.", orderId: order._id, total });
  } catch (error) {
    res.status(500).json({ message: "Unable to place order." });
  }
});

// Demo endpoint for viewing orders. Protect this with authentication before any real deployment.
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch orders." });
  }
});

module.exports = router;
