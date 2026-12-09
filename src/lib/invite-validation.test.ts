import { describe, expect, it } from "vitest";
import { normalizeInviteDetails, validateInviteDetails, type InviteDetails } from "./invite-validation";

const validInvite: InviteDetails = {
  token: "a".repeat(43),
  displayName: "  Sam Rivera  ",
  email: "  SAM@example.com ",
  password: "a-secure-password",
};

describe("invite details", () => {
  it("normalizes name and email without changing the password", () => {
    expect(normalizeInviteDetails(validInvite)).toEqual({
      token: "a".repeat(43),
      displayName: "Sam Rivera",
      email: "sam@example.com",
      password: "a-secure-password",
    });
  });

  it("accepts generated url-safe invitation tokens", () => {
    expect(validateInviteDetails(validInvite)).toBeNull();
  });

  it("rejects a missing or malformed invitation token", () => {
    expect(validateInviteDetails({ ...validInvite, token: "short" })).toContain("invitation code");
  });

  it("rejects a blank name and names over the profile limit", () => {
    expect(validateInviteDetails({ ...validInvite, displayName: "  " })).toContain("Enter your invite");
    expect(validateInviteDetails({ ...validInvite, displayName: "x".repeat(81) })).toContain("80 characters");
  });

  it("rejects malformed email addresses", () => {
    expect(validateInviteDetails({ ...validInvite, email: "not-an-email" })).toContain("valid email");
  });

  it("enforces the server's password bounds", () => {
    expect(validateInviteDetails({ ...validInvite, password: "short" })).toContain("12 and 128");
    expect(validateInviteDetails({ ...validInvite, password: "x".repeat(129) })).toContain("12 and 128");
  });
});
