
const DocumentVersion = require("../models/DocumentVersion");

const createDocumentVersion = async (documentId, content) => {
  // Find the latest version of this document
  const latestVersion = await DocumentVersion.findOne({
    document: documentId,
  }).sort({ versionNumber: -1 });

  // Generate the next version number
  const nextVersionNumber = latestVersion
    ? latestVersion.versionNumber + 1
    : 1;

  // Save a snapshot of the current document content
  const version = await DocumentVersion.create({
    document: documentId,
    versionNumber: nextVersionNumber,
    content: structuredClone(content),
  });

  return version;
};

module.exports = { createDocumentVersion };
