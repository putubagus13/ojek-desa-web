import type { ChangeEvent } from 'react';
import { toast } from 'sonner';
import { DeleteDialog } from '@/components/shared/DeleteDialog';
import { buttonVariants } from '@/components/ui/button-variants';
import { cn } from '@/lib/utils';
import { photoProblem, PHOTO_TYPES } from '../driver.rules';
import { useDeletePhoto, useUploadPhoto } from '../hooks';

export function PhotoActions({ id, hasPhoto }: { id: string; hasPhoto: boolean }) {
  const upload = useUploadPhoto();
  const remove = useDeletePhoto();
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Dikosongkan supaya memilih berkas yang sama lagi tetap memicu perubahan.
    event.target.value = '';
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) toast.error(problem);
    else upload.mutate({ id, file });
  };

  return (
    <div className="flex items-center gap-2">
      <label
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'cursor-pointer focus-within:ring-[3px] focus-within:ring-ring/50',
        )}
      >
        Unggah foto
        <input
          type="file"
          accept={PHOTO_TYPES.join(',')}
          className="sr-only"
          disabled={upload.isPending}
          onChange={pick}
        />
      </label>
      {hasPhoto && (
        <DeleteDialog
          title="Hapus foto driver?"
          pending={remove.isPending}
          onConfirm={(close) => remove.mutate(id, { onSuccess: close })}
        />
      )}
    </div>
  );
}
