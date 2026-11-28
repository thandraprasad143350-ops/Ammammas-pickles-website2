require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Product = require("./models/Product");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Ammamma's Pickles API is running." });
});
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

const sampleProducts = [
  {
    name: "Mango Pickle",
    description: "A classic tangy and spicy mango pickle inspired by traditional recipes.",
    price: 180, weight: "500g",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Lemon Pickle",
    description: "A zesty, flavourful lemon pickle to brighten up your meals.",
    price: 150, weight: "500g",
    image: "https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Chilli Pickle",
    description: "A bold chilli pickle for those who enjoy a little extra heat.",
    price: 160, weight: "500g",
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Garlic Pickle",
    description: "A rich and savoury garlic pickle with a traditional touch.",
    price: 190, weight: "500g",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80"
  }
];

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Create backend/.env using .env.example.");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");
    if (await Product.countDocuments() === 0) {
      await Product.insertMany(sampleProducts);
      console.log("Sample products inserted.");
    }
    app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
