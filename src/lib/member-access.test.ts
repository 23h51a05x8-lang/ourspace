import { describe, expect, it } from "vitest";
import { isActiveMember } from "./member-access";

describe("member access", () => {
  it("allows only active profiles into the signed-in app", () => {
    expect(isActiveMember("active")).toBe(true);
    expect(isActiveMember("pending")).toBe(false);
    expect(isActiveMember("suspended")).toBe(false);
    expect(isActiveMember("deleted")).toBe(false);
    expect(isActiveMember(null)).toBe(false);
    expect(isActiveMember(undefined)).toBe(false);
  });
});
