import React from 'react';
import { Maximize2, Minimize2, ArrowRightCircle } from 'lucide-react';
import { ChalkColor, DailyBoardData, StandingBoardData, WritingStyle } from '../types/board';
import { ChalkNoteList } from './ChalkNoteList';

interface LeftBottomPanelProps {
  dailyData: DailyBoardData;
  standingData: StandingBoardData;
  onUpdateDaily: (updater: (prev: DailyBoardData) => DailyBoardData) => void;
  onUpdateStanding: (updater: (prev: StandingBoardData) => StandingBoardData) => void;
  onCarryTomorrowToNextDay: () => void;
  activeChalk: ChalkColor;
  writingStyle: WritingStyle;
  isZoomed: boolean;
  onToggleZoom: () => void;
}

export const LeftBottomPanel: React.FC<LeftBottomPanelProps> = ({
  dailyData,
  standingData,
  onUpdateDaily,
  onUpdateStanding,
  onCarryTomorrowToNextDay,
  activeChalk,
  writingStyle,
  isZoomed,
  onToggleZoom,
}) => {
  return (
    <section
      aria-label="募集関係・施設利用・明日の予定"
      className="relative flex flex-col h-full min-h-0 chalkboard-surface select-none"
    >
      {/* Zoom button */}
      <button
        type="button"
        onClick={onToggleZoom}
        title={isZoomed ? '全体表示に戻す' : 'この黒板を拡大編集'}
        aria-label={isZoomed ? '全体表示に戻す' : '左下の黒板を拡大'}
        className="no-print absolute top-1.5 right-1.5 z-10 p-1 rounded text-white/45 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        {isZoomed ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
      </button>

      {/* Two equal columns matching photo: Left (募集関係 / 施設利用) | Right (明日の予定) */}
      <div className="grid grid-cols-2 flex-1 min-h-0 divide-x divide-[#C6BD72]/65">
        {/* Left Column: split horizontally into 募集関係 (upper) and 施設利用 (lower) */}
        <div className="grid grid-rows-2 min-h-0 divide-y divide-[#C6BD72]/65">
          {/* Upper: 募集関係 */}
          <div className="flex flex-col min-h-0">
            <div className="py-1 text-center border-b border-[#C6BD72]/55 shrink-0">
              <h2 className="text-[#EDF1E7] font-semibold tracking-[0.35em] text-[13px] sm:text-[14px]">
                募集関係
              </h2>
            </div>
            <ChalkNoteList
              items={standingData.recruitment}
              onChange={(recruitment) =>
                onUpdateStanding((prev) => ({ ...prev, recruitment }))
              }
              activeChalk={activeChalk}
              writingStyle={writingStyle}
              placeholder="入試・募集関係を記入..."
              compact
              isZoomed={isZoomed}
            />
          </div>

          {/* Lower: 施設利用 */}
          <div className="flex flex-col min-h-0">
            <div className="py-1 text-center shrink-0">
              <h2 className="text-[#EDF1E7] font-semibold tracking-[0.35em] text-[13px] sm:text-[14px]">
                施設利用
              </h2>
            </div>
            <ChalkNoteList
              items={standingData.facilityUsage}
              onChange={(facilityUsage) =>
                onUpdateStanding((prev) => ({ ...prev, facilityUsage }))
              }
              activeChalk={activeChalk}
              writingStyle={writingStyle}
              placeholder="体育館・特別教室の利用予定..."
              compact
              isZoomed={isZoomed}
            />
          </div>
        </div>

        {/* Right Column: 明日の予定 */}
        <div className="flex flex-col min-h-0">
          <div className="relative py-1 text-center border-b border-[#C6BD72]/55 shrink-0">
            <h2 className="text-[#EDF1E7] font-semibold tracking-[0.35em] text-[13px] sm:text-[14px]">
              明日の予定
            </h2>
            {dailyData.tomorrowPlans.length > 0 && (
              <button
                type="button"
                onClick={onCarryTomorrowToNextDay}
                title="明日の予定を翌日の連絡欄へ転記して翌日を表示"
                className="no-print absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] text-[#FCE588]/75 hover:text-[#FCE588] px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowRightCircle className="w-3 h-3" />
                <span className="hidden xl:inline">翌日へ転記</span>
              </button>
            )}
          </div>
          <ChalkNoteList
            items={dailyData.tomorrowPlans}
            onChange={(tomorrowPlans) =>
              onUpdateDaily((prev) => ({ ...prev, tomorrowPlans }))
            }
            activeChalk={activeChalk}
            writingStyle={writingStyle}
            placeholder="明日の予定を記入..."
            isZoomed={isZoomed}
          />
        </div>
      </div>
    </section>
  );
};
