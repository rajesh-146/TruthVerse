import express from "express";
import auth from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", auth, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;