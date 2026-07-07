import test from "node:test";
import assert from "node:assert";
import { buildExtractionPrompt } from "./prompt.js";

test("Prompt Service", async (t) => {
  await t.test("correctly includes headers and records with rowIndex tracking", () => {
    const headers = ["Name", "Email", "Phone"];
    const records = [
      { Name: "John Doe", Email: "john@example.com", Phone: "12345" },
      { Name: "Jane Doe", Email: "jane@example.com", Phone: "67890" },
    ];
    const startIndex = 5;

    const promptContent = buildExtractionPrompt(headers, records, startIndex);

    // Prompt must contain headers
    assert.match(promptContent, /"Name"/);
    assert.match(promptContent, /"Email"/);
    assert.match(promptContent, /"Phone"/);

    // Prompt must contain records with index tracking
    assert.match(promptContent, /"_rowIndex":\s*5/);
    assert.match(promptContent, /"_rowIndex":\s*6/);
    assert.match(promptContent, /"john@example.com"/);
    assert.match(promptContent, /"jane@example.com"/);
  });
});
