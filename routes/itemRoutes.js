const express = require("express");
const {
  createLostItem,
  createFoundItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  getMeta,
} = require("../controllers/itemController");
const { auth, adminAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/meta", getMeta);
router.post("/lost", createLostItem);
router.post("/found", createFoundItem);
router.get("/", getItems);
router.get("/:id", getItemById);

// Admin-only routes
router.put("/:id", auth, adminAuth, updateItem);
router.delete("/:id", auth, adminAuth, deleteItem);

module.exports = router;
