import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import {
  BusinessTripEntry,
  ChalkColor,
  DailyBoardData,
  StaffAttendance,
  StandingBoardData,
  WritingStyle,
} from '../types/board';
import { CHALK_COLORS, sumNumericStrings } from '../utils/calendar';
import { ChalkNoteList } from './ChalkNoteList';

interface RightBottomPanelProps {
  dailyData: DailyBoardData;
  standingData: StandingBoardData;
  onUpdateDaily: (updater: (prev: DailyBoardData) => DailyBoardData) => void;
  onUpdateStanding: (updater: (prev: StandingBoardData) => StandingBoardData) => void;
  activeChalk: ChalkColor;
  writingStyle: WritingStyle;
  isZoomed: boolean;
  onToggleZoom: () => void;
}

const TERM_PRESETS: Array<{ label: string; months: [string, string, string, string] }> = [
  { label: '1学期', months: ['4', '5', '6', '7'] },
  { label: '2学期', months: ['9', '10', '11', '12'] },
  { label: '3学期', months: ['1', '2', '3', ''] },
];

export const RightBottomPanel: React.FC<RightBottomPanelProps> = ({
  dailyData,
  standingData,
  onUpdateDaily,
  onUpdateStanding,
  activeChalk,
  writingStyle,
  isZoomed,
  onToggleZoom,
}) => {
  const fontClass = writingStyle === 'chalk' ? 'font-chalk' : 'font-gothic';

  // Ensure always 10 trip slots (left 0..4, right 5..9)
  const trips: BusinessTripEntry[] = Array.from({ length: 10 }, (_, idx) => {
    return (
      dailyData.businessTrips[idx] ?? {
        id: `trip_${idx + 1}`,
        name: '',
        datetime: '',
        location: '',
        purpose: '',
        color: 'white',
      }
    );
  });

  const updateTripField = (
    index: number,
    field: 'name' | 'datetime' | 'location' | 'purpose',
    value: string
  ) => {
    onUpdateDaily((prev) => {
      const nextTrips = Array.from({ length: 10 }, (_, i) => {
        const existing = prev.businessTrips[i] ?? {
          id: `trip_${i + 1}`,
          name: '',
          datetime: '',
          location: '',
          purpose: '',
          color: activeChalk,
        };
        if (i !== index) return existing;
        const wasEmpty =
          !existing.name && !existing.datetime && !existing.location && !existing.purpose;
        return {
          ...existing,
          [field]: value,
          color: wasEmpty && value ? activeChalk : existing.color,
        };
      });
      return { ...prev, businessTrips: nextTrips };
    });
  };

  const updateAttendance = (key: keyof StaffAttendance, value: string) => {
    onUpdateDaily((prev) => ({
      ...prev,
      attendance: {
        ...prev.attendance,
        [key]: value,
      },
    }));
  };

  const updateTermMonth = (colIdx: number, value: string) => {
    onUpdateStanding((prev) => {
      const nextMonths = [...prev.termDays.months] as [string, string, string, string];
      nextMonths[colIdx] = value.replace(/[^0-9]/g, '').slice(0, 2);
      return {
        ...prev,
        termDays: {
          ...prev.termDays,
          months: nextMonths,
        },
      };
    });
  };

  const updateTermGradeDay = (grade: 'g1' | 'g2' | 'g3', colIdx: number, value: string) => {
    onUpdateStanding((prev) => {
      const nextRow = [...prev.termDays.grades[grade]] as [string, string, string, string];
      nextRow[colIdx] = value.replace(/[^0-9]/g, '').slice(0, 2);
      return {
        ...prev,
        termDays: {
          ...prev.termDays,
          grades: {
            ...prev.termDays.grades,
            [grade]: nextRow,
          },
        },
      };
    });
  };

  const updateClassCount = (
    rowIdx: 0 | 1,
    grade: 'g1' | 'g2' | 'g3',
    classIdx: 0 | 1 | 2,
    value: string
  ) => {
    onUpdateStanding((prev) => {
      const nextRows: [typeof prev.classCounts[0], typeof prev.classCounts[1]] = [
        {
          g1: [...prev.classCounts[0].g1] as [string, string, string],
          g2: [...prev.classCounts[0].g2] as [string, string, string],
          g3: [...prev.classCounts[0].g3] as [string, string, string],
        },
        {
          g1: [...prev.classCounts[1].g1] as [string, string, string],
          g2: [...prev.classCounts[1].g2] as [string, string, string],
          g3: [...prev.classCounts[1].g3] as [string, string, string],
        },
      ];
      nextRows[rowIdx][grade][classIdx] = value.replace(/[^0-9]/g, '').slice(0, 3);
      return {
        ...prev,
        classCounts: nextRows,
      };
    });
  };

  const cellTextClass = isZoomed ? 'text-[13px]' : 'text-[11px]';

  return (
    <section
      aria-label="諸連絡・学期授業日数・出張予定・出欠・学年別人数表"
      className="relative flex flex-col h-full min-h-0 chalkboard-surface select-none p-1.5 sm:p-2"
    >
      {/* Zoom button */}
      <button
        type="button"
        onClick={onToggleZoom}
        title={isZoomed ? '全体表示に戻す' : 'この黒板を拡大編集'}
        aria-label={isZoomed ? '全体表示に戻す' : '右下の黒板を拡大'}
        className="no-print absolute top-1.5 right-1.5 z-10 p-1 rounded text-white/45 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        {isZoomed ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
      </button>

      {/* Main 2-column layout matching photo: Left (~33%: 諸連絡 + 学期授業日数) | Right (~67%: 出張予定 + 欠勤等 + 1-3年 A/B/C/計) */}
      <div className="flex flex-col lg:flex-row gap-2 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden board-scroll">
        {/* LEFT SUB-COLUMN: 諸連絡 (top) & 学期授業日数 (bottom) */}
        <div className="lg:w-[33%] flex flex-col min-h-0 justify-between gap-1.5">
          {/* 諸連絡 */}
          <div className="flex flex-col flex-1 min-h-[90px]">
            <div className="px-1 pt-0.5 shrink-0">
              <h2 className="text-[#EDF1E7] font-semibold tracking-[0.15em] text-[12px] sm:text-[13px]">
                諸連絡
              </h2>
            </div>
            <ChalkNoteList
              items={standingData.generalNotices}
              onChange={(generalNotices) =>
                onUpdateStanding((prev) => ({ ...prev, generalNotices }))
              }
              activeChalk={activeChalk}
              writingStyle={writingStyle}
              placeholder="諸連絡を記入..."
              compact
              isZoomed={isZoomed}
            />
          </div>

          {/* 学期授業日数 Table */}
          <div className="shrink-0">
            <div className="flex items-center justify-between gap-1 px-0.5 mb-0.5">
              <h3 className="text-[#EDF1E7] font-semibold tracking-[0.12em] text-[12px]">
                学期授業日数
              </h3>
              <div className="no-print flex items-center gap-1">
                {TERM_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onUpdateStanding((prev) => ({
                        ...prev,
                        termDays: { ...prev.termDays, months: preset.months },
                      }))
                    }
                    className="text-[10px] text-[#C6BD72]/75 hover:text-[#FCE588] px-1 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <table className="w-full border-collapse border border-[#C6BD72]/75 text-center table-fixed">
              <thead>
                <tr className="border-b border-[#C6BD72]/75 text-[#EDF1E7]">
                  <th className="w-[18%] border-r border-[#C6BD72]/65 py-0.5 text-[10px] font-normal" />
                  {standingData.termDays.months.map((mVal, idx) => (
                    <th
                      key={idx}
                      className="border-r border-[#C6BD72]/65 py-0.5 text-[11px] font-medium"
                    >
                      <div className="flex items-center justify-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={mVal}
                          onChange={(e) => updateTermMonth(idx, e.target.value)}
                          aria-label={`学期月${idx + 1}`}
                          className="w-5 bg-transparent text-right font-mono-num text-[#FCE588] outline-none focus:bg-white/10 rounded-xs"
                        />
                        <span className="text-[10px] ml-0.5">月</span>
                      </div>
                    </th>
                  ))}
                  <th className="w-[18%] py-0.5 text-[11px] font-medium">計</th>
                </tr>
              </thead>
              <tbody>
                {(['g1', 'g2', 'g3'] as const).map((gradeKey, gIdx) => {
                  const rowValues = standingData.termDays.grades[gradeKey];
                  const rowSum = sumNumericStrings(rowValues);
                  return (
                    <tr
                      key={gradeKey}
                      className="border-b border-[#C6BD72]/60 last:border-b-0"
                    >
                      <td className="border-r border-[#C6BD72]/65 py-0.5 text-[11px] text-[#EDF1E7] font-medium whitespace-nowrap">
                        {gIdx + 1}年
                      </td>
                      {rowValues.map((val, colIdx) => (
                        <td
                          key={colIdx}
                          className="border-r border-[#C6BD72]/60 p-0"
                        >
                          <input
                            type="text"
                            inputMode="numeric"
                            value={val}
                            onChange={(e) =>
                              updateTermGradeDay(gradeKey, colIdx, e.target.value)
                            }
                            aria-label={`${gIdx + 1}年 ${standingData.termDays.months[colIdx] || colIdx + 1}月 授業日数`}
                            className={`w-full bg-transparent text-center py-0.5 font-mono-num text-[#F7F8F3] outline-none focus:bg-white/10 ${cellTextClass}`}
                          />
                        </td>
                      ))}
                      <td
                        className={`py-0.5 font-mono-num font-semibold text-[#FCE588] ${cellTextClass}`}
                      >
                        {rowSum}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT SUB-COLUMN: Upper (出張予定 + 欠勤等) & Lower (1年/2年/3年 A/B/C/計) */}
        <div className="lg:w-[67%] flex flex-col min-h-0 justify-between gap-1.5">
          {/* Upper Grid: 出張予定 (left ~68%) + Staff Attendance (right ~32%) */}
          <div className="flex flex-col sm:flex-row flex-1 min-h-0 border border-[#C6BD72]/75">
            {/* 出張予定 (2x5 twin grid matching photo exactly) */}
            <div className="sm:w-[68%] flex flex-col min-h-0 border-b sm:border-b-0 sm:border-r border-[#C6BD72]/75">
              <div className="py-0.5 text-center border-b border-[#C6BD72]/70 shrink-0">
                <h2 className="text-[#EDF1E7] font-semibold tracking-[0.65em] text-[12px] sm:text-[13px] pl-[0.65em]">
                  出張予定
                </h2>
              </div>

              <div className="flex-1 min-h-0 overflow-x-auto board-scroll">
                <table className="w-full h-full border-collapse table-fixed text-center min-w-[360px]">
                  <thead>
                    <tr className="border-b border-[#C6BD72]/70 text-[#EDF1E7] text-[10px]">
                      <th className="w-[11%] border-r border-[#C6BD72]/55 py-0.5 font-medium">氏名</th>
                      <th className="w-[12%] border-r border-[#C6BD72]/55 py-0.5 font-medium">日時</th>
                      <th className="w-[13%] border-r border-[#C6BD72]/55 py-0.5 font-medium">場所</th>
                      <th className="w-[14%] border-r border-[#C6BD72]/85 py-0.5 font-medium">目的</th>
                      <th className="w-[11%] border-r border-[#C6BD72]/55 py-0.5 font-medium">氏名</th>
                      <th className="w-[12%] border-r border-[#C6BD72]/55 py-0.5 font-medium">日時</th>
                      <th className="w-[13%] border-r border-[#C6BD72]/55 py-0.5 font-medium">場所</th>
                      <th className="w-[14%] py-0.5 font-medium">目的</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2, 3, 4].map((rowIdx) => {
                      const leftTrip = trips[rowIdx];
                      const rightTrip = trips[rowIdx + 5];
                      const leftColor = CHALK_COLORS[leftTrip.color]?.textClass ?? 'text-[#F7F8F3]';
                      const rightColor = CHALK_COLORS[rightTrip.color]?.textClass ?? 'text-[#F7F8F3]';

                      return (
                        <tr
                          key={rowIdx}
                          className="border-b border-[#C6BD72]/50 last:border-b-0"
                        >
                          {/* Left Half */}
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={leftTrip.name}
                              onChange={(e) => updateTripField(rowIdx, 'name', e.target.value)}
                              aria-label={`出張予定 左${rowIdx + 1} 氏名`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${leftColor}`}
                            />
                          </td>
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={leftTrip.datetime}
                              onChange={(e) => updateTripField(rowIdx, 'datetime', e.target.value)}
                              aria-label={`出張予定 左${rowIdx + 1} 日時`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${leftColor}`}
                            />
                          </td>
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={leftTrip.location}
                              onChange={(e) => updateTripField(rowIdx, 'location', e.target.value)}
                              aria-label={`出張予定 左${rowIdx + 1} 場所`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${leftColor}`}
                            />
                          </td>
                          <td className="border-r border-[#C6BD72]/85 p-0">
                            <input
                              type="text"
                              value={leftTrip.purpose}
                              onChange={(e) => updateTripField(rowIdx, 'purpose', e.target.value)}
                              aria-label={`出張予定 左${rowIdx + 1} 目的`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${leftColor}`}
                            />
                          </td>

                          {/* Right Half */}
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={rightTrip.name}
                              onChange={(e) => updateTripField(rowIdx + 5, 'name', e.target.value)}
                              aria-label={`出張予定 右${rowIdx + 1} 氏名`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${rightColor}`}
                            />
                          </td>
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={rightTrip.datetime}
                              onChange={(e) =>
                                updateTripField(rowIdx + 5, 'datetime', e.target.value)
                              }
                              aria-label={`出張予定 右${rowIdx + 1} 日時`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${rightColor}`}
                            />
                          </td>
                          <td className="border-r border-[#C6BD72]/50 p-0">
                            <input
                              type="text"
                              value={rightTrip.location}
                              onChange={(e) =>
                                updateTripField(rowIdx + 5, 'location', e.target.value)
                              }
                              aria-label={`出張予定 右${rowIdx + 1} 場所`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${rightColor}`}
                            />
                          </td>
                          <td className="p-0">
                            <input
                              type="text"
                              value={rightTrip.purpose}
                              onChange={(e) =>
                                updateTripField(rowIdx + 5, 'purpose', e.target.value)
                              }
                              aria-label={`出張予定 右${rowIdx + 1} 目的`}
                              className={`w-full h-full bg-transparent px-1 py-0.5 text-center outline-none focus:bg-white/10 ${fontClass} ${cellTextClass} ${rightColor}`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Staff Attendance Table: 欠勤(病/他), 年休, 出張, 遅刻, 早退, 予記 */}
            <div className="sm:w-[32%] flex flex-col min-h-0">
              <table className="w-full h-full border-collapse table-fixed">
                <tbody>
                  {/* 欠勤 (病 / 他) */}
                  <tr className="border-b border-[#C6BD72]/50">
                    <td
                      rowSpan={2}
                      className="w-[24%] border-r border-[#C6BD72]/55 text-center text-[11px] font-medium text-[#EDF1E7] px-0.5"
                    >
                      欠勤
                    </td>
                    <td className="w-[14%] border-r border-[#C6BD72]/55 text-center text-[10px] text-[#EDF1E7]">
                      病
                    </td>
                    <td className="p-0">
                      <input
                        type="text"
                        value={dailyData.attendance.absentSick}
                        onChange={(e) => updateAttendance('absentSick', e.target.value)}
                        aria-label="欠勤 病"
                        className={`w-full h-full bg-transparent px-1.5 py-0.5 outline-none focus:bg-white/10 text-[#FCA5A5] ${fontClass} ${cellTextClass}`}
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-[#C6BD72]/65">
                    <td className="border-r border-[#C6BD72]/55 text-center text-[10px] text-[#EDF1E7]">
                      他
                    </td>
                    <td className="p-0">
                      <input
                        type="text"
                        value={dailyData.attendance.absentOther}
                        onChange={(e) => updateAttendance('absentOther', e.target.value)}
                        aria-label="欠勤 他"
                        className={`w-full h-full bg-transparent px-1.5 py-0.5 outline-none focus:bg-white/10 text-[#FCA5A5] ${fontClass} ${cellTextClass}`}
                      />
                    </td>
                  </tr>

                  {/* 年休 / 出張 / 遅刻 / 早退 / 予記 */}
                  {(
                    [
                      { key: 'paidLeave', label: '年休', color: 'text-[#FCE588]' },
                      { key: 'businessTrip', label: '出張', color: 'text-[#93C5FD]' },
                      { key: 'late', label: '遅刻', color: 'text-[#F7F8F3]' },
                      { key: 'earlyLeave', label: '早退', color: 'text-[#F7F8F3]' },
                      { key: 'advanceNote', label: '予記', color: 'text-[#F7F8F3]' },
                    ] as const
                  ).map((row) => (
                    <tr
                      key={row.key}
                      className="border-b border-[#C6BD72]/55 last:border-b-0"
                    >
                      <td
                        colSpan={2}
                        className="border-r border-[#C6BD72]/55 text-center text-[11px] font-medium text-[#EDF1E7] py-0.5 tracking-widest"
                      >
                        {row.label}
                      </td>
                      <td className="p-0">
                        <input
                          type="text"
                          value={dailyData.attendance[row.key]}
                          onChange={(e) => updateAttendance(row.key, e.target.value)}
                          aria-label={row.label}
                          className={`w-full h-full bg-transparent px-1.5 py-0.5 outline-none focus:bg-white/10 ${row.color} ${fontClass} ${cellTextClass}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lower Table: 1年 / 2年 / 3年 (A, B, C, 計) x 2 rows */}
          <div className="shrink-0">
            <table className="w-full border-collapse border border-[#C6BD72]/75 text-center table-fixed">
              <thead>
                <tr className="border-b border-[#C6BD72]/65 text-[#EDF1E7] text-[11px]">
                  <th colSpan={4} className="border-r border-[#C6BD72]/80 py-0.5 font-semibold tracking-[0.25em]">
                    1年
                  </th>
                  <th colSpan={4} className="border-r border-[#C6BD72]/80 py-0.5 font-semibold tracking-[0.25em]">
                    2年
                  </th>
                  <th colSpan={4} className="py-0.5 font-semibold tracking-[0.25em]">
                    3年
                  </th>
                </tr>
                <tr className="border-b border-[#C6BD72]/70 text-[#EDF1E7] text-[10px]">
                  {(['1年', '2年', '3年'] as const).map((gradeLabel, gIdx) => (
                    <React.Fragment key={gradeLabel}>
                      <th className="border-r border-[#C6BD72]/50 py-0.5 font-medium">A</th>
                      <th className="border-r border-[#C6BD72]/50 py-0.5 font-medium">B</th>
                      <th className="border-r border-[#C6BD72]/50 py-0.5 font-medium">C</th>
                      <th
                        className={`py-0.5 font-medium ${
                          gIdx < 2 ? 'border-r border-[#C6BD72]/80' : ''
                        }`}
                      >
                        計
                      </th>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {([0, 1] as const).map((rowIdx) => {
                  const row = standingData.classCounts[rowIdx];
                  const rowHint = rowIdx === 0 ? '上段（在籍・出席等）' : '下段（欠席・遅刻等）';
                  const numColor = rowIdx === 0 ? 'text-[#F7F8F3]' : 'text-[#FCA5A5]';

                  return (
                    <tr
                      key={rowIdx}
                      className="border-b border-[#C6BD72]/55 last:border-b-0"
                    >
                      {(['g1', 'g2', 'g3'] as const).map((gradeKey, gIdx) => {
                        const vals = row[gradeKey];
                        const sum = sumNumericStrings(vals);
                        return (
                          <React.Fragment key={gradeKey}>
                            {([0, 1, 2] as const).map((classIdx) => (
                              <td
                                key={classIdx}
                                className="border-r border-[#C6BD72]/50 p-0"
                              >
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={vals[classIdx]}
                                  onChange={(e) =>
                                    updateClassCount(rowIdx, gradeKey, classIdx, e.target.value)
                                  }
                                  title={`${gIdx + 1}年${['A', 'B', 'C'][classIdx]}組 ${rowHint}`}
                                  aria-label={`${gIdx + 1}年${['A', 'B', 'C'][classIdx]}組 ${rowHint}`}
                                  className={`w-full bg-transparent text-center py-0.5 font-mono-num outline-none focus:bg-white/10 ${numColor} ${cellTextClass}`}
                                />
                              </td>
                            ))}
                            <td
                              title={`${gIdx + 1}年 合計（自動計算）`}
                              className={`py-0.5 font-mono-num font-semibold text-[#FCE588] ${cellTextClass} ${
                                gIdx < 2 ? 'border-r border-[#C6BD72]/80' : ''
                              }`}
                            >
                              {sum}
                            </td>
                          </React.Fragment>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
