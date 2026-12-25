import { verifyToken } from "../utils/token.utils.js";


export const authenticate = (req, res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace(/^Bearer\s+/i, "");

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided."
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid token."
    });
  }
};
