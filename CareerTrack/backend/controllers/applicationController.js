const Application = require("../models/Application");
exports.list = async (req, res) => {
  const items = await Application.find({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json({ success: true, applications: items });
};
exports.create = async (req, res) => {
  const { company, role, location, jobType, status, appliedAt, notes } = req.body;
  if (!company?.trim() || !role?.trim()) return res.status(400).json({ success: false, message: "Company and role are required." });
  const item = await Application.create({ user: req.user._id, company, role, location, jobType, status, appliedAt, notes });
  res.status(201).json({ success: true, application: item });
};
exports.update = async (req, res) => {
  const item = await Application.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Application not found." });
  res.json({ success: true, application: item });
};
exports.remove = async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ success: false, message: "Application not found." });
  res.json({ success: true, message: "Application deleted." });
};
