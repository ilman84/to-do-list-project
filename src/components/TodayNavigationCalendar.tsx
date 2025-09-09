import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TodayNavigationCalendarProps {
  currentDate: string; // YYYY-MM-DD
  onDateChange: (date: string) => void;
  theme?: 'dark' | 'light';
}

function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const TodayNavigationCalendar: React.FC<
  TodayNavigationCalendarProps
> = ({ currentDate, onDateChange, theme = 'dark' }) => {
  const handlePrevious = () => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() - 1);
    onDateChange(formatDateYmd(date));
  };

  const handleNext = () => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + 1);
    onDateChange(formatDateYmd(date));
  };

  const formatDisplayDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const isToday = formatDateYmd(today) === dateStr;

    if (isToday) {
      return 'Today';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div
      className={`flex items-center justify-between gap-1 md:gap-2 px-2 md:px-3 h-[36px] md:h-[40px] rounded-[12px] border w-[127px] min-w-[127px] max-w-[127px] flex-shrink-0 overflow-visible ${
        theme === 'light'
          ? 'bg-white border-black'
          : 'bg-[#0a0d12] border-[#181d27]'
      }`}
    >
      <button
        onClick={handlePrevious}
        aria-label='Previous day'
        className={`w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded transition-colors ${
          theme === 'light'
            ? 'text-[#667085] hover:text-black'
            : 'text-[#a4a7ae] hover:text-[#fdfdfd]'
        }`}
      >
        <ChevronLeft className='w-4 h-4 md:w-5 md:h-5' />
      </button>

      <span
        className={`text-[12px] md:text-[14px] font-medium whitespace-nowrap ${
          theme === 'light' ? 'text-black' : 'text-[#fdfdfd]'
        }`}
      >
        {formatDisplayDate(currentDate)}
      </span>

      <button
        onClick={handleNext}
        aria-label='Next day'
        className={`w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded transition-colors ${
          theme === 'light'
            ? 'text-black hover:text-black'
            : 'text-[#fdfdfd] hover:text-[#fdfdfd]'
        }`}
      >
        <ChevronRight className='w-4 h-4 md:w-5 md:h-5' />
      </button>
    </div>
  );
};

export default TodayNavigationCalendar;
