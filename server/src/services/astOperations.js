
const { validateDocumentAST } = require("./astValidator");

// Create a safe copy so the original AST is not modified
const cloneAST = (ast) => structuredClone(ast);

// Get a text node from the AST
const getTextNode = (ast, paragraphIndex, textNodeIndex) => {
  if (!validateDocumentAST(ast)) {
    throw new Error("Invalid document AST");
  }

  const paragraph = ast.children[paragraphIndex];

  if (!paragraph || paragraph.type !== "paragraph") {
    throw new Error("Invalid paragraph index");
  }

  const textNode = paragraph.children[textNodeIndex];

  if (!textNode || textNode.type !== "text") {
    throw new Error("Invalid text node index");
  }

  return textNode;
};

// 1. Insert text
const insertText = (
  ast,
  paragraphIndex,
  textNodeIndex,
  offset,
  newText
) => {
  if (typeof newText !== "string") {
    throw new Error("Inserted text must be a string");
  }

  const updatedAST = cloneAST(ast);

  const textNode = getTextNode(
    updatedAST,
    paragraphIndex,
    textNodeIndex
  );

  if (!Number.isInteger(offset) || offset < 0 || offset > textNode.text.length) {
    throw new Error("Invalid insertion offset");
  }

  textNode.text =
    textNode.text.slice(0, offset) +
    newText +
    textNode.text.slice(offset);

  return updatedAST;
};

// 2. Delete text
const deleteText = (
  ast,
  paragraphIndex,
  textNodeIndex,
  startOffset,
  endOffset
) => {
  const updatedAST = cloneAST(ast);

  const textNode = getTextNode(
    updatedAST,
    paragraphIndex,
    textNodeIndex
  );

  if (
    !Number.isInteger(startOffset) ||
    !Number.isInteger(endOffset) ||
    startOffset < 0 ||
    endOffset < startOffset ||
    endOffset > textNode.text.length
  ) {
    throw new Error("Invalid deletion range");
  }

  textNode.text =
    textNode.text.slice(0, startOffset) +
    textNode.text.slice(endOffset);

  return updatedAST;
};

// 3. Update text
const updateText = (
  ast,
  paragraphIndex,
  textNodeIndex,
  newText
) => {
  if (typeof newText !== "string") {
    throw new Error("Updated text must be a string");
  }

  const updatedAST = cloneAST(ast);

  const textNode = getTextNode(
    updatedAST,
    paragraphIndex,
    textNodeIndex
  );

  textNode.text = newText;

  return updatedAST;
};

module.exports = {
  insertText,
  deleteText,
  updateText
};
