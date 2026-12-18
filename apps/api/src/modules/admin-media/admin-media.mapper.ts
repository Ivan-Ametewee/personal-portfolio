import { toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { MediaAsset, MediaType, MediaVisibility } from '../../generated/prisma/client.js';

/** Media metadata for administrators. Never includes storage credentials. */
export interface AdminMediaDto {
  id: string;
  bucket: string;
  objectPath: string;
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  mediaType: MediaType;
  visibility: MediaVisibility;
  altText: string | null;
  caption: string | null;
  projectId: string | null;
  displayOrder: number;
  createdAt: string;
}

export function toAdminMediaDto(m: MediaAsset, publicUrl: (path: string) => string): AdminMediaDto {
  return {
    id: m.id,
    bucket: m.bucket,
    objectPath: m.storagePath,
    url: publicUrl(m.storagePath),
    fileName: m.fileName,
    mimeType: m.mimeType,
    fileSize: Number(m.fileSize),
    mediaType: m.mediaType,
    visibility: m.visibility,
    altText: m.altText,
    caption: m.caption,
    projectId: m.projectId,
    displayOrder: m.displayOrder,
    createdAt: toIsoTimestamp(m.createdAt),
  };
}
