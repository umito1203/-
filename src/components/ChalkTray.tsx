import React from 'react';
import { Calendar, Download, Eraser, Printer, Search, Type } from 'lucide-react';
import { ChalkColor, WritingStyle } from '../types/board';
import { CHALK_COLORS } from '../utils/calendar';

interface ChalkTrayProps {
  activeChalk: ChalkColor;
  onSelectChalk: (color: ChalkColor) => void;
  writingStyle: WritingStyle;
  onToggleWritingStyle: () => void;
  onJumpToday: () => void;
  onOpenSearch: () => void;
  onOpenBackup: () => void;
  onOpenClear: () => void;
  onPrint: () => void;
}

const CHALK_STICKS: Array<{ id: ChalkColor; barClass: string }> = [
  { id: 'white', barClass: 'bg-[#F5F6F0] border-[#C5CBC3]' },
  { id: 'yellow', barClass: 'bg-[#F8DD74] border-[#C9AD43]' },
  { id: 'pink', barClass: 'bg-[#F59B9B] border-[#C76E6E]' },
  { id: 'blue', barClass: 'bg-[#8EC1FA] border-[#5B8FCA]' },
];

export const ChalkTray: React.FC<ChalkTrayProps> = ({
  activeChalk,
  onSelectChalk,
  writingStyle,
  onToggleWritingStyle,
  onJumpToday,
  onOpenSearch,
  onOpenBackup,
  onOpenClear,
  onPrint,
}) => {
  return (
    <div
      aria-label="チョーク受け・ツール"
      className="no-print aluminum-tray px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-3 text-[#1D2421] rounded-b-[4px]"
    >
      {/* Left: Tactile Chalk Sticks & Font Style */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="チョークの色">
          <span className="text-[11px] font-semibold tracking-wider text-[#2A332F] mr-0.5 whitespace-nowrap">
            チョーク
          </span>
          {CHALK_STICKS.map((stick) => {
            const selected = activeChalk === stick.id;
            return (
              <button
                key={stick.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectChalk(stick.id)}
                title={`${CHALK_COLORS[stick.id].label}チョーク`}
                className={`group flex items-center gap-1 px-2 py-1 rounded transition-all cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#1F3B32] text-[#F7F8F3] shadow-inner'
                    : 'bg-white/40 hover:bg-white/70 text-[#1D2421]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block w-5 h-2 rounded-[2px] border shadow-xs ${stick.barClass}`}
                />
                <span className="text-[11px] font-medium">{CHALK_COLORS[stick.id].label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline text-[#1D2421]/30" aria-hidden="true">
          |
        </span>

        {/* Writing style toggle */}
        <button
          type="button"
          onClick={onToggleWritingStyle}
          title="書体を切替（手書きチョーク風 / ゴシック）"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-white/45 hover:bg-white/75 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Type className="w-3.5 h-3.5" />
          <span>{writingStyle === 'chalk' ? '手書き風' : 'ゴシック'}</span>
        </button>

        {/* Jump to Today */}
        <button
          type="button"
          onClick={onJumpToday}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-white/45 hover:bg-white/75 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>今日</span>
        </button>
      </div>

      {/* Right: Search, Backup, Print, and Physical Chalkboard Eraser */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white/45 hover:bg-white/75 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Search className="w-3.5 h-3.5" />
          <span>検索</span>
        </button>

        <button
          type="button"
          onClick={onOpenBackup}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white/45 hover:bg-white/75 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>保存・読込</span>
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white/45 hover:bg-white/75 rounded transition-colors cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>印刷</span>
        </button>

        {/* Blackboard Eraser (黒板消し) */}
        <button
          type="button"
          onClick={onOpenClear}
          title="黒板消し（消去・リセット）"
          className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold bg-[#2E3840] hover:bg-[#1F272D] text-[#F5F6F2] rounded border-b-2 border-[#D48A3B] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <Eraser className="w-3.5 h-3.5 text-[#FCE588]" />
          <span>黒板消し</span>
        </button>
      </div>
    </div>
  );
};
