import { Upload } from 'lucide-react';
import { type FormEvent, useId, useRef, useState } from 'react';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { useAdminProjects } from '@/features/admin-projects/admin-projects.api';
import { formatFileSize } from '../media.types';
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT, uploadProblem } from '../media-upload';
import { useUploadMedia } from '../media.api';

const EMPTY = { altText: '', caption: '', projectId: '' };

export function UploadMediaForm({ onUploaded }: { onUploaded: (fileName: string) => void }) {
  const upload = useUploadMedia();
  const projects = useAdminProjects();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [fields, setFields] = useState(EMPTY);
  const id = useId();

  const chooseFile = (chosen: File | undefined) => {
    upload.reset();
    setFile(null);
    setFileError('');
    if (!chosen) return;
    const problem = uploadProblem(chosen);
    if (problem) setFileError(problem);
    else setFile(chosen);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (upload.isPending) return;
    if (!file) {
      setFileError(fileError || 'Choose a file to upload.');
      fileInput.current?.focus();
      return;
    }
    upload.mutate(
      { file, ...fields },
      {
        onSuccess: (media) => {
          setFile(null);
          setFields(EMPTY);
          if (fileInput.current) fileInput.current.value = '';
          onUploaded(media.fileName);
        },
      },
    );
  };

  const set = (key: keyof typeof EMPTY) => (event: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: event.target.value }));

  return (
    <form noValidate onSubmit={submit} aria-busy={upload.isPending} className="space-y-4 rounded-lg border bg-card p-5">
      <h2 className="text-lg font-semibold">Upload a file</h2>
      <div className="space-y-2">
        <label htmlFor={`${id}-file`} className="text-sm font-medium">
          File
        </label>
        <Input
          ref={fileInput}
          id={`${id}-file`}
          type="file"
          accept={UPLOAD_ACCEPT}
          disabled={upload.isPending}
          aria-invalid={fileError ? true : undefined}
          aria-describedby={`${id}-file-hint${fileError ? ` ${id}-file-error` : ''}`}
          onChange={(event) => chooseFile(event.target.files?.[0])}
        />
        <p id={`${id}-file-hint`} className="text-sm text-muted-foreground">
          JPEG, PNG, WebP or PDF, up to {formatFileSize(MAX_UPLOAD_BYTES)}.
        </p>
        {fileError && (
          <p id={`${id}-file-error`} className="text-sm font-medium text-destructive">
            {fileError}
          </p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={`${id}-alt`} className="text-sm font-medium">
            Alt text
          </label>
          <Input id={`${id}-alt`} value={fields.altText} onChange={set('altText')} maxLength={300} disabled={upload.isPending} aria-describedby={`${id}-alt-hint`} />
          <p id={`${id}-alt-hint`} className="text-sm text-muted-foreground">
            Recommended for images: describe the image for people who cannot see it.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor={`${id}-caption`} className="text-sm font-medium">
            Caption (optional)
          </label>
          <Input id={`${id}-caption`} value={fields.caption} onChange={set('caption')} maxLength={500} disabled={upload.isPending} />
        </div>
        <div className="space-y-2">
          <label htmlFor={`${id}-project`} className="text-sm font-medium">
            Project (optional)
          </label>
          <NativeSelect id={`${id}-project`} value={fields.projectId} onChange={set('projectId')} disabled={upload.isPending}>
            <option value="">Not linked to a project</option>
            {projects.data?.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>
      {upload.isError && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          The file was not uploaded. {describeError(upload.error)}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={upload.isPending}>
          <Upload aria-hidden="true" />
          {upload.isPending ? 'Uploading…' : 'Upload'}
        </Button>
        {upload.isPending && file && (
          <p role="status" className="text-sm text-muted-foreground">
            Uploading {file.name} ({formatFileSize(file.size)})…
          </p>
        )}
      </div>
    </form>
  );
}
