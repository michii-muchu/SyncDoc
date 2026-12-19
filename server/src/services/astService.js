
const createTextNode = (text = "") => {
  return {
    type: "text",
    text: text,
    marks: []
  };
};

const createParagraphNode = (text = "") => {
  return {
    type: "paragraph",
    children: [createTextNode(text)]
  };
};

const createDocumentAST = (content = "") => {
  return {
    type: "document",
    children: [createParagraphNode(content)]
  };
};

module.exports = {
  createTextNode,
  createParagraphNode,
  createDocumentAST
};
