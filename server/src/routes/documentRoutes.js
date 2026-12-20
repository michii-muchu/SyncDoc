
const express = require("express");

const router = express.Router();

const {
  createDocument,
  getAllDocuments,
  getDocumentById,
  deleteDocument,
  insertDocumentText,
  deleteDocumentText,
  updateDocumentText,
} = require("../controllers/documentController");

// Existing CRUD routes
router.post("/", createDocument);
router.get("/", getAllDocuments);
router.get("/:id", getDocumentById);
router.delete("/:id", deleteDocument);

// AST editing routes
router.post("/:id/insert", insertDocumentText);
router.post("/:id/delete", deleteDocumentText);
router.put("/:id/update", updateDocumentText);

module.exports = router;
