import React from 'react';
import { Monitor } from 'lucide-react';
import { BoardFocusPanel } from '../types/board';

interface TopBarProps {
  focusPanel: BoardFocusPanel;
  onChangeFocusPanel: (panel: BoardFocusPanel) => void;
  onEnterDisplayMode: () => void;
}

const NAV_TABS: Array<{ id: BoardFocusPanel; label: string }> = [
  { id: 'all', label: '全体表示' },
  { id: 'left-top', label: '連絡事項' },
  { id: 'left-bottom', label: '募集・明日' },
  { id: 'right-top', label: '月行事予定' },
  { id: 'right-bottom', label: '出張・出欠' },
];

export const TopBar: React.FC<TopBarProps> = ({
  focusPanel,
  onChangeFocusPanel,
  onEnterDisplayMode,
}) => {
  return (
    <header className="no-print h-12 bg-[#141716] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-8 shrink-0">
      {/* Zone 1: Single-element Brand Wordmark */}
      <span className="text-[15px] font-semibold tracking-wider text-[#F2F4EE] whitespace-nowrap shrink-0">
        職員室 予定黒板
      </span>

      {/* Zone 2: 5 Single-line Navigation Links */}
      <nav
        aria-label="黒板セクション切替"
        className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar"
      >
        {NAV_TABS.map((tab) => {
          const isActive = focusPanel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeFocusPanel(tab.id)}
              className={`relative py-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#FCE588]'
                  : 'text-[#B9C2BC] hover:text-[#F2F4EE]'
              }`}
            >
              {tab.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FCE588]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onEnterDisplayMode}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium text-[#141716] bg-[#E8ECE6] hover:bg-white rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>掲示モード</span>
        </button>
      </div>
    </header>
  );
};
