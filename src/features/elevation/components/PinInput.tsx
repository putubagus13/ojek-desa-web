import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { PIN_LENGTH } from '../schemas';

export function PinInput(props: ComponentProps<'input'>) {
  return (
    <Input
      type="password"
      inputMode="numeric"
      maxLength={PIN_LENGTH}
      // Mencegah browser mengisinya dengan password login yang tersimpan.
      autoComplete="new-password"
      {...props}
    />
  );
}
