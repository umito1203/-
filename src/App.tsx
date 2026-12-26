import { useState, useEffect, useCallback } from 'react';
import { Minimize2 } from 'lucide-react';
import {
  BoardFocusPanel,
  ChalkColor,
  DailyBoardData,
  MonthDayEvent,
  StaffroomBoardState,
  StandingBoardData,
} from './types/board';
import {
  createEmptyDailyData,
  createEmptyStandingData,
  createSampleBoardState,
  loadBoardState,
  saveBoardState,
} from './data/defaultData';
import {
  createId,
  formatDateKey,
  formatMonthKey,
  parseDateKey,
  shiftDateKey,
} from './utils/calendar';
import { TopBar } from './components/TopBar';
import { ChalkTray } from './components/ChalkTray';
import { LeftTopPanel } from './components/LeftTopPanel';
import { LeftBottomPanel } from './components/LeftBottomPanel';
import { MonthlySchedulePanel } from './components/MonthlySchedulePanel';
import { RightBottomPanel } from './components/RightBottomPanel';
import {
  BackupModal,
  ClearModal,
  DayEventModal,
  SearchModal,
} from './components/Modals';

export default function App() {
  const [state, setState] = useState<StaffroomBoardState>(() => loadBoardState());
  const [focusPanel, setFocusPanel] = useState<BoardFocusPanel>('all');
  const [displayMode, setDisplayMode] = useState(false);

  // Modals
  const [editingMonthDay, setEditingMonthDay] = useState<number | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Persist to localStorage automatically
  useEffect(() => {
    saveBoardState(state);
  }, [state]);

  // ESC key exits display mode or panel zoom
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingMonthDay !== null) {
          setEditingMonthDay(null);
        } else if (showSearch) {
          setShowSearch(false);
        } else if (showBackup) {
          setShowBackup(false);
        } else if (showClear) {
          setShowClear(false);
        } else if (displayMode) {
          setDisplayMode(false);
        } else if (focusPanel !== 'all') {
          setFocusPanel('all');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [displayMode, focusPanel, editingMonthDay, showSearch, showBackup, showClear]);

  const showFeedback = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const activeDaily: DailyBoardData =
    state.dailyByDate[state.activeDate] ?? createEmptyDailyData();

  const currentMonthKey = formatMonthKey(state.calendarYear, state.calendarMonth);
  const activeMonthlyEvents = state.monthlyByKey[currentMonthKey] ?? {};

  const handleUpdateDaily = useCallback(
    (updater: (prev: DailyBoardData) => DailyBoardData) => {
      setState((prev) => {
        const existing = prev.dailyByDate[prev.activeDate] ?? createEmptyDailyData();
        return {
          ...prev,
          dailyByDate: {
            ...prev.dailyByDate,
            [prev.activeDate]: updater(existing),
          },
        };
      });
    },
    []
  );

  const handleUpdateStanding = useCallback(
    (updater: (prev: StandingBoardData) => StandingBoardData) => {
      setState((prev) => ({
        ...prev,
        standing: updater(prev.standing),
      }));
    },
    []
  );

  const handleSelectDate = useCallback((nextDateKey: string) => {
    const parsed = parseDateKey(nextDateKey);
    setState((prev) => ({
      ...prev,
      activeDate: nextDateKey,
      calendarYear: parsed.year,
      calendarMonth: parsed.month,
    }));
  }, []);

  const handleShiftDate = useCallback((deltaDays: number) => {
    setState((prev) => {
      const nextKey = shiftDateKey(prev.activeDate, deltaDays);
      const parsed = parseDateKey(nextKey);
      return {
        ...prev,
        activeDate: nextKey,
        calendarYear: parsed.year,
        calendarMonth: parsed.month,
      };
    });
  }, []);

  const handleJumpToday = useCallback(() => {
    const today = new Date();
    const todayKey = formatDateKey(today);
    setState((prev) => ({
      ...prev,
      activeDate: todayKey,
      calendarYear: today.getFullYear(),
      calendarMonth: today.getMonth() + 1,
    }));
    showFeedback('今日の日付を表示しました');
  }, [showFeedback]);

  const handleChangeMonth = useCallback((deltaMonth: number) => {
    setState((prev) => {
      const dt = new Date(prev.calendarYear, prev.calendarMonth - 1 + deltaMonth, 1);
      return {
        ...prev,
        calendarYear: dt.getFullYear(),
        calendarMonth: dt.getMonth() + 1,
      };
    });
  }, []);

  const handleSaveMonthDayEvent = useCallback(
    (day: number, event: MonthDayEvent | null) => {
      setState((prev) => {
        const mKey = formatMonthKey(prev.calendarYear, prev.calendarMonth);
        const currentMap = { ...(prev.monthlyByKey[mKey] ?? {}) };
        if (event === null) {
          delete currentMap[String(day)];
        } else {
          currentMap[String(day)] = event;
        }
        return {
          ...prev,
          monthlyByKey: {
            ...prev.monthlyByKey,
            [mKey]: currentMap,
          },
        };
      });
    },
    []
  );

  const handleCarryTomorrowToNextDay = useCallback(() => {
    const plansToCopy = activeDaily.tomorrowPlans;
    if (plansToCopy.length === 0) return;
    const nextDateKey = shiftDateKey(state.activeDate, 1);
    const parsed = parseDateKey(nextDateKey);

    setState((prev) => {
      const targetDaily = prev.dailyByDate[nextDateKey] ?? createEmptyDailyData();
      const cloned = plansToCopy.map((item) => ({
        ...item,
        id: createId('note'),
        completed: false,
      }));
      return {
        ...prev,
        activeDate: nextDateKey,
        calendarYear: parsed.year,
        calendarMonth: parsed.month,
        dailyByDate: {
          ...prev.dailyByDate,
          [nextDateKey]: {
            ...targetDaily,
            staffNotices: [...targetDaily.staffNotices, ...cloned],
          },
        },
      };
    });
    showFeedback(`${nextDateKey} の職員連絡事項へ転記しました`);
  }, [activeDaily.tomorrowPlans, state.activeDate, showFeedback]);

  const togglePanelZoom = useCallback((panel: BoardFocusPanel) => {
    setFocusPanel((prev) => (prev === panel ? 'all' : panel));
  }, []);

  const handleSelectChalk = useCallback((color: ChalkColor) => {
    setState((prev) => ({ ...prev, activeChalk: color }));
  }, []);

  const handleToggleWritingStyle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      writingStyle: prev.writingStyle === 'chalk' ? 'gothic' : 'chalk',
    }));
  }, []);

  const handleClearToday = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dailyByDate: {
        ...prev.dailyByDate,
        [prev.activeDate]: createEmptyDailyData(),
      },
    }));
    showFeedback('表示日の記入を消去しました');
  }, [showFeedback]);

  const handleClearMonth = useCallback(() => {
    setState((prev) => {
      const mKey = formatMonthKey(prev.calendarYear, prev.calendarMonth);
      return {
        ...prev,
        monthlyByKey: {
          ...prev.monthlyByKey,
          [mKey]: {},
        },
      };
    });
    showFeedback(`${state.calendarMonth}月の月行事予定表を消去しました`);
  }, [state.calendarMonth, showFeedback]);

  const handleClearAll = useCallback(() => {
    const today = new Date();
    const todayKey = formatDateKey(today);
    const month = today.getMonth() + 1;
    setState((prev) => ({
      ...prev,
      activeDate: todayKey,
      calendarYear: today.getFullYear(),
      calendarMonth: month,
      dailyByDate: {
        [todayKey]: createEmptyDailyData(),
      },
      monthlyByKey: {},
      standing: createEmptyStandingData(month),
    }));
    showFeedback('黒板全体を白紙にしました');
  }, [showFeedback]);

  const handleLoadSample = useCallback(() => {
    setState(createSampleBoardState());
    showFeedback('サンプル記入例を読み込みました');
  }, [showFeedback]);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#161918] overflow-x-hidden lg:overflow-hidden">
      {/* Top Bar (Hidden in Display / Kiosk Mode) */}
      {!displayMode && (
        <TopBar
          focusPanel={focusPanel}
          onChangeFocusPanel={setFocusPanel}
          onEnterDisplayMode={() => {
            setFocusPanel('all');
            setDisplayMode(true);
          }}
        />
      )}

      {/* Floating Exit Button for Kiosk / Display Mode */}
      {displayMode && (
        <button
          type="button"
          onClick={() => setDisplayMode(false)}
          title="掲示モードを終了（Esc）"
          className="no-print fixed bottom-3 right-3 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-[#141716]/85 hover:bg-[#141716] text-[#F2F4EE] border border-white/20 rounded shadow-lg transition-colors cursor-pointer"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>掲示モード終了</span>
        </button>
      )}

      {/* Main Chalkboard Wall Frame */}
      <main
        className={`flex-1 min-h-0 flex flex-col ${
          displayMode ? 'p-1.5 sm:p-2' : 'p-2 sm:p-3'
        }`}
      >
        <div className="flex-1 min-h-0 flex flex-col aluminum-frame p-[7px] sm:p-[9px] rounded-[5px]">
          {focusPanel === 'all' ? (
            /* Full 4-Quadrant Physical Aluminum-Framed Staffroom Chalkboard */
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
              {/* LEFT HALF (49%): Top-Left + Aluminum Horizontal Rail + Bottom-Left */}
              <div className="lg:w-[49%] flex flex-col min-h-[580px] lg:min-h-0">
                <div className="flex-1 min-h-[280px] lg:min-h-0">
                  <LeftTopPanel
                    activeDate={state.activeDate}
                    onShiftDate={handleShiftDate}
                    onSelectDate={handleSelectDate}
                    dailyData={activeDaily}
                    onUpdateDaily={handleUpdateDaily}
                    activeChalk={state.activeChalk}
                    writingStyle={state.writingStyle}
                    isZoomed={false}
                    onToggleZoom={() => togglePanelZoom('left-top')}
                  />
                </div>

                {/* Horizontal Middle Aluminum Rail (matching double-tier board frame in photo) */}
                <div className="h-[7px] aluminum-rail-h shrink-0" aria-hidden="true" />

                <div className="flex-1 min-h-[280px] lg:min-h-0">
                  <LeftBottomPanel
                    dailyData={activeDaily}
                    standingData={state.standing}
                    onUpdateDaily={handleUpdateDaily}
                    onUpdateStanding={handleUpdateStanding}
                    onCarryTomorrowToNextDay={handleCarryTomorrowToNextDay}
                    activeChalk={state.activeChalk}
                    writingStyle={state.writingStyle}
                    isZoomed={false}
                    onToggleZoom={() => togglePanelZoom('left-bottom')}
                  />
                </div>
              </div>

              {/* Vertical Center Aluminum Mullion (separating Left & Right Chalkboards) */}
              <div
                className="h-[8px] lg:h-auto lg:w-[9px] aluminum-rail-h lg:aluminum-rail-v shrink-0"
                aria-hidden="true"
              />

              {/* RIGHT HALF (51%): Top-Right (月行事予定表) + Aluminum Horizontal Rail + Bottom-Right */}
              <div className="lg:w-[51%] flex flex-col min-h-[620px] lg:min-h-0">
                <div className="flex-1 min-h-[290px] lg:min-h-0">
                  <MonthlySchedulePanel
                    year={state.calendarYear}
                    month={state.calendarMonth}
                    activeDate={state.activeDate}
                    events={activeMonthlyEvents}
                    writingStyle={state.writingStyle}
                    onChangeMonth={handleChangeMonth}
                    onSelectDay={(day) => setEditingMonthDay(day)}
                    isZoomed={false}
                    onToggleZoom={() => togglePanelZoom('right-top')}
                  />
                </div>

                {/* Horizontal Middle Aluminum Rail */}
                <div className="h-[7px] aluminum-rail-h shrink-0" aria-hidden="true" />

                <div className="flex-1 min-h-[320px] lg:min-h-0">
                  <RightBottomPanel
                    dailyData={activeDaily}
                    standingData={state.standing}
                    onUpdateDaily={handleUpdateDaily}
                    onUpdateStanding={handleUpdateStanding}
                    activeChalk={state.activeChalk}
                    writingStyle={state.writingStyle}
                    isZoomed={false}
                    onToggleZoom={() => togglePanelZoom('right-bottom')}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Single-Panel Zoomed Focus Mode */
            <div className="flex-1 min-h-[480px] lg:min-h-0">
              {focusPanel === 'left-top' && (
                <LeftTopPanel
                  activeDate={state.activeDate}
                  onShiftDate={handleShiftDate}
                  onSelectDate={handleSelectDate}
                  dailyData={activeDaily}
                  onUpdateDaily={handleUpdateDaily}
                  activeChalk={state.activeChalk}
                  writingStyle={state.writingStyle}
                  isZoomed={true}
                  onToggleZoom={() => setFocusPanel('all')}
                />
              )}
              {focusPanel === 'left-bottom' && (
                <LeftBottomPanel
                  dailyData={activeDaily}
                  standingData={state.standing}
                  onUpdateDaily={handleUpdateDaily}
                  onUpdateStanding={handleUpdateStanding}
                  onCarryTomorrowToNextDay={handleCarryTomorrowToNextDay}
                  activeChalk={state.activeChalk}
                  writingStyle={state.writingStyle}
                  isZoomed={true}
                  onToggleZoom={() => setFocusPanel('all')}
                />
              )}
              {focusPanel === 'right-top' && (
                <MonthlySchedulePanel
                  year={state.calendarYear}
                  month={state.calendarMonth}
                  activeDate={state.activeDate}
                  events={activeMonthlyEvents}
                  writingStyle={state.writingStyle}
                  onChangeMonth={handleChangeMonth}
                  onSelectDay={(day) => setEditingMonthDay(day)}
                  isZoomed={true}
                  onToggleZoom={() => setFocusPanel('all')}
                />
              )}
              {focusPanel === 'right-bottom' && (
                <RightBottomPanel
                  dailyData={activeDaily}
                  standingData={state.standing}
                  onUpdateDaily={handleUpdateDaily}
                  onUpdateStanding={handleUpdateStanding}
                  activeChalk={state.activeChalk}
                  writingStyle={state.writingStyle}
                  isZoomed={true}
                  onToggleZoom={() => setFocusPanel('all')}
                />
              )}
            </div>
          )}

          {/* Bottom Aluminum Chalk Tray (Hidden in Kiosk / Display Mode) */}
          {!displayMode && (
            <div className="mt-[6px] shrink-0">
              <ChalkTray
                activeChalk={state.activeChalk}
                onSelectChalk={handleSelectChalk}
                writingStyle={state.writingStyle}
                onToggleWritingStyle={handleToggleWritingStyle}
                onJumpToday={handleJumpToday}
                onOpenSearch={() => setShowSearch(true)}
                onOpenBackup={() => setShowBackup(true)}
                onOpenClear={() => setShowClear(true)}
                onPrint={() => window.print()}
              />
            </div>
          )}
        </div>
      </main>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 text-[12px] font-medium bg-[#141716]/95 text-[#FCE588] border border-[#C6BD72]/50 rounded shadow-xl"
        >
          {toast}
        </div>
      )}

      {/* Modals */}
      {editingMonthDay !== null && (
        <DayEventModal
          year={state.calendarYear}
          month={state.calendarMonth}
          day={editingMonthDay}
          initialEvent={activeMonthlyEvents[String(editingMonthDay)]}
          defaultChalk={state.activeChalk}
          onSave={handleSaveMonthDayEvent}
          onClose={() => setEditingMonthDay(null)}
        />
      )}

      {showSearch && (
        <SearchModal
          state={state}
          onJumpToDate={handleSelectDate}
          onJumpToMonth={(year, month, day) => {
            setState((prev) => ({
              ...prev,
              calendarYear: year,
              calendarMonth: month,
            }));
            setEditingMonthDay(day);
          }}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showBackup && (
        <BackupModal
          state={state}
          onImportState={(imported) => {
            setState(imported);
            showFeedback('バックアップデータを読み込みました');
          }}
          onClose={() => setShowBackup(false)}
        />
      )}

      {showClear && (
        <ClearModal
          activeDate={state.activeDate}
          calendarMonth={state.calendarMonth}
          onClearToday={handleClearToday}
          onClearMonth={handleClearMonth}
          onClearAll={handleClearAll}
          onLoadSample={handleLoadSample}
          onClose={() => setShowClear(false)}
        />
      )}
    </div>
  );
}
