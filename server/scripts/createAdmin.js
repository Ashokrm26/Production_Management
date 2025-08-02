import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const run = async () => {
  await connectDB(process.env.MONGO_URI);
  const email = "admin@pm.com";
  const exists = await User.findOne({ email });
  if (exists) {
    console.log("Admin already exists:", email);
  } else {
    await User.create({
      name: "Admin",
      email,
      password: "admin123",
      role: "admin",
    });
    console.log("Admin created:", email, "password: admin123");
  }
  await mongoose.disconnect();
  process.exit(0);
};

run();
