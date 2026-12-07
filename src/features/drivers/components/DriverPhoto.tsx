import { useCallback } from 'react';
import { useDriverPhoto } from '../hooks';

interface DriverPhotoProps {
  id: string;
  name: string;
  hasPhoto: boolean;
}

/** URL sementara dibuat saat gambar terpasang dan dilepas saat diganti, supaya tidak menumpuk. */
function BlobImage({ blob, alt }: { blob: Blob; alt: string }) {
  const attach = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(blob);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [blob],
  );
  return <img ref={attach} alt={alt} className="size-32 rounded-lg border object-cover" />;
}

export function DriverPhoto({ id, name, hasPhoto }: DriverPhotoProps) {
  const photo = useDriverPhoto(id, hasPhoto);
  if (hasPhoto && photo.data) return <BlobImage blob={photo.data} alt={`Foto ${name}`} />;

  return (
    <div className="flex size-32 items-center justify-center rounded-lg border bg-muted text-sm text-muted-foreground">
      {hasPhoto && !photo.isError ? 'Memuat…' : 'Belum ada foto'}
    </div>
  );
}
