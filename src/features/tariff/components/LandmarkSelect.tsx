import { Combobox, type ComboboxProps } from '@/components/ui/combobox';
import { useLandmarks } from '@/features/master-data/hooks';

type LandmarkSelectProps = Omit<ComboboxProps, 'options' | 'placeholder' | 'searchPlaceholder'>;

export function LandmarkSelect(props: LandmarkSelectProps) {
  const landmarks = useLandmarks();
  const options = (landmarks.data ?? []).map((item) => ({ value: item.id, label: item.name }));

  return (
    <Combobox
      {...props}
      options={options}
      placeholder="Pilih patokan"
      searchPlaceholder="Cari patokan"
    />
  );
}
