const Interview = require("../models/Interview");
exports.list = async (req, res) => res.json({ success: true, interviews: await Interview.find({ user: req.user._id }).populate("application", "company role").sort({ scheduledAt: 1 }) });
exports.create = async (req, res) => {
  const { company, scheduledAt } = req.body;
  if (!company?.trim() || !scheduledAt || Number.isNaN(Date.parse(scheduledAt))) return res.status(400).json({ success: false, message: "Company and a valid interview date are required." });
  const item = await Interview.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, interview: item });
};
exports.remove = async (req, res) => {
  const item = await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ success: false, message: "Interview not found." });
  res.json({ success: true, message: "Interview deleted." });
};
