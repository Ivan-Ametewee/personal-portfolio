/** GET /admin/media item. */
export type MediaAsset = {
  id: string;
  bucket: string;
  objectPath: string;
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  mediaType: 'IMAGE' | 'DOCUMENT' | 'VIDEO' | 'OTHER';
  visibility: string;
  altText: string | null;
  caption: string | null;
  projectId: string | null;
  displayOrder: number;
  createdAt: string;
};

const sizeFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${sizeFormat.format(bytes / 1024)} KB`;
  return `${sizeFormat.format(bytes / (1024 * 1024))} MB`;
}
