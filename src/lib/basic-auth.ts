// Username: admin, password: the ADMIN_PASSWORD environment variable.
export function checkBasicAuth(authHeader: string | null): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  if (!authHeader?.startsWith("Basic ")) return false;
  let decoded = "";
  try {
    decoded = atob(authHeader.slice(6));
  } catch {
    return false;
  }
  const i = decoded.indexOf(":");
  return i > 0 && decoded.slice(0, i) === "admin" && decoded.slice(i + 1) === password;
}
