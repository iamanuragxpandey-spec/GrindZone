import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModels.js";

// A banned user is blocked everywhere, except routes that use allowBanned
// (who am I, and sending an appeal).
function makeProtect(allowBanned) {
  return async function (req, res, next) {
    try {
      const header = req.headers.authorization;
      const bearer = header && header.startsWith("Bearer ") ? header.slice(7) : null;
      const token = req.cookies?.[COOKIE_NAME] || bearer;

      if (!token) {
        throw new AppError("Not logged in", 401);
      }

      let payload;
      try {
        payload = verifyToken(token);
      } catch {
        throw new AppError("Invalid or expired token", 401);
      }

      const user = await findById(payload.id);
      if (!user) {
        throw new AppError("User no longer exists", 401);
      }
      if (user.is_banned && !allowBanned) {
        throw new AppError("Your account is banned", 403);
      }

      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export const protect = makeProtect(false);
export const protectAllowBanned = makeProtect(true);

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission", 403));
    }
    next();
  };
}