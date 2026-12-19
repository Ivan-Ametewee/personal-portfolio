import { Upload } from 'lucide-react';
import { type FormEvent, useId, useRef, useState } from 'react';
import type { UseFormSetError } from 'react-hook-form';
import { describeError } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { useAdminProjects } from '@/features/admin-projects/admin-projects.api';
import { applyApiFieldErrors } from '@/lib/forms/apply-api-errors';
import { formatFileSize } from '../media.types';
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT, uploadProblem } from '../media-upload';
import { useUploadMedia } from '../media.api';

const EMPTY = { altText: '', caption: '', projectId: '' };
const ALT_REQUIRED = 'Alternative text is required for images.';

export function UploadMediaForm({ onUploaded }: { onUploaded: (fileName: string) => void }) {
  const upload = useUploadMedia();
  const projects = useAdminProjects();
  const fileInput = useRef<HTMLInputElement>(null);
  const altInput = useRef<HTMLInputElement>(null);
  const [altError, setAltError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [fields, setFields] = useState(EMPTY);
  const id = useId();

  const chooseFile = (chosen: File | undefined) => {
    upload.reset();
    setFile(null);
    setFileError('');
    setAltError('');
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
    // The API requires alt text for images.
    if (file.type.startsWith('image/') && !fields.altText.trim()) {
      setAltError(ALT_REQUIRED);
      altInput.current?.focus();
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
        onError: (error) => {
          const showOnAlt = ((_name, { message }) => setAltError(message ?? ALT_REQUIRED)) as UseFormSetError<{ altText: string }>;
          if (applyApiFieldErrors(error, showOnAlt, ['altText'])) altInput.current?.focus();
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
          <Input
            ref={altInput}
            id={`${id}-alt`}
            value={fields.altText}
            onChange={(event) => {
              setAltError('');
              set('altText')(event);
            }}
            maxLength={300}
            disabled={upload.isPending}
            aria-invalid={altError ? true : undefined}
            aria-describedby={`${id}-alt-hint${altError ? ` ${id}-alt-error` : ''}`}
          />
          <p id={`${id}-alt-hint`} className="text-sm text-muted-foreground">
            Required for images: describe the image for people who cannot see it.
          </p>
          {altError && (
            <p id={`${id}-alt-error`} className="text-sm font-medium text-destructive">
              {altError}
            </p>
          )}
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
      {upload.isError && !altError && (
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
