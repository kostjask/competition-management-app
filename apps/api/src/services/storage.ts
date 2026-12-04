/**
 * Storage Service Interface
 * 
 * Abstraction for file storage operations. Allows easy switching between
 * local storage and cloud services (AWS S3, etc.) without changing business logic.
 */

export interface StorageProvider {
  readFile(path: string): Promise<Buffer>;
  prepareUpload(key: string): Promise<void>;
  uploadFile(
    file: { buffer: Buffer; mimetype: string },
    key: string,
  ): Promise<void>;
  discardUpload(key: string): Promise<void>;

  /**
   * Delete a file or resource
   * @param path - File path or storage key
   */
  deleteFile(path: string): Promise<void>;

  /**
   * Get the public URL for a stored file
   * @param path - File path or storage key
   * @returns Public URL
   */
  getFileUrl(path: string): string;
}

let storageProvider: StorageProvider;

export function setStorageProvider(provider: StorageProvider): void {
  storageProvider = provider;
}

export function getStorageProvider(): StorageProvider {
  if (!storageProvider) {
    throw new Error(
      "Storage provider not initialized. Call setStorageProvider() first.",
    );
  }
  return storageProvider;
}
