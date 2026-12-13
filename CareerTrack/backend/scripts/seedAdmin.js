require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
(async () => {
  try {
    const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.");
    if (ADMIN_PASSWORD.length < 12) throw new Error("Use an admin password with at least 12 characters.");
    await mongoose.connect(MONGO_URI);
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const admin = await User.findOneAndUpdate(
      { email },
      { $set: { name: ADMIN_NAME || "CareerTrack Admin", email, passwordHash, role: "admin" } },
      { new: true, upsert: true, runValidators: true }
    );
    console.log(`Admin account ready: ${admin.email}`);
  } catch (err) {
    console.error("Admin seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
