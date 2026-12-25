import multer from "multer";

// File ko disk par save karne ke bajay seedha RAM (buffer) mein rakho
const storage = multer.memoryStorage();

// Sirf .zip files allow karo
const fileFilter = (req, file, cb) => {
  const isZip =
    file.mimetype === "application/zip" ||
    file.mimetype === "application/x-zip-compressed" ||
    file.originalname.toLowerCase().endsWith(".zip");

  if (isZip) {
    cb(null, true);
  } else {
    const err = new Error("Only .zip files are allowed!");
    err.statusCode = 400;
    cb(err, false);
  }
};

export const uploadZip = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 30 * 1024 * 1024, // Max 30MB limit
  },
});