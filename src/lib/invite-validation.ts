export type InviteDetails = {
  token: string;
  displayName: string;
  email: string;
  password: string;
};

export function normalizeInviteDetails(input: InviteDetails): InviteDetails {
  return {
    token: input.token.trim(),
    displayName: input.displayName.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
  };
}

export function validateInviteDetails(input: InviteDetails): string | null {
  const details = normalizeInviteDetails(input);
  if (!details.token || !details.displayName || !details.email || !details.password) {
    return "Enter your invite, name, email, and password.";
  }
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(details.token)) {
    return "Check that you pasted the full invitation code.";
  }
  if (details.displayName.length > 80) {
    return "Your name must be 80 characters or fewer.";
  }
  if (details.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
    return "Enter a valid email address.";
  }
  if (details.password.length < 12 || details.password.length > 128) {
    return "Use a password between 12 and 128 characters.";
  }
  return null;
}
