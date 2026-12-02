import { describe, expect, it } from "vitest";

import { serializeJsonLd } from "./seo";

describe("serializeJsonLd", () => {
  it("preserves data without allowing a string to close the script element", () => {
    const value = {
      name: '</script><script>alert("xss")</script>',
      note: "<>&",
    };
    const serialized = serializeJsonLd(value);
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(value);
  });
});
