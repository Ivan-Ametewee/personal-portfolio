import { FileText } from 'lucide-react';
import type { ReactNode } from 'react';
import { safeHref } from '@/lib/safe-href';
import { formatFileSize, type MediaAsset } from '../media.types';

const uploaded = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

/** One media item: preview, file facts, alt text and caption. `actions` renders below. */
export function MediaCard({ media, actions }: { media: MediaAsset; actions?: ReactNode }) {
  const href = safeHref(media.url);
  const isImage = media.mediaType === 'IMAGE';

  return (
    <article aria-label={media.fileName} className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <div className="flex aspect-video items-center justify-center bg-muted">
        {isImage && href ? (
          <img src={href} alt={media.altText ?? ''} loading="lazy" className="size-full object-contain" />
        ) : (
          <FileText aria-hidden="true" className="size-10 text-muted-foreground" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
        <h2 className="break-all font-medium">{media.fileName}</h2>
        <p className="text-muted-foreground">
          {media.mimeType}, {formatFileSize(media.fileSize)}, uploaded {uploaded.format(new Date(media.createdAt))}
        </p>
        <dl className="space-y-1">
          <div>
            <dt className="inline text-muted-foreground">Alt text: </dt>
            <dd className="inline">{media.altText ?? (isImage ? <span className="text-destructive">Missing</span> : 'None')}</dd>
          </div>
          <div>
            <dt className="inline text-muted-foreground">Caption: </dt>
            <dd className="inline">{media.caption ?? 'None'}</dd>
          </div>
        </dl>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {href && (
            <a href={href} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">
              Open file<span className="sr-only"> {media.fileName} (opens in a new tab)</span>
            </a>
          )}
          {actions}
        </div>
      </div>
    </article>
  );
}
