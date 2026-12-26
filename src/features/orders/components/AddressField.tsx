import { useRef, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useResolveMapLink } from '@/features/locations/hooks';
import { toApiError } from '@/lib/api/errors';
import { extractMapUrl, type OrderForm } from '../order-form.rules';

type Side = 'pickup' | 'drop';

const HTTP_SERVER_ERROR = 500;

const FIELDS = {
  pickup: { text: 'pickupText', lat: 'pickupLat', lng: 'pickupLng' },
  drop: { text: 'dropText', lat: 'dropLat', lng: 'dropLng' },
} as const;

/**
 * Link peta yang ditempel di isian alamat menjadi alamat dan pin (FR-ORD-11). Link yang sama tidak
 * dibaca dua kali (paste lalu blur membawa link yang sama); link yang gagal karena gangguan sementara
 * (jaringan, 5xx) boleh dicoba lagi.
 */
function useMapLinkPaste(side: Side) {
  const { setValue } = useFormContext<OrderForm>();
  const resolve = useResolveMapLink();
  const lastUrl = useRef<string | null>(null);
  const [addressMissing, setAddressMissing] = useState(false);
  const fields = FIELDS[side];

  const read = (value: string) => {
    const url = extractMapUrl(value);
    if (!url || url === lastUrl.current) return;
    lastUrl.current = url;
    resolve.mutate(url, {
      onSuccess: (point) => {
        setValue(fields.text, point.text ?? '', { shouldDirty: true });
        setValue(fields.lat, String(point.lat), { shouldDirty: true });
        setValue(fields.lng, String(point.lng), { shouldDirty: true });
        setAddressMissing(point.text === null);
      },
      onError: (error) => {
        // Penolakan 4xx (mis. link bukan peta) tidak berubah bila diulang, dan blur berikutnya tidak
        // boleh mengirim ulang serta menggandakan toast; hanya gangguan sementara yang boleh dicoba lagi.
        const { status } = toApiError(error);
        if (status === undefined || status >= HTTP_SERVER_ERROR) lastUrl.current = null;
      },
    });
  };

  const release = () => {
    setValue(fields.lat, '', { shouldDirty: true });
    setValue(fields.lng, '', { shouldDirty: true });
    setAddressMissing(false);
    lastUrl.current = null;
  };

  return { read, release, pending: resolve.isPending, addressMissing };
}

interface PinStatusProps {
  pending: boolean;
  addressMissing: boolean;
  onRelease: () => void;
}

function PinStatus({ pending, addressMissing, onRelease }: PinStatusProps) {
  if (pending) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Membaca link peta…
      </p>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <p role="status" className="text-sm text-muted-foreground">
        {addressMissing
          ? 'Alamat tidak ditemukan dari peta, ketik alamatnya'
          : 'Titik peta terpasang'}
      </p>
      <Button type="button" variant="ghost" size="sm" onClick={onRelease}>
        Lepas titik
      </Button>
    </div>
  );
}

interface AddressFieldProps {
  side: Side;
  label: string;
}

/** Isian alamat titik bebas yang juga menerima link peta dari WhatsApp. */
export function AddressField({ side, label }: AddressFieldProps) {
  const { register, formState, control } = useFormContext<OrderForm>();
  const fields = FIELDS[side];
  const [lat, lng] = useWatch({ control, name: [fields.lat, fields.lng] });
  const link = useMapLinkPaste(side);
  const id = `order-${fields.text}`;
  const text = register(fields.text);
  const pinned = lat !== '' && lng !== '';

  return (
    <FormField id={id} label={label} error={formState.errors[fields.text]?.message}>
      <Input
        id={id}
        maxLength={200}
        {...text}
        onPaste={(event) => link.read(event.clipboardData.getData('text'))}
        onBlur={(event) => {
          void text.onBlur(event);
          link.read(event.target.value);
        }}
      />
      <p className="text-xs text-muted-foreground">Boleh tempel link peta dari WhatsApp</p>
      {(pinned || link.pending) && (
        <PinStatus
          pending={link.pending}
          addressMissing={link.addressMissing}
          onRelease={link.release}
        />
      )}
    </FormField>
  );
}
