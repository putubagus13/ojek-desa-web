import { KeyRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { ActionDialog } from '@/components/shared/ActionDialog';

interface ElevatedButtonProps {
  label: string;
  variant?: 'default' | 'outline';
  title: string;
  description?: string;
  /** Isinya dibangun di atas `ElevationDialog` (PIN dan alasan). */
  children: (close: () => void) => ReactNode;
}

/** Tombol aksi manual: bertanda kunci, karena butuh Kunci Dispatch (PRD 7.3). */
export function ElevatedButton({ label, variant, ...dialog }: ElevatedButtonProps) {
  return (
    <ActionDialog
      triggerLabel={label}
      triggerVariant={variant}
      triggerIcon={<KeyRound aria-hidden />}
      {...dialog}
    />
  );
}
