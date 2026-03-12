'use client';

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

export default function Slider({ label, min, max, step, value, onChange }: SliderProps) {
  return (
    <div className="flex items-center gap-2 py-1">
      <label className="text-[10px] font-semibold uppercase tracking-wide text-text min-w-[100px] shrink-0">
        {label}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1 appearance-none bg-border rounded accent-accent cursor-pointer"
      />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-[60px] text-center text-[11px] border border-border rounded px-1 py-0.5 font-mono bg-white"
      />
    </div>
  );
}
