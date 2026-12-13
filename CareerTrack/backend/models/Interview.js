const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
  company: { type: String, required: true, trim: true },
  role: { type: String, default: "" },
  scheduledAt: { type: Date, required: true },
  mode: { type: String, enum: ["Online", "In-person", "Phone"], default: "Online" },
  meetingLink: { type: String, default: "" },
  notes: { type: String, maxlength: 3000, default: "" }
}, { timestamps: true });
module.exports = mongoose.model("Interview", schema);
