export function extractRecords(output) {
  const records = [];
  const lines = String(output || "").split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index].trim().endsWith("{")) continue;

    const recordLines = [];
    let depth = 0;
    for (; index < lines.length; index += 1) {
      const line = lines[index].replace(/^.*?\{\s*$/, "{");
      recordLines.push(line);
      for (const char of line) {
        if (char === "{") depth += 1;
        if (char === "}") depth -= 1;
      }
      if (depth === 0) break;
    }

    const record = recordLines.join("\n").trim();
    if (record.includes("_nonce")) records.push(record);
  }

  return records;
}
