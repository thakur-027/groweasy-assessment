import test from "node:test";
import assert from "node:assert";
import { parseCSV } from "./csv-parser.service.js";

test("CSV Parser Service", async (t) => {
  await t.test("successfully parses valid CSV", () => {
    const csvContent = "Name,Email,Phone\nJohn Doe,john@example.com,1234567890\nJane Doe,jane@example.com,0987654321";
    const buffer = Buffer.from(csvContent);
    const result = parseCSV(buffer);

    assert.deepEqual(result.headers, ["Name", "Email", "Phone"]);
    assert.equal(result.totalRows, 2);
    assert.equal(result.records[0].Name, "John Doe");
    assert.equal(result.records[0].Email, "john@example.com");
    assert.equal(result.records[0].Phone, "1234567890");
    assert.equal(result.records[1].Name, "Jane Doe");
  });

  await t.test("handles BOM (Byte Order Mark) successfully", () => {
    const csvContent = "\ufeffName,Email\nJohn Doe,john@example.com";
    const buffer = Buffer.from(csvContent);
    const result = parseCSV(buffer);

    assert.deepEqual(result.headers, ["Name", "Email"]);
    assert.equal(result.totalRows, 1);
    assert.equal(result.records[0].Name, "John Doe");
  });

  await t.test("throws error on empty CSV", () => {
    const buffer = Buffer.from("");
    assert.throws(() => parseCSV(buffer), /CSV file is empty/);
  });

  await t.test("throws error on CSV with headers but no data", () => {
    const csvContent = "Name,Email,Phone\n";
    const buffer = Buffer.from(csvContent);
    assert.throws(() => parseCSV(buffer), /CSV file contains no data rows/);
  });
});
