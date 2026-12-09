export type AccountStatus = "pending" | "active" | "suspended" | "deleted";

export function isActiveMember(status: string | null | undefined): status is "active" {
  return status === "active";
}
