import React from 'react';
import { Maximize2, Minimize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { ChalkColor, DailyBoardData, WritingStyle } from '../types/board';
import { parseDateKey } from '../utils/calendar';
import { ChalkNoteList } from './ChalkNoteList';

interface LeftTopPanelProps {
  activeDate: string;
  onShiftDate: (delta: number) => void;
  onSelectDate: (dateKey: string) => void;
  dailyData: DailyBoardData;
  onUpdateDaily: (updater: (prev: DailyBoardData) => DailyBoardData) => void;
  activeChalk: ChalkColor;
  writingStyle: WritingStyle;
  isZoomed: boolean;
  onToggleZoom: () => void;
}

export const LeftTopPanel: React.FC<LeftTopPanelProps> = ({
  activeDate,
  onShiftDate,
  onSelectDate,
  dailyData,
  onUpdateDaily,
  activeChalk,
  writingStyle,
  isZoomed,
  onToggleZoom,
}) => {
  const { month, day, weekdayIndex, weekdayJa } = parseDateKey(activeDate);
  const fontClass = writingStyle === 'chalk' ? 'font-chalk' : 'font-gothic';

  const weekdayColor =
    weekdayIndex === 0
      ? 'text-[#FCA5A5]'
      : weekdayIndex === 6
      ? 'text-[#93C5FD]'
      : 'text-[#F7F8F3]';

  return (
    <section
      aria-label="日付・日直・生徒連絡事項・職員連絡事項"
      className="relative flex flex-col h-full min-h-0 chalkboard-surface select-none"
    >
      {/* Zoom button */}
      <button
        type="button"
        onClick={onToggleZoom}
        title={isZoomed ? '全体表示に戻す' : 'この黒板を拡大編集'}
        aria-label={isZoomed ? '全体表示に戻す' : '左上の黒板を拡大'}
        className="no-print absolute top-1.5 right-1.5 z-10 p-1 rounded text-white/45 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        {isZoomed ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
      </button>

      {/* Top Date & 日直 Header Strip (Exact match to photo: 月 日 曜日 日直) */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[#C6BD72]/70 pr-8">
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1">
          {/* Date Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onShiftDate(-1)}
              title="前日へ"
              aria-label="前日へ"
              className="no-print p-0.5 text-[#C6BD72]/70 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <label className="relative flex items-baseline gap-1 cursor-pointer group">
              <input
                type="date"
                value={activeDate}
                onChange={(e) => {
                  if (e.target.value) onSelectDate(e.target.value);
                }}
                aria-label="日付を変更"
                className="sr-only"
              />
              <span
                className={`font-mono-num font-semibold text-[#F7F8F3] group-hover:text-[#FCE588] transition-colors ${
                  isZoomed ? 'text-xl' : 'text-[16px]'
                }`}
              >
                {month}
              </span>
              <span className="text-[#EDF1E7] text-[13px] font-medium tracking-widest">月</span>
              <span
                className={`font-mono-num font-semibold text-[#F7F8F3] group-hover:text-[#FCE588] transition-colors ml-1 ${
                  isZoomed ? 'text-xl' : 'text-[16px]'
                }`}
              >
                {day}
              </span>
              <span className="text-[#EDF1E7] text-[13px] font-medium tracking-widest">日</span>
              <span
                className={`font-semibold ml-1.5 ${weekdayColor} ${
                  isZoomed ? 'text-lg' : 'text-[15px]'
                }`}
              >
                {weekdayJa}
              </span>
              <span className="text-[#EDF1E7] text-[13px] font-medium tracking-wider">曜日</span>
            </label>

            <button
              type="button"
              onClick={() => onShiftDate(1)}
              title="翌日へ"
              aria-label="翌日へ"
              className="no-print p-0.5 text-[#C6BD72]/70 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 日直 */}
          <div className="flex items-baseline gap-2 ml-2">
            <span className="text-[#EDF1E7] text-[13px] font-medium tracking-[0.2em] whitespace-nowrap">
              日直
            </span>
            <input
              type="text"
              value={dailyData.dutyTeacher}
              onChange={(e) =>
                onUpdateDaily((prev) => ({ ...prev, dutyTeacher: e.target.value }))
              }
              placeholder="担当者名"
              aria-label="日直担当者"
              className={`bg-transparent border-b border-[#C6BD72]/35 focus:border-[#FCE588] outline-none px-1.5 py-0 text-[#FCE588] placeholder:text-white/25 w-28 sm:w-36 transition-colors ${fontClass} ${
                isZoomed ? 'text-base' : 'text-[14px]'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Two equal columns: 生徒連絡事項 | 職員連絡事項 */}
      <div className="grid grid-cols-2 flex-1 min-h-0 divide-x divide-[#C6BD72]/65">
        {/* Left: 生徒連絡事項 */}
        <div className="flex flex-col min-h-0">
          <div className="py-1 text-center shrink-0">
            <h2 className="text-[#EDF1E7] font-semibold tracking-[0.22em] text-[13px] sm:text-[14px]">
              生徒連絡事項
            </h2>
          </div>
          <ChalkNoteList
            items={dailyData.studentNotices}
            onChange={(studentNotices) =>
              onUpdateDaily((prev) => ({ ...prev, studentNotices }))
            }
            activeChalk={activeChalk}
            writingStyle={writingStyle}
            placeholder="生徒への連絡を記入..."
            isZoomed={isZoomed}
          />
        </div>

        {/* Right: 職員連絡事項 */}
        <div className="flex flex-col min-h-0">
          <div className="py-1 text-center shrink-0">
            <h2 className="text-[#EDF1E7] font-semibold tracking-[0.22em] text-[13px] sm:text-[14px]">
              職員連絡事項
            </h2>
          </div>
          <ChalkNoteList
            items={dailyData.staffNotices}
            onChange={(staffNotices) =>
              onUpdateDaily((prev) => ({ ...prev, staffNotices }))
            }
            activeChalk={activeChalk}
            writingStyle={writingStyle}
            placeholder="職員への連絡を記入..."
            isZoomed={isZoomed}
          />
        </div>
      </div>
    </section>
  );
};
