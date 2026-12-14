'use client';

import { useState } from 'react';
import { Popover } from '@headlessui/react';
import { ClockIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import TimeView from './TimeView';
import { formatTimeString, parseTimeString } from './utils';
import { pickerInput as timeInput, placeholderText } from '@/components/DatePicker/pickerStyles';

interface TimePickerProps {
  value: string; // 'HH:mm'，空字串代表未選擇
  onChange: (time: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
}

const timePickerContainer = css({
  position: 'relative',
  width: '100%',
});

const timeDisplay = css({
  color: 'color.text.primary',
  fontVariantNumeric: 'tabular-nums',
});

const popoverPanel = css({
  position: 'absolute',
  top: '100%',
  left: '0',
  right: '0',
  zIndex: '50',
  marginTop: '1',
  background: 'color.background.primary',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  boxShadow: 'shadow.lg',
  padding: '3',
  minWidth: '200px',
  maxWidth: '100vw',
  '@media (max-width: 410px)': {
    left: '-2',
    right: '-2',
    padding: '2',
  },
});

export default function TimePicker({
  value,
  onChange,
  placeholder = '選擇時間',
  disabled = false,
  error = false,
}: TimePickerProps) {
  const [prevValue, setPrevValue] = useState(value);
  const [hour, setHour] = useState(() => parseTimeString(value).hour);
  const [minute, setMinute] = useState(() => parseTimeString(value).minute);

  // render 期間依 value prop 調整 state（比照 DatePicker 的 prevValue pattern），
  // 用 prevValue 守衛避免無窮迴圈，省去多一次 useEffect + re-render
  if (prevValue !== value) {
    setPrevValue(value);
    const next = parseTimeString(value);
    setHour(next.hour);
    setMinute(next.minute);
  }

  const handleSelectHour = (h: string) => {
    const newMinute = minute || '00';
    setHour(h);
    setMinute(newMinute);
    onChange(formatTimeString(h, newMinute));
  };

  const handleSelectMinute = (m: string) => {
    const newHour = hour || '00';
    setHour(newHour);
    setMinute(m);
    onChange(formatTimeString(newHour, m));
  };

  return (
    <div className={timePickerContainer}>
      <Popover>
        <Popover.Button
          className={timeInput({ error, disabled })}
          type="button"
          aria-label="選擇時間"
          aria-invalid={error}
          disabled={disabled}
        >
          <div>
            {value ? (
              <span className={timeDisplay}>{value}</span>
            ) : (
              <span className={placeholderText}>{placeholder}</span>
            )}
          </div>
          <ClockIcon
            width={18}
            height={18}
            color="var(--color-text-secondary)"
            aria-hidden="true"
          />
        </Popover.Button>

        <Popover.Panel className={popoverPanel}>
          <TimeView
            hour={hour}
            minute={minute}
            onSelectHour={handleSelectHour}
            onSelectMinute={handleSelectMinute}
          />
        </Popover.Panel>
      </Popover>
    </div>
  );
}
