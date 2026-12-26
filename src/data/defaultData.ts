import {
  BusinessTripEntry,
  DailyBoardData,
  MonthlyEventsMap,
  StaffroomBoardState,
  StandingBoardData,
} from '../types/board';
import { formatDateKey, formatMonthKey } from '../utils/calendar';

export const STORAGE_KEY = 'shokuinshitsu_kokuban_v1';

export function createEmptyTrips(): BusinessTripEntry[] {
  return Array.from({ length: 10 }, (_, i) => ({
    id: `trip_${i + 1}`,
    name: '',
    datetime: '',
    location: '',
    purpose: '',
    color: 'white',
  }));
}

export function createEmptyDailyData(): DailyBoardData {
  return {
    dutyTeacher: '',
    studentNotices: [],
    staffNotices: [],
    tomorrowPlans: [],
    businessTrips: createEmptyTrips(),
    attendance: {
      absentSick: '',
      absentOther: '',
      paidLeave: '',
      businessTrip: '',
      late: '',
      earlyLeave: '',
      advanceNote: '',
    },
  };
}

export function createEmptyStandingData(month: number): StandingBoardData {
  const termMonths: [string, string, string, string] =
    month >= 4 && month <= 7
      ? ['4', '5', '6', '7']
      : month >= 9 && month <= 12
      ? ['9', '10', '11', '12']
      : ['1', '2', '3', ''];

  return {
    recruitment: [],
    facilityUsage: [],
    generalNotices: [],
    termDays: {
      months: termMonths,
      grades: {
        g1: ['', '', '', ''],
        g2: ['', '', '', ''],
        g3: ['', '', '', ''],
      },
    },
    classCounts: [
      { g1: ['', '', ''], g2: ['', '', ''], g3: ['', '', ''] },
      { g1: ['', '', ''], g2: ['', '', ''], g3: ['', '', ''] },
    ],
  };
}

export function createSampleBoardState(baseDate = new Date()): StaffroomBoardState {
  const todayKey = formatDateKey(baseDate);
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth() + 1;
  const monthKey = formatMonthKey(year, month);

  const sampleTrips = createEmptyTrips();
  sampleTrips[0] = {
    id: 'trip_1',
    name: '佐藤',
    datetime: '9:00〜16:00',
    location: '教育センター',
    purpose: '教科主任研修',
    color: 'white',
  };
  sampleTrips[1] = {
    id: 'trip_2',
    name: '高橋',
    datetime: '13:30〜',
    location: '市役所',
    purpose: '生徒指導連絡会',
    color: 'yellow',
  };
  sampleTrips[2] = {
    id: 'trip_3',
    name: '鈴木',
    datetime: '終日',
    location: '総合体育館',
    purpose: '地区大会引率',
    color: 'blue',
  };
  sampleTrips[5] = {
    id: 'trip_6',
    name: '田中',
    datetime: '14:00〜17:00',
    location: '北高',
    purpose: '入試説明会',
    color: 'white',
  };

  const sampleDaily: DailyBoardData = {
    dutyTeacher: '山本・中村',
    studentNotices: [
      { id: 'sn_1', text: '3限終了後、全校集会（体育館）', color: 'yellow' },
      { id: 'sn_2', text: '保健室：1年歯科検診 10:30〜', color: 'white' },
      { id: 'sn_3', text: '完全下校 17:30（冬時間厳守）', color: 'pink' },
      { id: 'sn_4', text: '図書室 昼休み返却日', color: 'white' },
    ],
    staffNotices: [
      { id: 'tn_1', text: '15:40〜 職員会議（会議室）', color: 'yellow' },
      { id: 'tn_2', text: '成績入力締切：今週金曜 17:00', color: 'pink' },
      { id: 'tn_3', text: '校内巡視当番：2年学年団', color: 'white' },
      { id: 'tn_4', text: '来客あり 11:00 PTA役員打合せ', color: 'blue' },
    ],
    tomorrowPlans: [
      { id: 'tm_1', text: '朝読書 8:25〜8:35', color: 'white' },
      { id: 'tm_2', text: '5限 避難訓練（地震想定・校庭集合）', color: 'yellow' },
      { id: 'tm_3', text: '放課後 委員会活動（各教室）', color: 'white' },
      { id: 'tm_4', text: 'スクールカウンセラー来校日', color: 'blue' },
    ],
    businessTrips: sampleTrips,
    attendance: {
      absentSick: '',
      absentOther: '',
      paidLeave: '伊藤(PM)',
      businessTrip: '佐藤・高橋・鈴木・田中',
      late: '',
      earlyLeave: '渡辺(15:00)',
      advanceNote: '明日：加藤(年休)',
    },
  };

  const sampleMonthly: MonthlyEventsMap = {
    '1': { text: '全校朝礼', color: 'white' },
    '4': { text: '職員会議', color: 'yellow' },
    '8': { text: '実力テスト', color: 'pink' },
    '9': { text: '実力テスト', color: 'pink' },
    '12': { text: '避難訓練', color: 'yellow' },
    '15': { text: '保護者会', color: 'blue' },
    '18': { text: '生徒総会', color: 'white' },
    '22': { text: '大掃除', color: 'white' },
    '24': { text: '終業式', color: 'yellow' },
    '25': { text: '冬季休業開始', color: 'pink' },
  };

  const termMonths: [string, string, string, string] =
    month >= 4 && month <= 7
      ? ['4', '5', '6', '7']
      : month >= 9 && month <= 12
      ? ['9', '10', '11', '12']
      : ['1', '2', '3', ''];

  const sampleStanding: StandingBoardData = {
    recruitment: [
      { id: 'rc_1', text: '学校説明会 申込受付中（担当：教務）', color: 'white' },
      { id: 'rc_2', text: '体験入学ポスター配布・掲示確認', color: 'yellow' },
    ],
    facilityUsage: [
      { id: 'fu_1', text: '体育館 18:00〜20:00 地域バレー', color: 'white' },
      { id: 'fu_2', text: '視聴覚室 3・4限 2年B組予約済', color: 'blue' },
    ],
    generalNotices: [
      { id: 'gn_1', text: '公用車予約は前日までに事務室へ', color: 'white' },
      { id: 'gn_2', text: '印刷室トナー交換済み', color: 'white' },
      { id: 'gn_3', text: '戸締り・消灯最終確認徹底', color: 'yellow' },
    ],
    termDays: {
      months: termMonths,
      grades: {
        g1: ['20', '21', '19', '18'],
        g2: ['20', '21', '19', '18'],
        g3: ['20', '21', '19', '17'],
      },
    },
    classCounts: [
      // Row 1: 在籍数
      {
        g1: ['35', '34', '35'],
        g2: ['36', '35', '34'],
        g3: ['33', '34', '33'],
      },
      // Row 2: 本日欠席数
      {
        g1: ['1', '0', '2'],
        g2: ['0', '1', '1'],
        g3: ['2', '0', '0'],
      },
    ],
  };

  return {
    version: 1,
    activeDate: todayKey,
    calendarYear: year,
    calendarMonth: month,
    activeChalk: 'white',
    writingStyle: 'chalk',
    dailyByDate: {
      [todayKey]: sampleDaily,
    },
    monthlyByKey: {
      [monthKey]: sampleMonthly,
    },
    standing: sampleStanding,
  };
}

export function loadBoardState(): StaffroomBoardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSampleBoardState();
    }
    const parsed = JSON.parse(raw) as Partial<StaffroomBoardState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.standing || !parsed.dailyByDate) {
      return createSampleBoardState();
    }
    const fallback = createSampleBoardState();
    return {
      ...fallback,
      ...parsed,
      standing: {
        ...fallback.standing,
        ...parsed.standing,
      },
    };
  } catch {
    return createSampleBoardState();
  }
}

export function saveBoardState(state: StaffroomBoardState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
