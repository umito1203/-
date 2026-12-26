import React from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { MonthlyEventsMap, WritingStyle } from '../types/board';
import {
  CHALK_COLORS,
  getDaysInMonth,
  getHolidayName,
  getWeekdayForDay,
  parseDateKey,
} from '../utils/calendar';

interface MonthlySchedulePanelProps {
  year: number;
  month: number;
  activeDate: string;
  events: MonthlyEventsMap;
  writingStyle: WritingStyle;
  onChangeMonth: (delta: number) => void;
  onSelectDay: (day: number) => void;
  isZoomed: boolean;
  onToggleZoom: () => void;
}

// 31 down to 1 (Japanese right-to-left school calendar order, matching the physical chalkboard)
const DAY_COLUMNS = Array.from({ length: 31 }, (_, i) => 31 - i);

export const MonthlySchedulePanel: React.FC<MonthlySchedulePanelProps> = ({
  year,
  month,
  activeDate,
  events,
  writingStyle,
  onChangeMonth,
  onSelectDay,
  isZoomed,
  onToggleZoom,
}) => {
  const daysInMonth = getDaysInMonth(year, month);
  const activeParsed = parseDateKey(activeDate);
  const isCurrentMonthActive =
    activeParsed.year === year && activeParsed.month === month;
  const fontClass = writingStyle === 'chalk' ? 'font-chalk' : 'font-gothic';

  return (
    <section
      aria-label="月行事予定表"
      className="relative flex flex-col h-full min-h-0 chalkboard-surface select-none"
    >
      {/* Subtle floating controls in top-left corner of calendar (hidden in print) */}
      <div className="no-print absolute top-1 left-1.5 z-20 flex items-center gap-1 bg-[#1B352C]/90 border border-[#C6BD72]/45 rounded px-1.5 py-0.5 shadow-sm">
        <button
          type="button"
          onClick={() => onChangeMonth(-1)}
          title="前月へ"
          aria-label="前月へ"
          className="p-0.5 text-[#EDF1E7]/75 hover:text-[#FCE588] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono-num text-[11px] font-medium text-[#FCE588] px-1 whitespace-nowrap">
          {year}年{month}月
        </span>
        <button
          type="button"
          onClick={() => onChangeMonth(1)}
          title="翌月へ"
          aria-label="翌月へ"
          className="p-0.5 text-[#EDF1E7]/75 hover:text-[#FCE588] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggleZoom}
          title={isZoomed ? '全体表示に戻す' : '月行事予定表を拡大'}
          aria-label={isZoomed ? '全体表示に戻す' : '月行事予定表を拡大'}
          className="ml-0.5 p-0.5 text-white/55 hover:text-white transition-colors cursor-pointer"
        >
          {isZoomed ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
        </button>
      </div>

      {/* Scroll wrapper for narrower screens while staying full-width on 1440px desktop */}
      <div className="flex-1 min-h-0 overflow-x-auto board-scroll flex">
        <div className="flex flex-1 min-w-[660px] h-full">
          {/* 31 Day Columns (31 on far left ... 1 next to label column) */}
          <div
            className="grid flex-1 h-full border-r border-[#C6BD72]/70"
            style={{ gridTemplateColumns: 'repeat(31, minmax(0, 1fr))' }}
          >
            {DAY_COLUMNS.map((dayNum) => {
              const isValidDay = dayNum <= daysInMonth;
              const weekday = isValidDay ? getWeekdayForDay(year, month, dayNum) : null;
              const holidayName = isValidDay ? getHolidayName(year, month, dayNum) : undefined;
              const dayEvent = events[String(dayNum)];
              const isTodayCol = isCurrentMonthActive && activeParsed.day === dayNum;
              const isSundayOrHoliday =
                (weekday && weekday.index === 0) || Boolean(holidayName) || Boolean(dayEvent?.isHoliday);
              const isSaturday = weekday && weekday.index === 6 && !isSundayOrHoliday;

              const dayNumColor = !isValidDay
                ? 'text-white/20'
                : isSundayOrHoliday
                ? 'text-[#FCA5A5]'
                : isSaturday
                ? 'text-[#93C5FD]'
                : 'text-[#EDF1E7]';

              const eventText = dayEvent?.text || (holidayName ? holidayName : '');
              const eventColorClass = dayEvent?.text
                ? CHALK_COLORS[dayEvent.color].textClass
                : holidayName
                ? 'text-[#FCA5A5]/90'
                : 'text-[#F7F8F3]';

              return (
                <button
                  key={dayNum}
                  type="button"
                  disabled={!isValidDay}
                  onClick={() => isValidDay && onSelectDay(dayNum)}
                  title={
                    isValidDay
                      ? `${month}月${dayNum}日(${weekday?.label ?? ''})${eventText ? `: ${eventText}` : ' — クリックして行事を記入'}`
                      : `${month}月には存在しない日付`
                  }
                  className={`group flex flex-col h-full border-r border-[#C6BD72]/45 last:border-r-0 text-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#FCE588] ${
                    !isValidDay
                      ? 'bg-black/15 cursor-default'
                      : isTodayCol
                      ? 'bg-[#FCE588]/14 hover:bg-[#FCE588]/22 cursor-pointer'
                      : 'hover:bg-white/[0.07] cursor-pointer'
                  }`}
                >
                  {/* Row 1: Date Number */}
                  <div
                    className={`h-6 flex items-center justify-center border-b border-[#C6BD72]/55 font-mono-num shrink-0 ${
                      isZoomed ? 'text-[12px]' : 'text-[10px]'
                    } font-medium ${dayNumColor} ${isTodayCol ? 'underline decoration-[#FCE588]' : ''}`}
                  >
                    {dayNum}
                  </div>

                  {/* Row 2: Weekday */}
                  <div
                    className={`h-5 flex items-center justify-center border-b border-[#C6BD72]/70 shrink-0 ${
                      isZoomed ? 'text-[11px]' : 'text-[10px]'
                    } ${dayNumColor}`}
                  >
                    {weekday ? weekday.label : ''}
                  </div>

                  {/* Main Body: Vertical Event Text */}
                  <div className="flex-1 min-h-0 w-full flex justify-center pt-1.5 pb-1 overflow-hidden">
                    {eventText ? (
                      <span
                        className={`vertical-rl ${fontClass} ${eventColorClass} ${
                          isZoomed ? 'text-[14px] tracking-wider' : 'text-[11px] leading-none tracking-[0.06em]'
                        } whitespace-pre-wrap break-all overflow-hidden max-h-full`}
                      >
                        {eventText}
                      </span>
                    ) : (
                      isValidDay && (
                        <span className="no-print opacity-0 group-hover:opacity-40 text-[10px] text-[#FCE588] mt-1">
                          +
                        </span>
                      )
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Label Column: 日 / 曜 / 行事 */}
          <div className="w-6 sm:w-7 flex flex-col h-full border-r border-[#C6BD72]/65 shrink-0 text-[#EDF1E7]">
            <div className="h-6 flex items-center justify-center border-b border-[#C6BD72]/55 text-[11px] font-medium shrink-0">
              日
            </div>
            <div className="h-5 flex items-center justify-center border-b border-[#C6BD72]/70 text-[11px] font-medium shrink-0">
              曜
            </div>
            <div className="flex-1 flex flex-col items-center justify-evenly py-6 text-[11px] font-medium">
              <span>行</span>
              <span>事</span>
            </div>
          </div>

          {/* Far Right Vertical Title Strip: 月行事予定表 */}
          <div className="w-7 sm:w-8 flex flex-col items-center justify-center shrink-0 px-0.5 text-[#EDF1E7]">
            <span className="font-mono-num text-[11px] text-[#FCE588] font-semibold mb-1.5">
              {month}
            </span>
            <h2 className="vertical-rl text-[13px] sm:text-[14px] font-semibold tracking-[0.38em] text-[#EDF1E7]">
              月行事予定表
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
};
