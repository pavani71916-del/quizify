
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

import connectDB from "./config/db.js";
import User from "./models/User.js";

const rl = readline.createInterface({ input, output });

function askHidden(question) {
  return new Promise((resolve) => {
    output.write(question);
    const stdin = process.stdin;
    let password = "";

    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (key) => {
      if (key === "\u0003") {
        output.write("\nCancelled.\n");
        stdin.setRawMode(false);
        stdin.pause();
        process.exit(1);
      }

      if (key === "\r" || key === "\n") {
        output.write("\n");
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        resolve(password);
      } else if (key === "\u007f" || key === "\b") {
        password = password.slice(0, -1);
      } else {
        password += key;
      }
    };

    stdin.on("data", onData);
  });
}

async function createAdmin() {
  try {
    await connectDB();

    const adminExists = await User.exists({ role: "admin" });

    if (adminExists) {
      console.log("An admin account already exists.");
      return;
    }

    const name = (await rl.question("Admin name: ")).trim();
    const email = (await rl.question("Admin email: ")).trim().toLowerCase();
    const password = await askHidden("Create password (minimum 8 characters): ");

    if (!name || !email || password.length < 8) {
      console.log("Invalid details. Name, email and an 8-character password are required.");
      return;
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("This email is already registered. Use a different email.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin account created successfully!");
    console.log("You can now log in through the Quizify login page.");
  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

createAdmin();
