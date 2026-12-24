
const mongoose = require("mongoose");
const Document = require("../models/Document");
const { createDocumentAST } = require("../services/astService");
const { validateDocumentAST } = require("../services/astValidator");
const { createDocumentVersion } = require("../services/versionService");
const DocumentVersion = require("../models/DocumentVersion");

const {
  insertText,
  deleteText,
  updateText,
} = require("../services/astOperations");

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
    await createDocumentVersion(document._id, document.content);
    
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


// 5. Insert text into AST
const insertDocumentText = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId, paragraphIndex, textNodeIndex, offset, newText } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID or ownerId",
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

    document.content = insertText(
      document.content,
      paragraphIndex,
      textNodeIndex,
      offset,
      newText
    );

    document.markModified("content");
    await document.save();
    await createDocumentVersion(document._id, document.content);

    return res.status(200).json({
      success: true,
      message: "Text inserted successfully",
      data: document.content,
    });
  } catch (error) {
    if (error.message.startsWith("Invalid")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

// 6. Delete text from AST
const deleteDocumentText = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId, paragraphIndex, textNodeIndex, startOffset, endOffset } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID or ownerId",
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

    document.content = deleteText(
      document.content,
      paragraphIndex,
      textNodeIndex,
      startOffset,
      endOffset
    );

    document.markModified("content");
    await document.save();
    await createDocumentVersion(document._id, document.content);

    return res.status(200).json({
      success: true,
      message: "Text deleted successfully",
      data: document.content,
    });
  } catch (error) {
    if (error.message.startsWith("Invalid")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

// 7. Update text in AST
const updateDocumentText = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId, paragraphIndex, textNodeIndex, newText } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID or ownerId",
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

    document.content = updateText(
      document.content,
      paragraphIndex,
      textNodeIndex,
      newText
    );

    document.markModified("content");
    await document.save();
    await createDocumentVersion(document._id, document.content);

    return res.status(200).json({
      success: true,
      message: "Text updated successfully",
      data: document.content,
    });
  } catch (error) {
    if (error.message.startsWith("Invalid")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};


const getDocumentVersions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ownerId } = req.query;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(ownerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid document ID and ownerId are required",
      });
    }

    // Verify document ownership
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

    // Fetch all versions in ascending order
    const versions = await DocumentVersion.find({
      document: id,
    }).sort({ versionNumber: 1 });

    return res.status(200).json({
      success: true,
      count: versions.length,
      data: versions,
    });
  } catch (error) {
    next(error);
  }
};


const restoreDocumentVersion = async (req, res, next) => {
  try {
    const { id, versionNumber } = req.params;
    const { ownerId } = req.body;

    // Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(ownerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID or ownerId",
      });
    }

    // Validate version number
    const selectedVersionNumber = Number(versionNumber);

    if (
      !Number.isInteger(selectedVersionNumber) ||
      selectedVersionNumber < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid version number",
      });
    }

    // Find document and verify ownership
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

    // Find selected version
    const selectedVersion = await DocumentVersion.findOne({
      document: id,
      versionNumber: selectedVersionNumber,
    });

    if (!selectedVersion) {
      return res.status(404).json({
        success: false,
        message: "Document version not found",
      });
    }

    // Restore selected version content
    document.content = structuredClone(selectedVersion.content);

    document.markModified("content");
    await document.save();

    // Save restored content as a NEW version
    const newVersion = await createDocumentVersion(
      document._id,
      document.content
    );

    return res.status(200).json({
      success: true,
      message: "Document version restored successfully",
      restoredFromVersion: selectedVersionNumber,
      newVersionNumber: newVersion.versionNumber,
      data: document,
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
  insertDocumentText,
  deleteDocumentText,
  updateDocumentText,
  getDocumentVersions,
  restoreDocumentVersion, 
};
