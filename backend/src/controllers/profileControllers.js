import { AppError } from "../utils/AppError.js";
import { setAvatar } from "../models/userModels.js";
import { removeUpload } from "../utils/files.js";

export async function updateAvatar(req, res) {
  if (!req.file) {
    throw new AppError("Choose an image to upload", 400);
  }
  const newPath = `avatars/${req.file.filename}`;
  const oldPath = req.user.avatar_path;
  try {
    const user = await setAvatar(req.user.id, newPath);
    await removeUpload(oldPath);
    res.json({ message: "Profile picture updated", user });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

// Students must always have a picture. Only an admin can remove theirs.
export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError("Students must keep a profile picture. Upload a new one instead.", 403);
  }
  const oldPath = req.user.avatar_path;
  const user = await setAvatar(req.user.id, null);
  await removeUpload(oldPath);
  res.json({ message: "Profile picture removed", user });
}