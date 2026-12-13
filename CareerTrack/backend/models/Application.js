const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  location: { type: String, default: "" },
  jobType: { type: String, enum: ["Internship", "Full-time", "Part-time", "Contract"], default: "Full-time" },
  status: { type: String, enum: ["Applied", "Assessment", "Interview", "Shortlisted", "Offered", "Rejected"], default: "Applied" },
  appliedAt: { type: Date, default: Date.now },
  notes: { type: String, maxlength: 3000, default: "" },
  resumeUrl: { type: String, default: "" }
}, { timestamps: true });
module.exports = mongoose.model("Application", schema);
