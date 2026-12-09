import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RATING_SCALE } from '../order.rules';

interface RatingStarsProps {
  rating: number | null;
  disabled: boolean;
  onRate: (rating: number) => void;
}

export function RatingStars({ rating, disabled, onRate }: RatingStarsProps) {
  return (
    <div className="flex">
      {RATING_SCALE.map((value) => (
        <button
          key={value}
          type="button"
          aria-label={`${value} bintang`}
          aria-pressed={rating === value}
          disabled={disabled}
          onClick={() => onRate(value)}
          className="cursor-pointer rounded-md p-1.5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-wait"
        >
          <Star
            aria-hidden
            className={cn(
              'size-6',
              value <= (rating ?? 0) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground',
            )}
          />
        </button>
      ))}
    </div>
  );
}
