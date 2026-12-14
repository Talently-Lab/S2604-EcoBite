import "./env.js";

const isProduction = process.env.NODE_ENV === "production";

export const cookieBaseOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/"
};

export const accessTokenCookieOptions = {
  ...cookieBaseOptions,
  maxAge: 2 * 60 * 60 * 1000
};

export const registrationTokenCookieOptions = {
  ...cookieBaseOptions,
  maxAge: 20 * 60 * 1000
};

export const clearCookieOptions = {
  ...cookieBaseOptions
};