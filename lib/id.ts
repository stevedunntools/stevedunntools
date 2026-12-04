/**
 * A unique id for list rows (offers, up-front payments, mitigation jobs).
 * crypto.randomUUID only exists on secure origins, so plain-HTTP LAN testing
 * falls back to a timestamp-plus-random id. Ids are never security-relevant.
 */
export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
