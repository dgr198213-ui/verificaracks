import type { CookieOptions, Request } from "express";
import { ENV } from "./env";

export function getSessionCookieOptions(_req: Request): CookieOptions {
  if (ENV.localAuthEnabled) {
    return { httpOnly: true, path: "/", sameSite: "lax", secure: false };
  }
  // Preview is public HTTPS in a cross-site frame even when the upstream request is HTTP.
  return { httpOnly: true, path: "/", sameSite: "none", secure: true };
}
