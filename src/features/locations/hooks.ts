import { skipToken, useMutation, useQuery } from '@tanstack/react-query';
import { fetchRouteDistance, resolveMapLink, type RouteDistanceBody } from './api';

/** Kegagalan tampil sebagai toast lewat penanganan galat mutasi global (`app/query-client.ts`). */
export function useResolveMapLink() {
  return useMutation({ mutationFn: resolveMapLink });
}

/**
 * Jarak rute motor yang mengikuti titik di form; `null` berarti belum bisa dihitung otomatis.
 * Kunci query memuat badannya, jadi jawaban lama yang datang terlambat tidak pernah terbaca.
 * `staleTime` tak terbatas: koordinat yang sama menghasilkan jarak yang sama, dan penyegaran
 * saat jendela kembali aktif tidak boleh menimpa km yang sudah diubah admin. Tanpa `retry`:
 * penolakan 4xx tidak berubah bila diulang.
 */
export function useRouteDistance(body: RouteDistanceBody | null) {
  return useQuery({
    queryKey: ['locations', 'route-distance', body],
    queryFn: body ? () => fetchRouteDistance(body) : skipToken,
    retry: false,
    staleTime: Infinity,
  });
}
