import { useDispatchMode } from '../hooks';

/** Mode Manual sudah diumumkan banner; di sini cukup keadaan normalnya (FR-DSP-08). */
export function AutoModeNote() {
  const mode = useDispatchMode().data?.mode;
  if (mode !== 'AUTO') return null;
  return <span className="text-sm text-muted-foreground">Mode: Otomatis</span>;
}
