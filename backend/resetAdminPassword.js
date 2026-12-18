
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully");

    const newPassword = process.env.ADMIN_RESET_PASSWORD;

if (!newPassword) {
    throw new Error("ADMIN_RESET_PASSWORD environment variable is required");
}

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const admin = await User.findOneAndUpdate(
      { email: "quizifyadmin@gmail.com" },
      { password: hashedPassword, role: "admin" },
      { new: true }
    );

    if (!admin) {
      console.log("Admin account not found");
      return;
    }

    console.log("Admin password reset successfully");

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetPassword();
