import { CircleCheck, CircleX } from 'lucide-react';
import type { Dependency } from '../schemas';

const NAMES: Record<string, string> = {
  database: 'Database',
  redis: 'Redis',
  telegram: 'Bot Telegram',
};

const BOT_STATES: Record<string, string> = {
  healthy: 'Sehat',
  degraded: 'Bermasalah',
  disabled: 'Nonaktif',
};

export function DependencyRow({ name, dependency }: { name: string; dependency: Dependency }) {
  // Bot yang bermasalah tidak membuat /health gagal, jadi keadaannya dibaca dari field `bot`.
  const ok = dependency.status === 'up' && dependency.bot !== 'degraded';
  const label = dependency.bot
    ? (BOT_STATES[dependency.bot] ?? dependency.bot)
    : dependency.status === 'up'
      ? 'Aktif'
      : 'Mati';
  const Icon = ok ? CircleCheck : CircleX;

  return (
    <li className="flex items-center justify-between gap-4 py-2 text-sm">
      <span>{NAMES[name] ?? name}</span>
      <span
        className={
          ok
            ? 'flex items-center gap-1.5 text-success'
            : 'flex items-center gap-1.5 text-destructive'
        }
      >
        <Icon aria-hidden className="size-4" />
        {label}
      </span>
    </li>
  );
}
