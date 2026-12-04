import { promises as fs } from "node:fs";
import path from "node:path";
import type { StorageProvider } from "./storage";
import { config } from "../config/env";
import { NotFoundError } from "../errors";
import { canonicalImageName } from "./rasterImage";

function isMissing(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export class LocalStorageService implements StorageProvider {
  private readonly root: string;
  constructor(root = config.storage.local.path) { this.root = path.resolve(root); }

  private location(key: string) {
    const parts = key.split("/");
    if (parts.length !== 2 || !["events", "users", "studios", "dancers"].includes(parts[0]!) || !canonicalImageName.test(parts[1]!)) throw new NotFoundError("Image");
    const resolved = path.resolve(this.root, ...parts);
    if (path.relative(this.root, resolved).startsWith("..") || path.isAbsolute(path.relative(this.root, resolved))) throw new NotFoundError("Image");
    return resolved;
  }
  private stagingDirectory(key: string) {
    return path.join(this.root, ".operational-image-staging", path.relative(this.root, this.location(key)));
  }

  async prepareUpload(key: string) {
    const target = this.location(key);
    try {
      await fs.lstat(target);
      throw new Error("Image key already exists");
    } catch (error) {
      if (!isMissing(error)) throw error;
    }
    const directory = this.stagingDirectory(key);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.mkdir(path.dirname(directory), { recursive: true, mode: 0o700 });
    await fs.mkdir(directory, { mode: 0o700 });
  }

  async uploadFile(file: { buffer: Buffer; mimetype: string }, key: string) {
    if (file.mimetype !== "image/webp" || file.buffer.length === 0) throw new Error("Invalid canonical image");
    const staged = path.join(this.stagingDirectory(key), "image.webp");
    // Only prepareUpload creates the directory. Cleanup can fence a late writer
    // by removing it, and linking never overwrites a retained canonical file.
    await fs.writeFile(staged, file.buffer, { flag: "wx", mode: 0o600 });
    await fs.link(staged, this.location(key));
    await this.discardUpload(key);
  }

  async discardUpload(key: string) {
    const directory = this.stagingDirectory(key);
    try { await fs.unlink(path.join(directory, "image.webp")); }
    catch (error) { if (!isMissing(error)) throw error; }
    try { await fs.rmdir(directory); }
    catch (error) { if (!isMissing(error)) throw error; }
  }
  async readFile(key: string) {
    try { return await fs.readFile(this.location(key)); }
    catch (error) {
      if (isMissing(error)) throw new NotFoundError("Image");
      throw error;
    }
  }
  async deleteFile(key: string) {
    try { await fs.unlink(this.location(key)); }
    catch (error) { if (!isMissing(error)) throw error; }
  }
  getFileUrl(key: string) {
    this.location(key);
    return (config.storage.publicUrl?.replace(/\/$/, "") ?? "") + "/uploads/" + key;
  }
}
