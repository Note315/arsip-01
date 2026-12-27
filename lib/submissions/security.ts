import "server-only";

import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";

export class SubmissionRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function getRequestHostname(requestHeaders: Headers) {
  const origin = requestHeaders.get("origin");
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");

  if (!origin || !host) {
    throw new SubmissionRequestError("The request origin could not be verified.", 403);
  }

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    throw new SubmissionRequestError("The request origin could not be verified.", 403);
  }

  if (
    (originUrl.protocol !== "https:" && originUrl.protocol !== "http:") ||
    originUrl.host.toLowerCase() !== host.trim().toLowerCase()
  ) {
    throw new SubmissionRequestError("The request origin could not be verified.", 403);
  }

  return originUrl.hostname.toLowerCase();
}

export function getRateLimitIpHash(requestHeaders: Headers) {
  const forwardedFor =
    requestHeaders.get("x-vercel-forwarded-for") ??
    requestHeaders.get("x-forwarded-for") ??
    requestHeaders.get("x-real-ip");
  const candidate = forwardedFor?.split(",")[0]?.trim();
  const ip =
    candidate && isIP(candidate)
      ? candidate
      : process.env.NODE_ENV !== "production"
        ? "127.0.0.1"
        : null;

  if (!ip) {
    throw new SubmissionRequestError("The request could not be rate limited.", 400);
  }

  const key = process.env.SUBMISSION_RATE_LIMIT_SECRET;
  if (!key || key.length < 32) {
    throw new Error("SUBMISSION_RATE_LIMIT_SECRET must contain at least 32 characters.");
  }

  return createHmac("sha256", key).update(ip).digest("hex");
}

export function hashSubmissionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function verifyTurnstileToken(
  token: string,
  expectedHostname: string,
) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    throw new Error("TURNSTILE_SECRET_KEY is not configured on the server.");
  }

  const body = new URLSearchParams({ secret, response: token });
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    throw new Error("Turnstile verification request failed.");
  }

  const result: {
    success?: boolean;
    hostname?: string;
    action?: string;
  } = await response.json();

  return (
    result.success === true &&
    result.hostname?.toLowerCase() === expectedHostname.toLowerCase() &&
    result.action === "product_submission"
  );
}
