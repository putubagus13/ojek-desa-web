import type { ComponentProps } from 'react';
import { Select } from '@/components/ui/select';
import { useLandmarks } from '@/features/master-data/hooks';

export function LandmarkSelect({ children, ...props }: ComponentProps<'select'>) {
  const landmarks = useLandmarks();

  return (
    <Select {...props}>
      <option value="">Pilih patokan</option>
      {landmarks.data?.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
      {children}
    </Select>
  );
}
