const router = require("express").Router();
const c = require("../controllers/applicationController");
const { protect, requireRole } = require("../middleware/auth");
router.use(protect, requireRole("student"));
router.get("/", c.list);
router.post("/", c.create);
router.patch("/:id", c.update);
router.delete("/:id", c.remove);
module.exports = router;
