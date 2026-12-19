import { useState } from 'react';
import { ConfirmDelete } from '@/components/admin/ConfirmDelete';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState, describeError } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { MediaCard } from '../components/MediaCard';
import { UploadMediaForm } from '../components/UploadMediaForm';
import { useDeleteMedia, useMediaLibrary } from '../media.api';

export function MediaLibraryPage() {
  const media = useMediaLibrary();
  const remove = useDeleteMedia();
  const [notice, setNotice] = useState('');

  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-semibold">Media</h1>

      <div className="mt-6">
        <UploadMediaForm onUploaded={(fileName) => setNotice(`Uploaded “${fileName}”.`)} />
      </div>

      {notice && (
        <p role="status" className="mt-6 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
          {notice}
        </p>
      )}
      {remove.isError && (
        <p role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          The file was not deleted. {describeError(remove.error)}
        </p>
      )}

      <div className="mt-8">
        {media.isPending && <LoadingState label="Loading media…" />}
        {media.isError && !media.data && <ErrorState title="Media could not be loaded" error={media.error} onRetry={() => void media.refetch()} />}
        {media.data?.length === 0 && <EmptyState title="No media yet" description="Uploaded images and documents appear here." />}
        {media.data && media.data.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.data.map((item) => (
              <li key={item.id} className="flex">
                <MediaCard
                  media={item}
                  actions={
                    <ConfirmDelete
                      itemName={item.fileName}
                      pending={remove.isPending && remove.variables === item.id}
                      onConfirm={() => remove.mutate(item.id, { onSuccess: () => setNotice(`Deleted “${item.fileName}”.`) })}
                    />
                  }
                />
              </li>
            ))}
          </ul>
        )}
        {media.hasNextPage && (
          <div className="mt-6">
            <Button variant="outline" onClick={() => void media.fetchNextPage()} disabled={media.isFetchingNextPage}>
              {media.isFetchingNextPage ? 'Loading…' : 'Load more media'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
