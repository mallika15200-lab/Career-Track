const router = require("express").Router();
const c = require("../controllers/interviewController");
const { protect, requireRole } = require("../middleware/auth");
router.use(protect, requireRole("student"));
router.get("/", c.list);
router.post("/", c.create);
router.delete("/:id", c.remove);
module.exports = router;
