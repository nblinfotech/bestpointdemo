/** Password rules, shared by the admin panel and the server. */

export const passwordRules = [
  { key: "length", label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { key: "upper", label: "A capital letter (A–Z)", test: (p: string) => /[A-Z]/.test(p) },
  { key: "lower", label: "A small letter (a–z)", test: (p: string) => /[a-z]/.test(p) },
  { key: "number", label: "A number (0–9)", test: (p: string) => /[0-9]/.test(p) },
  { key: "symbol", label: "A symbol, like ! @ # $ %", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  { key: "space", label: "No spaces", test: (p: string) => p.length > 0 && !/\s/.test(p) },
] as const;

const common = ["password", "123456", "qwerty", "bestpoint", "admin", "letmein", "welcome", "dubai"];

/** 0 (empty) to 4 (strong). */
export function strength(p: string, user = "") {
  if (!p) return 0;
  const passed = passwordRules.filter((r) => r.test(p)).length;
  let score = passed <= 2 ? 1 : passed <= 4 ? 2 : passed === 5 ? 3 : 4;
  if (p.length >= 14 && score === 4) score = 4;
  const lower = p.toLowerCase();
  if (common.some((w) => lower.includes(w)) || (user && lower.includes(user.toLowerCase()))) score = Math.min(score, 2);
  if (/(.)\1\1/.test(p)) score = Math.min(score, 2);
  return score;
}

export function passwordProblems(p: string, user: string) {
  const problems: string[] = passwordRules.filter((r) => !r.test(p)).map((r) => r.label);
  const lower = p.toLowerCase();
  if (common.some((w) => lower.includes(w))) problems.push("Avoid common words like “password” or the shop name");
  if (user && lower.includes(user.toLowerCase())) problems.push("Do not include your username");
  if (/(.)\1\1/.test(p)) problems.push("Avoid the same character three times in a row");
  return problems;
}
