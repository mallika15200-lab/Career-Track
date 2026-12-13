const User = require("../models/User");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
exports.overview = async (_req, res) => {
  const [students, applications, interviews, statusBreakdown] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Application.countDocuments(),
    Interview.countDocuments(),
    Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);
  res.json({ success: true, stats: { students, applications, interviews, statusBreakdown } });
};
exports.students = async (_req, res) => {
  const students = await User.find({ role: "student" }).select("name email createdAt").sort({ createdAt: -1 }).limit(500);
  res.json({ success: true, students });
};
exports.applications = async (_req, res) => {
  const applications = await Application.find().populate("user", "name email").sort({ createdAt: -1 }).limit(1000);
  res.json({ success: true, applications });
};
