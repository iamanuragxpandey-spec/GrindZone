import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { UPLOAD_ROOT } from "../config/paths.js";

const IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const PDF_TYPES = {
  "application/pdf": ".pdf",
};

// Builds a multer middleware for one folder, one file field and one size limit.
function createUploader({ folder, types, maxSize, field }) {
  const directory = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(directory, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: directory,
      // Random name so two users can never overwrite each other's file.
      filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + types[file.mimetype]);
      },
    }),
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (req, file, cb) => {
      if (!types[file.mimetype]) {
        return cb(new AppError("File type not allowed", 400));
      }
      cb(null, true);
    },
  });

  return upload.single(field);
}

export const uploadAvatar = createUploader({
  folder: "avatars",
  types: IMAGE_TYPES,
  maxSize: 2 * 1024 * 1024,
  field: "avatar",
});

export const uploadPdf = createUploader({
  folder: "documents",
  types: PDF_TYPES,
  maxSize: 5 * 1024 * 1024,
  field: "file",
});

export const uploadChallengeImage = createUploader({
  folder: "challenges",
  types: IMAGE_TYPES,
  maxSize: 3 * 1024 * 1024,
  field: "image",
});
// Admin can attach either an image or a PDF to a challenge.
export const uploadChallengeFile = createUploader({
  folder: "challenges",
  types: { ...IMAGE_TYPES, ...PDF_TYPES },
  maxSize: 5 * 1024 * 1024,
  field: "attachment",
});