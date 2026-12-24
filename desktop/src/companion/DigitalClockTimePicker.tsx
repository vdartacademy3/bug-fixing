import React, { useEffect, useRef } from 'react';

export type Meridiem = 'AM' | 'PM';

export interface ClockTimeValue {
  hour12: number; // 1..12
  minute: number; // 0..59
  meridiem: Meridiem;
}

export function resolveClockTimeToDate(
  val: ClockTimeValue,
  nowMs: number = Date.now()
): { dueDate: Date; isTomorrow: boolean; formattedTime: string } {
  let hours24 = val.hour12 % 12;
  if (val.meridiem === 'PM') hours24 += 12;

  const candidate = new Date(nowMs);
  candidate.setHours(hours24, val.minute, 0, 0);

  let isTomorrow = false;
  if (candidate.getTime() <= nowMs) {
    candidate.setDate(candidate.getDate() + 1);
    isTomorrow = true;
  }

  const hh = String(val.hour12).padStart(2, '0');
  const mm = String(val.minute).padStart(2, '0');
  return {
    dueDate: candidate,
    isTomorrow,
    formattedTime: `${hh}:${mm} ${val.meridiem}`,
  };
}

const ITEM_HEIGHT = 26;
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const MERIDIEMS: Meridiem[] = ['AM', 'PM'];

interface WheelColumnProps<T extends string | number> {
  label: string;
  items: T[];
  selected: T;
  formatItem: (item: T) => string;
  onSelect: (item: T) => void;
  testId: string;
}

function WheelColumn<T extends string | number>({
  label,
  items,
  selected,
  formatItem,
  onSelect,
  testId,
}: WheelColumnProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const isProgrammaticRef = useRef(false);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const idx = items.indexOf(selected);
    if (idx < 0) return;
    const targetTop = idx * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      isProgrammaticRef.current = true;
      el.scrollTop = targetTop;
      window.setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 40);
    }
  }, [selected, items]);

  const handleScroll = () => {
    if (isProgrammaticRef.current || !listRef.current) return;
    const el = listRef.current;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    const rawIdx = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clampedIdx = Math.max(0, Math.min(items.length - 1, rawIdx));
    const nextVal = items[clampedIdx];
    if (nextVal !== undefined && nextVal !== selected) {
      onSelect(nextVal);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      if (listRef.current) {
        listRef.current.scrollTop = clampedIdx * ITEM_HEIGHT;
      }
    }, 80);
  };

  return (
    <div className="flex flex-col items-center">
      <span className="text-[9px] font-semibold uppercase tracking-wider text-vcamp-muted mb-0.5">
        {label}
      </span>
      <div
        ref={listRef}
        data-testid={testId}
        onScroll={handleScroll}
        className="w-full h-[78px] overflow-y-auto snap-y snap-mandatory rounded-lg border border-vcamp-border bg-white"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div style={{ height: `${ITEM_HEIGHT}px` }} />
        {items.map((item) => {
          const isActive = item === selected;
          return (
            <button
              key={String(item)}
              type="button"
              onClick={() => onSelect(item)}
              style={{ height: `${ITEM_HEIGHT}px` }}
              className={`w-full snap-center flex items-center justify-center text-[11px] transition-colors ${
                isActive
                  ? 'bg-vcamp-primary text-white font-semibold'
                  : 'text-vcamp-text hover:bg-vcamp-secondary'
              }`}
            >
              {formatItem(item)}
            </button>
          );
        })}
        <div style={{ height: `${ITEM_HEIGHT}px` }} />
      </div>
    </div>
  );
}

interface DigitalClockTimePickerProps {
  value: ClockTimeValue;
  onChange: (next: ClockTimeValue) => void;
}

export const DigitalClockTimePicker: React.FC<DigitalClockTimePickerProps> = ({
  value,
  onChange,
}) => {
  const hh = String(value.hour12).padStart(2, '0');
  const mm = String(value.minute).padStart(2, '0');

  return (
    <div className="space-y-1.5" data-testid="digital-clock-picker">
      {/* Selected Time Readout (existing VCamp theme) */}
      <div
        data-testid="digital-clock-display"
        className="flex items-center justify-center gap-1 rounded-lg border border-vcamp-border bg-white px-2.5 py-1 text-xs font-bold text-vcamp-text select-none"
      >
        <span>{hh}:{mm}</span>
        <span className="text-vcamp-primary">{value.meridiem}</span>
      </div>

      {/* Independent Scrollable Columns: Hours, Minutes, AM/PM */}
      <div className="grid grid-cols-3 gap-1">
        <WheelColumn
          label="Hr"
          testId="clock-scroll-hour"
          items={HOURS}
          selected={value.hour12}
          formatItem={(h) => String(h).padStart(2, '0')}
          onSelect={(hour12) => onChange({ ...value, hour12 })}
        />
        <WheelColumn
          label="Min"
          testId="clock-scroll-minute"
          items={MINUTES}
          selected={value.minute}
          formatItem={(m) => String(m).padStart(2, '0')}
          onSelect={(minute) => onChange({ ...value, minute })}
        />
        <WheelColumn
          label="AM/PM"
          testId="clock-scroll-meridiem"
          items={MERIDIEMS}
          selected={value.meridiem}
          formatItem={(m) => m}
          onSelect={(meridiem) => onChange({ ...value, meridiem })}
        />
      </div>
    </div>
  );
};
