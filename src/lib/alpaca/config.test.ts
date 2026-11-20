import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getMaskedApiKeyId } from "./config";

describe("getMaskedApiKeyId", () => {
  const original = process.env.ALPACA_API_KEY_ID;

  beforeEach(() => {
    delete process.env.ALPACA_API_KEY_ID;
  });

  afterEach(() => {
    if (original === undefined) delete process.env.ALPACA_API_KEY_ID;
    else process.env.ALPACA_API_KEY_ID = original;
  });

  it("returns null when no key is configured", () => {
    expect(getMaskedApiKeyId()).toBeNull();
  });

  it("masks the middle of a normal-length key, keeping the first and last 4 chars", () => {
    process.env.ALPACA_API_KEY_ID = "PKBRABCDEFGHDMYJ";
    expect(getMaskedApiKeyId()).toBe("PKBR••••••••DMYJ");
  });

  it("returns a short key as-is rather than masking it to nothing useful", () => {
    process.env.ALPACA_API_KEY_ID = "SHORT123";
    expect(getMaskedApiKeyId()).toBe("SHORT123");
  });
});
