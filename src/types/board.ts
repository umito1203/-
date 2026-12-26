export type ChalkColor = 'white' | 'yellow' | 'pink' | 'blue';

export type WritingStyle = 'chalk' | 'gothic';

export type BoardFocusPanel = 'all' | 'left-top' | 'left-bottom' | 'right-top' | 'right-bottom';

export interface NoticeItem {
  id: string;
  text: string;
  color: ChalkColor;
  completed?: boolean;
}

export interface BusinessTripEntry {
  id: string;
  name: string;     // 氏名
  datetime: string; // 日時
  location: string; // 場所
  purpose: string;  // 目的
  color: ChalkColor;
}

export interface StaffAttendance {
  absentSick: string;  // 欠勤・病
  absentOther: string; // 欠勤・他
  paidLeave: string;   // 年休
  businessTrip: string; // 出張
  late: string;        // 遅刻
  earlyLeave: string;  // 早退
  advanceNote: string; // 予記
}

export interface DailyBoardData {
  dutyTeacher: string; // 日直
  studentNotices: NoticeItem[]; // 生徒連絡事項
  staffNotices: NoticeItem[];   // 職員連絡事項
  tomorrowPlans: NoticeItem[];  // 明日の予定
  businessTrips: BusinessTripEntry[]; // 出張予定 (10 slots: 2 columns x 5 rows)
  attendance: StaffAttendance;  // 欠勤・年休・出張・遅刻・早退・予記
}

export interface MonthDayEvent {
  text: string;
  color: ChalkColor;
  isHoliday?: boolean;
}

export type MonthlyEventsMap = Record<string, MonthDayEvent>; // key: day number string "1".."31"

export interface TermDaysData {
  months: [string, string, string, string]; // e.g., ["9", "10", "11", "12"]
  grades: {
    g1: [string, string, string, string];
    g2: [string, string, string, string];
    g3: [string, string, string, string];
  };
}

export interface ClassCountsRow {
  g1: [string, string, string]; // A, B, C
  g2: [string, string, string]; // A, B, C
  g3: [string, string, string]; // A, B, C
}

export interface StandingBoardData {
  recruitment: NoticeItem[];   // 募集関係
  facilityUsage: NoticeItem[]; // 施設利用
  generalNotices: NoticeItem[]; // 諸連絡
  termDays: TermDaysData;      // 学期授業日数
  classCounts: [ClassCountsRow, ClassCountsRow]; // 2 rows under 1年/2年/3年 A/B/C/計
}

export interface StaffroomBoardState {
  version: number;
  activeDate: string; // YYYY-MM-DD
  calendarYear: number;
  calendarMonth: number; // 1..12
  activeChalk: ChalkColor;
  writingStyle: WritingStyle;
  dailyByDate: Record<string, DailyBoardData>;
  monthlyByKey: Record<string, MonthlyEventsMap>; // key: YYYY-MM
  standing: StandingBoardData;
}
