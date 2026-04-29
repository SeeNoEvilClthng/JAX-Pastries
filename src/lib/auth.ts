import crypto from "node:crypto";

const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "jaxpastries";
const DEFAULT_SECRET = "jax-pastries-local-secret";

function buildSessionSignature() {
  const username = process.env.ADMIN_USERNAME || DEFAULT_USERNAME;
  const password = process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET || DEFAULT_SECRET;

  return crypto.createHash("sha256").update(`${username}:${password}:${secret}`).digest("hex");
}

export function isValidAdminLogin(username: string, password: string) {
  return username === (process.env.ADMIN_USERNAME || DEFAULT_USERNAME) && password === (process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD);
}

export function getAdminSessionValue() {
  return buildSessionSignature();
}

export function isAdminSession(cookieValue: string | undefined) {
  return cookieValue === buildSessionSignature();
}

