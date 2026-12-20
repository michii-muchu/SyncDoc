
const test = require("node:test");
const assert = require("node:assert/strict");

const { createDocumentAST } = require("../src/services/astService");

const {
  insertText,
  deleteText,
  updateText
} = require("../src/services/astOperations");

// Test 1: Insert text
test("should insert text at the given position", () => {
  const ast = createDocumentAST("Hello World");

  const result = insertText(ast, 0, 0, 5, " SyncDoc");

  assert.equal(
    result.children[0].children[0].text,
    "Hello SyncDoc World"
  );
});

// Test 2: Delete text
test("should delete text within the given range", () => {
  const ast = createDocumentAST("Hello SyncDoc World");

  const result = deleteText(ast, 0, 0, 5, 13);

  assert.equal(
    result.children[0].children[0].text,
    "Hello World"
  );
});

// Test 3: Update text
test("should replace existing text", () => {
  const ast = createDocumentAST("Hello World");

  const result = updateText(
    ast,
    0,
    0,
    "Welcome to SyncDoc!"
  );

  assert.equal(
    result.children[0].children[0].text,
    "Welcome to SyncDoc!"
  );
});

// Test 4: Original AST should remain unchanged
test("should not modify the original AST", () => {
  const ast = createDocumentAST("Hello World");

  insertText(ast, 0, 0, 5, " SyncDoc");

  assert.equal(
    ast.children[0].children[0].text,
    "Hello World"
  );
});

// Test 5: Invalid insertion position
test("should reject an invalid insertion position", () => {
  const ast = createDocumentAST("Hello");

  assert.throws(() => {
    insertText(ast, 0, 0, 20, "World");
  }, /Invalid insertion offset/);
});

// Test 6: Invalid paragraph index
test("should reject an invalid paragraph index", () => {
  const ast = createDocumentAST("Hello");

  assert.throws(() => {
    updateText(ast, 5, 0, "Updated");
  }, /Invalid paragraph index/);
});

// Test 7: Reject invalid deletion range
test("should reject an invalid deletion range", () => {
  const ast = createDocumentAST("Hello World");

  assert.throws(() => {
    deleteText(ast, 0, 0, 8, 3);
  }, /Invalid deletion range/);
});

// Test 8: Reject invalid text node index
test("should reject an invalid text node index", () => {
  const ast = createDocumentAST("Hello");

  assert.throws(() => {
    updateText(ast, 0, 5, "Updated");
  }, /Invalid text node index/);
});

// Test 9: Reject non-string inserted text
test("should reject non-string inserted text", () => {
  const ast = createDocumentAST("Hello");

  assert.throws(() => {
    insertText(ast, 0, 0, 2, 123);
  }, /Inserted text must be a string/);
});

// Test 10: Allow empty text update
test("should allow updating text to an empty string", () => {
  const ast = createDocumentAST("Hello");

  const result = updateText(ast, 0, 0, "");

  assert.equal(
    result.children[0].children[0].text,
    ""
  );
});
