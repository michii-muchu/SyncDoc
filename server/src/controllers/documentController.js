
const mongoose = require("mongoose");
const Document = require("../models/Document");
const { createDocumentAST } = require("../services/astService");
const { validateDocumentAST } = require("../services/astValidator");

// 1. Create a new document

const createDocument = async (req, res, next) => {
  try {
    const { title, ownerId, content } = req.body;

    if (!title || !ownerId) {
      return res.status(400).json({
        success: false,
        message: "Title and ownerId are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ownerId",
      });
    }

    // Convert plain text into AST
    const rawContent = content || "";

    const documentContent =
      typeof rawContent === "string"
        ? createDocumentAST(rawContent)
        : rawContent;

    // Validate AST structure
    if (!validateDocumentAST(documentContent)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document AST structure",
      });
    }

    const document = await Document.create({
      title: title.trim(),
      owner: ownerId,
      content: documentContent,
    });

    return res.status(201).json({
      success: true,
      message: "Document created successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get all documents of an owner
const getAllDocuments = async (req, res, next) => {
  try {
    const { ownerId } = req.query;

    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid ownerId is required",
      });
    }

    const documents = await Document.find({
      owner: ownerId,
      isArchived: false,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Get a single document by ID
const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid ownerId is required",
      });
    }

    const document = await Document.findOne({
      _id: id,
      owner: ownerId,
      isArchived: false,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Delete a document
const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid ownerId is required",
      });
    }

    const document = await Document.findOneAndDelete({
      _id: id,
      owner: ownerId,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDocument,
  getAllDocuments,
  getDocumentById,
  deleteDocument,
};
