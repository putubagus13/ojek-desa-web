import type { Zone } from '../api';

/** Nama; di HP kolom tetangga dan patokan disembunyikan dan dirangkum di sini. */
export function ZoneName({ zone, neighbors }: { zone: Zone; neighbors: string }) {
  return (
    <>
      <p>{zone.name}</p>
      <p className="text-xs text-muted-foreground sm:hidden">
        Tetangga {neighbors} · {zone.landmarkCount} patokan
      </p>
    </>
  );
}
