
const validateNode = (node) => {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return false;
  }

  if (node.type === "document") {
    return (
      Array.isArray(node.children) &&
      node.children.every(validateNode)
    );
  }

  if (node.type === "paragraph") {
    return (
      Array.isArray(node.children) &&
      node.children.every(validateNode)
    );
  }

  if (node.type === "text") {
    return (
      typeof node.text === "string" &&
      Array.isArray(node.marks)
    );
  }

  return false;
};

const validateDocumentAST = (ast) => {
  if (!ast || ast.type !== "document") {
    return false;
  }

  return validateNode(ast);
};

module.exports = {
  validateDocumentAST
};
