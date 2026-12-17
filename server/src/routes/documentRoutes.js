
const express = require("express");

const router = express.Router();

const {
  createDocument,
  getAllDocuments,
  getDocumentById,
  deleteDocument,
} = require("../controllers/documentController");

// Create document
router.post("/", createDocument);

// Get all documents
router.get("/", getAllDocuments);

// Get one document
router.get("/:id", getDocumentById);

// Delete document
router.delete("/:id", deleteDocument);

module.exports = router;
