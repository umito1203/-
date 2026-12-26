import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Download, Upload, Trash2, RotateCcw } from 'lucide-react';
import { ChalkColor, MonthDayEvent, StaffroomBoardState } from '../types/board';
import {
  CHALK_COLORS,
  getHolidayName,
  getWeekdayForDay,
} from '../utils/calendar';

/* ---------------- 1. Monthly Event Day Editor Modal ---------------- */

interface DayEventModalProps {
  year: number;
  month: number;
  day: number;
  initialEvent?: MonthDayEvent;
  defaultChalk: ChalkColor;
  onSave: (day: number, event: MonthDayEvent | null) => void;
  onClose: () => void;
}

export const DayEventModal: React.FC<DayEventModalProps> = ({
  year,
  month,
  day,
  initialEvent,
  defaultChalk,
  onSave,
  onClose,
}) => {
  const weekday = getWeekdayForDay(year, month, day);
  const holidayName = getHolidayName(year, month, day);

  const [text, setText] = useState(initialEvent?.text ?? '');
  const [color, setColor] = useState<ChalkColor>(initialEvent?.color ?? defaultChalk);
  const [isHoliday, setIsHoliday] = useState<boolean>(
    initialEvent?.isHoliday ?? Boolean(holidayName)
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && !isHoliday) {
      onSave(day, null);
    } else {
      onSave(day, { text: trimmed, color, isHoliday });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${month}月${day}日の行事編集`}
        className="w-full max-w-md bg-[#1D2421] border border-[#C6BD72]/45 rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[15px] font-semibold text-[#F7F8F3]">
              {year}年{month}月{day}日（{weekday.label}）
            </h3>
            {holidayName && (
              <span className="text-[12px] text-[#FCA5A5]">{holidayName}</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1 text-white/60 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-[12px] text-[#C5CEC8] mb-1.5">
              行事内容（黒板には縦書きで表示されます）
            </label>
            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="例：職員会議、実力テスト、避難訓練"
              className="w-full px-3 py-2 bg-[#131816] border border-white/15 focus:border-[#FCE588] rounded text-[14px] text-[#F7F8F3] outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="block text-[12px] text-[#C5CEC8] mb-1.5">チョーク色</span>
              <div className="flex items-center gap-1.5">
                {(['white', 'yellow', 'pink', 'blue'] as ChalkColor[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`px-2.5 py-1 text-[12px] rounded border transition-colors cursor-pointer ${
                      color === c
                        ? 'bg-[#213E34] border-[#FCE588] text-white'
                        : 'bg-[#131816] border-white/15 text-white/70 hover:text-white'
                    }`}
                  >
                    {CHALK_COLORS[c].label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-[#E6ECE8] cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={isHoliday}
                onChange={(e) => setIsHoliday(e.target.checked)}
                className="accent-[#FCA5A5] w-4 h-4"
              />
              <span>休日・休業日扱い</span>
            </label>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onSave(day, null);
                onClose();
              }}
              className="px-3 py-1.5 text-[12px] text-[#FCA5A5] hover:bg-[#FCA5A5]/10 rounded transition-colors cursor-pointer"
            >
              この日の行事を消す
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-[12px] text-[#C5CEC8] hover:text-white rounded cursor-pointer"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-[12px] font-semibold bg-[#FCE588] hover:bg-[#FDEBA2] text-[#141716] rounded transition-colors cursor-pointer"
              >
                黒板に書く
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------------- 2. Full-Board Search Modal ---------------- */

interface SearchModalProps {
  state: StaffroomBoardState;
  onJumpToDate: (dateKey: string) => void;
  onJumpToMonth: (year: number, month: number, day: number) => void;
  onClose: () => void;
}

interface SearchHit {
  category: string;
  label: string;
  detail: string;
  onSelect: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  state,
  onJumpToDate,
  onJumpToMonth,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const q = query.trim().toLowerCase();
  const hits: SearchHit[] = [];

  if (q) {
    // Search daily boards
    Object.entries(state.dailyByDate).forEach(([dateKey, d]) => {
      if (d.dutyTeacher.toLowerCase().includes(q)) {
        hits.push({
          category: '日直',
          label: dateKey,
          detail: d.dutyTeacher,
          onSelect: () => {
            onJumpToDate(dateKey);
            onClose();
          },
        });
      }
      const listGroups: Array<[string, typeof d.studentNotices]> = [
        ['生徒連絡事項', d.studentNotices],
        ['職員連絡事項', d.staffNotices],
        ['明日の予定', d.tomorrowPlans],
      ];
      listGroups.forEach(([title, list]) => {
        list.forEach((item) => {
          if (item.text.toLowerCase().includes(q)) {
            hits.push({
              category: title,
              label: dateKey,
              detail: item.text,
              onSelect: () => {
                onJumpToDate(dateKey);
                onClose();
              },
            });
          }
        });
      });
      d.businessTrips.forEach((trip) => {
        const joined = `${trip.name} ${trip.datetime} ${trip.location} ${trip.purpose}`;
        if (joined.trim() && joined.toLowerCase().includes(q)) {
          hits.push({
            category: '出張予定',
            label: dateKey,
            detail: `${trip.name} / ${trip.datetime} / ${trip.location} / ${trip.purpose}`,
            onSelect: () => {
              onJumpToDate(dateKey);
              onClose();
            },
          });
        }
      });
    });

    // Search monthly calendars
    Object.entries(state.monthlyByKey).forEach(([monthKey, events]) => {
      const [yStr, mStr] = monthKey.split('-');
      const y = Number(yStr);
      const m = Number(mStr);
      Object.entries(events).forEach(([dayStr, ev]) => {
        if (ev.text.toLowerCase().includes(q)) {
          hits.push({
            category: '月行事予定表',
            label: `${y}年${m}月${dayStr}日`,
            detail: ev.text,
            onSelect: () => {
              onJumpToMonth(y, m, Number(dayStr));
              onClose();
            },
          });
        }
      });
    });

    // Search standing notices
    const standingGroups: Array<[string, typeof state.standing.recruitment]> = [
      ['募集関係', state.standing.recruitment],
      ['施設利用', state.standing.facilityUsage],
      ['諸連絡', state.standing.generalNotices],
    ];
    standingGroups.forEach(([title, list]) => {
      list.forEach((item) => {
        if (item.text.toLowerCase().includes(q)) {
          hits.push({
            category: title,
            label: '常設欄',
            detail: item.text,
            onSelect: onClose,
          });
        }
      });
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 p-4 pt-16"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="黒板内を検索"
        className="w-full max-w-lg bg-[#1D2421] border border-[#C6BD72]/45 rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
          <Search className="w-4 h-4 text-[#FCE588] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="連絡事項・月行事・出張予定・職員名で検索..."
            className="flex-1 bg-transparent text-[14px] text-[#F7F8F3] placeholder:text-white/40 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1 text-white/60 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto board-scroll p-2">
          {!q ? (
            <p className="py-8 text-center text-[13px] text-white/50">
              キーワードを入力すると、全日付の連絡・月行事・出張予定から横断検索します。
            </p>
          ) : hits.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-white/50">
              「{query}」に一致する項目はありません。
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {hits.map((hit, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={hit.onSelect}
                    className="w-full text-left px-3 py-2.5 hover:bg-white/[0.06] rounded transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[11px] text-[#C6BD72]">
                      <span>{hit.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{hit.label}</span>
                    </div>
                    <p className="text-[13px] text-[#F7F8F3] mt-0.5 truncate">{hit.detail}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- 3. Backup Export / Import Modal ---------------- */

interface BackupModalProps {
  state: StaffroomBoardState;
  onImportState: (next: StaffroomBoardState) => void;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  state,
  onImportState,
  onClose,
}) => {
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shokuinshitsu-kokuban-${state.activeDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StaffroomBoardState;
        if (!parsed || typeof parsed !== 'object' || !parsed.standing || !parsed.dailyByDate) {
          setError('予定黒板のバックアップファイル形式ではありません。');
          return;
        }
        onImportState(parsed);
        onClose();
      } catch {
        setError('JSONファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="データの保存と読み込み"
        className="w-full max-w-md bg-[#1D2421] border border-[#C6BD72]/45 rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h3 className="text-[15px] font-semibold text-[#F7F8F3]">データの保存・読み込み</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1 text-white/60 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-[13px] text-[#C5CEC8] leading-relaxed">
            入力内容は自動的にこのブラウザに保存されます。別端末への移行やバックアップには JSON ファイルの書き出し・読み込みをご利用ください。
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#213E34] hover:bg-[#2A4D41] border border-[#C6BD72]/50 text-[#F7F8F3] rounded transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#FCE588]" />
              <span>JSON書き出し</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#141816] hover:bg-white/10 border border-white/15 text-[#F7F8F3] rounded transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#93C5FD]" />
              <span>JSON読み込み</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {error && <p className="text-[12px] text-[#FCA5A5]">{error}</p>}
        </div>
      </div>
    </div>
  );
};

/* ---------------- 4. Clear / Reset Chalkboard Modal ---------------- */

interface ClearModalProps {
  activeDate: string;
  calendarMonth: number;
  onClearToday: () => void;
  onClearMonth: () => void;
  onClearAll: () => void;
  onLoadSample: () => void;
  onClose: () => void;
}

export const ClearModal: React.FC<ClearModalProps> = ({
  activeDate,
  calendarMonth,
  onClearToday,
  onClearMonth,
  onClearAll,
  onLoadSample,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="黒板消しメニュー"
        className="w-full max-w-md bg-[#1D2421] border border-[#C6BD72]/45 rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h3 className="text-[15px] font-semibold text-[#F7F8F3]">黒板消し（消去・リセット）</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1 text-white/60 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClearToday();
              onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-left bg-[#141816] hover:bg-white/10 border border-white/10 rounded transition-colors cursor-pointer"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F7F8F3]">
                表示中の日付（{activeDate}）の記入を消す
              </div>
              <div className="text-[11px] text-white/50">
                日直・生徒/職員連絡・明日の予定・出張予定・出欠のみ白紙にします
              </div>
            </div>
            <Trash2 className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClearMonth();
              onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-left bg-[#141816] hover:bg-white/10 border border-white/10 rounded transition-colors cursor-pointer"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F7F8F3]">
                {calendarMonth}月の月行事予定表を消す
              </div>
              <div className="text-[11px] text-white/50">
                表示中の月の行事をすべて消去します
              </div>
            </div>
            <Trash2 className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClearAll();
              onClose();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-left bg-[#141816] hover:bg-[#FCA5A5]/10 border border-[#FCA5A5]/25 rounded transition-colors cursor-pointer"
          >
            <div>
              <div className="text-[13px] font-medium text-[#FCA5A5]">
                黒板全体をまっさらにする
              </div>
              <div className="text-[11px] text-white/50">
                常設欄・授業日数・学年人数表も含めてすべて白紙にします
              </div>
            </div>
            <Trash2 className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          </button>

          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onLoadSample();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2 text-[12px] font-medium text-[#FCE588] hover:bg-[#FCE588]/10 rounded transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>サンプル記入例を読み込み直す</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
