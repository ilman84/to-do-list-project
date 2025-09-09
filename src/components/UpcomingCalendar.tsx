import React, { useEffect, useState } from 'react';

interface UpcomingCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelect: (dateStr: string) => void;
  theme?: 'dark' | 'light';
}

function formatDateYmd(date: Date): string {
  // Local YYYY-MM-DD (avoid UTC shifts)
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const UpcomingCalendar: React.FC<UpcomingCalendarProps> = ({
  selectedDate,
  onSelect,
  theme = 'dark',
}) => {
  // Responsive: show 5 days on small screens (e.g., 393px), 8 days on larger
  const [daysCount, setDaysCount] = useState(8);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 400px)');
    const update = () => setDaysCount(mq.matches ? 5 : 8);
    update();
    mq.addEventListener
      ? mq.addEventListener('change', update)
      : mq.addListener(update);
    return () => {
      mq.removeEventListener
        ? mq.removeEventListener('change', update)
        : mq.removeListener(update);
    };
  }, []);

  // Calculate days centered around the selected date
  const selectedDateObj = new Date(selectedDate);
  const startOffset = Math.floor((daysCount - 1) / 2);
  const startDate = new Date(selectedDateObj);
  startDate.setDate(selectedDateObj.getDate() - startOffset);

  const days = Array.from({ length: daysCount }).map((_, idx) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + idx);
    return d;
  });

  return (
    <div className='w-full pt-1'>
      <div className='relative px-1'>
        <div className='flex items-end justify-between gap-2 md:gap-3'>
          {days.map((d) => {
            const ymd = formatDateYmd(d);
            const isSelected = ymd === selectedDate;
            const dayLabel = d
              .toLocaleDateString('en-US', { weekday: 'short' })
              .replace('.', '');
            const dateNum = d.getDate();

            return (
              <button
                key={ymd}
                onClick={() => onSelect(ymd)}
                className='relative flex flex-col items-center justify-center px-1'
              >
                <span className='flex items-center gap-2 md:gap-1'>
                  <span
                    className={
                      'text-[14px] leading-[18px] ' +
                      (isSelected
                        ? theme === 'light'
                          ? 'text-black'
                          : 'text-white'
                        : theme === 'light'
                        ? 'text-black'
                        : 'text-[#a4a7ae]')
                    }
                  >
                    {dayLabel}
                  </span>
                  <span
                    className={
                      'text-[14px] leading-[18px] px-2 md:px-[6px] py-[2px] rounded-full ' +
                      (isSelected
                        ? 'bg-[#0c4bca] text-white'
                        : theme === 'light'
                        ? 'bg-transparent text-black'
                        : 'bg-transparent text-[#fdfdfd]')
                    }
                  >
                    {dateNum}
                  </span>
                </span>
                {isSelected && (
                  <div className='absolute -bottom-[1px] left-1 right-1 h-[2px] bg-[#0c4bca]' />
                )}
              </button>
            );
          })}
        </div>
        {/* baseline under entire calendar */}
        <div
          className={`absolute bottom-0 left-0 right-0 h-[2px] ${
            theme === 'light' ? 'bg-black' : 'bg-[#181d27]'
          }`}
        />
      </div>
    </div>
  );
};

export default UpcomingCalendar;
