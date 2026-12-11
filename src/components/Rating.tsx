import { Star } from "lucide-react";

interface RatingProps {
  value: number;
  size?: number;
  showValue?: boolean;
}

const Rating = ({ value, size = 14, showValue = true }: RatingProps) => (
  <div className="flex items-center gap-1">
    <div
      className="flex"
      role="img"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.min(Math.max(value - index, 0), 1);
        return (
          <span
            key={index}
            className="relative inline-block"
            style={{ width: size, height: size }}
          >
            <Star
              size={size}
              className="max-w-none text-gray-300"
              fill="currentColor"
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star
                size={size}
                className="max-w-none text-amber-400"
                fill="currentColor"
              />
            </span>
          </span>
        );
      })}
    </div>
    {showValue && (
      <span className="text-xs text-gray-500">({value.toFixed(1)})</span>
    )}
  </div>
);

export default Rating;
