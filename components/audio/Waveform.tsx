/** Peaks (0–100) -> `bars` bars, keeping the loudest value in each group. */
function resample(peaks: readonly number[], bars: number): number[] {
  if (peaks.length <= bars) return [...peaks];
  return Array.from({ length: bars }, (_, i) => {
    const from = Math.floor((i * peaks.length) / bars);
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / bars));
    return Math.max(...peaks.slice(from, to));
  });
}

type WaveformProps = {
  peaks: readonly number[];
  /** How many bars to draw (peaks are resampled down to this). */
  bars?: number;
  className?: string;
};

/**
 * Static waveform thumbnail: rounded vertical bars, like the level meter but frozen.
 * Decorative (aria-hidden): the surrounding control carries the label.
 */
export function Waveform({ peaks, bars = 24, className = "" }: WaveformProps) {
  const values = resample(peaks, bars);
  return (
    <span aria-hidden className={`flex items-center gap-[2px] ${className}`}>
      {values.map((value, i) => (
        <span
          key={i}
          className="w-[3px] shrink-0 rounded-full bg-current"
          // 3px minimum so silence still reads as a row of dots.
          style={{ height: `max(3px, ${Math.max(0, Math.min(100, value))}%)` }}
        />
      ))}
    </span>
  );
}
