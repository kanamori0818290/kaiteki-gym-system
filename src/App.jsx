import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc, writeBatch, setDoc, deleteField, runTransaction } from 'firebase/firestore';

// --- アイコン設定 (FontAwesome) ---
const Calendar = ({className}) => <i className={`fas fa-calendar-alt ${className||''}`}></i>;
const FileText = ({className}) => <i className={`fas fa-file-alt ${className||''}`}></i>;
const CheckSquare = ({className}) => <i className={`fas fa-check-square ${className||''}`}></i>;
const Info = ({className}) => <i className={`fas fa-info-circle ${className||''}`}></i>;
const XCircle = ({className}) => <i className={`fas fa-times-circle ${className||''}`}></i>;
const Plus = ({className}) => <i className={`fas fa-plus ${className||''}`}></i>;
const Trash2 = ({className}) => <i className={`fas fa-trash-alt ${className||''}`}></i>;
const Users = ({className}) => <i className={`fas fa-users ${className||''}`}></i>;
const Building = ({className}) => <i className={`fas fa-building ${className||''}`}></i>;
const MapPin = ({className}) => <i className={`fas fa-map-marker-alt ${className||''}`}></i>;
const Clock = ({className}) => <i className={`fas fa-clock ${className||''}`}></i>;
const AlertTriangle = ({className}) => <i className={`fas fa-exclamation-triangle ${className||''}`}></i>;
const ChevronLeft = ({className}) => <i className={`fas fa-chevron-left ${className||''}`}></i>;
const ChevronRight = ({className}) => <i className={`fas fa-chevron-right ${className||''}`}></i>;
const CalendarDays = ({className}) => <i className={`fas fa-calendar-day ${className||''}`}></i>;
const Loader2 = ({className}) => <i className={`fas fa-spinner fa-spin ${className||''}`}></i>;
const Lock = ({className}) => <i className={`fas fa-lock ${className||''}`}></i>;
const Unlock = ({className}) => <i className={`fas fa-unlock ${className||''}`}></i>;
const LogOut = ({className}) => <i className={`fas fa-sign-out-alt ${className||''}`}></i>;
const Check = ({className}) => <i className={`fas fa-check ${className||''}`}></i>;
const X = ({className}) => <i className={`fas fa-times ${className||''}`}></i>;
const ShieldCheck = ({className}) => <i className={`fas fa-user-shield ${className||''}`}></i>;
const Download = ({className}) => <i className={`fas fa-download ${className||''}`}></i>;
const Printer = ({className}) => <i className={`fas fa-print ${className||''}`}></i>;
const KeyRound = ({className}) => <i className={`fas fa-key ${className||''}`}></i>;
const RefreshCw = ({className}) => <i className={`fas fa-sync-alt ${className||''}`}></i>;
const Ban = ({className}) => <i className={`fas fa-ban ${className||''}`}></i>;
const AlertOctagon = ({className}) => <i className={`fas fa-exclamation-circle ${className||''}`}></i>;
const Edit2 = ({className}) => <i className={`fas fa-edit ${className||''}`}></i>;
const RotateCcw = ({className}) => <i className={`fas fa-undo ${className||''}`}></i>;
const Filter = ({className}) => <i className={`fas fa-filter ${className||''}`}></i>;
const BarChart3 = ({className}) => <i className={`fas fa-chart-bar ${className||''}`}></i>;
const Megaphone = ({className}) => <i className={`fas fa-bullhorn ${className||''}`}></i>;
const MessageSquare = ({className}) => <i className={`fas fa-comment-dots ${className||''}`}></i>;
const MousePointerClick = ({className}) => <i className={`fas fa-mouse-pointer ${className||''}`}></i>;
const UserCircle = ({className}) => <i className={`fas fa-user-circle ${className||''}`}></i>;

// --- Firebase 設定 ---
const firebaseConfig = {
  apiKey: "AIzaSyCTDD_TMng6EclbLiMoc7-36QRowhQrvew",
  authDomain: "kaiteki-gym.firebaseapp.com",
  projectId: "kaiteki-gym",
  storageBucket: "kaiteki-gym.firebasestorage.app",
  messagingSenderId: "88315814584",
  appId: "1:88315814584:web:14eb104398bb05cf0bca4d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'kaiteki-gym-production-v2';

const equipmentForAll = [
  'バドミントン用器具（ポール・ネット）', 'ビーチボールバレー用器具（ポール・ネット・審判台）',
  'バレーボール用器具（ポール・ネット・審判台）', '卓球用器具（台・ネット）',
  'フットサル用器具（ゴール）', '各種ボール（ビーチ、バスケ、ドッジ、バレー、卓球）'
];

const TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", 
  "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", 
  "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"
];
const END_TIMES = [
  "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"
];
const RESOURCES = [
  { id: 'A', name: 'コートA (用具側)', type: '体育館' },
  { id: 'B', name: 'コートB (用具側)', type: '体育館' },
  { id: 'C', name: 'コートC (用具側)', type: '体育館' },
  { id: 'D', name: 'コートD (入口側)', type: '体育館' },
  { id: 'E', name: 'コートE (入口側)', type: '体育館' },
  { id: 'F', name: 'コートF (入口側)', type: '体育館' },
  { id: '多目的室', name: '多目的室', type: '多目的室' },
];

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

// --- 日付・時間ヘルパー ---
const formatDateStr = (date) => {
  if (!date || isNaN(date.getTime())) return '';
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, '0'); const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseLocalDate = (dateStr) => {
  if (!dateStr) return null;
  const parts = String(dateStr).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month - 1, 1).getDay();

const isTimeOverlapping = (start1, end1, start2, end2) => {
  if (!start1 || !end1 || !start2 || !end2) return false;
  return String(start1) < String(end2) && String(start2) < String(end1);
};

const calculateDurationMinutes = (start, end) => {
  if (!start || !end) return 0;
  const [sH, sM] = String(start).split(':').map(Number);
  const [eH, eM] = String(end).split(':').map(Number);
  if (isNaN(sH) || isNaN(sM) || isNaN(eH) || isNaN(eM)) return 0;
  return (eH * 60 + eM) - (sH * 60 + sM);
};

// --- 祝日・営業時間ヘルパー ---
const getSpringEquinox = (year) => year <= 2099 ? Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4)) : 20;
const getAutumnEquinox = (year) => year <= 2099 ? Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4)) : 23;
const getNthMonday = (year, month, n) => {
  const firstDay = new Date(year, month - 1, 1);
  let dayOfWeek = firstDay.getDay(); let firstMondayDate = dayOfWeek <= 1 ? 2 - dayOfWeek : 9 - dayOfWeek;
  return new Date(year, month - 1, firstMondayDate + 7 * (n - 1));
};

const generateHolidaysForYear = (year) => {
  const hols = [];
  const add = (m, d) => hols.push(`${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  add(1, 1); add(2, 11); add(2, 23); add(4, 29); add(5, 3); add(5, 4); add(5, 5); add(8, 11); add(11, 3); add(11, 23);
  add(3, getSpringEquinox(year)); add(9, getAutumnEquinox(year));
  const adultDay = getNthMonday(year, 1, 2); add(adultDay.getMonth() + 1, adultDay.getDate());
  const marineDay = getNthMonday(year, 7, 3); add(marineDay.getMonth() + 1, marineDay.getDate());
  const keiroDay = getNthMonday(year, 9, 3); add(keiroDay.getMonth() + 1, keiroDay.getDate());
  const sportsDay = getNthMonday(year, 10, 2); add(sportsDay.getMonth() + 1, sportsDay.getDate());
  // 振替休日（祝日が日曜の場合、次の平日の祝日でない日）と国民の休日（祝日に挟まれた平日）
  const base = new Set(hols);
  const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  Array.from(base).forEach(h => {
    const [y, m, d] = h.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getDay() === 0) {
      const sub = new Date(y, m - 1, d + 1);
      while (base.has(fmt(sub)) || hols.includes(fmt(sub))) sub.setDate(sub.getDate() + 1);
      hols.push(fmt(sub));
    }
  });
  Array.from(base).forEach(h => {
    const [y, m, d] = h.split('-').map(Number);
    const mid = new Date(y, m - 1, d + 1);
    const next = new Date(y, m - 1, d + 2);
    if (base.has(fmt(next)) && !hols.includes(fmt(mid)) && mid.getDay() !== 0) hols.push(fmt(mid));
  });
  return Array.from(new Set(hols)).sort();
};

const getHolidaysMemoized = (() => {
  const cache = {};
  return (year) => {
    if (!cache[year]) cache[year] = generateHolidaysForYear(year);
    return cache[year];
  };
})();

const isHoliday = (dateStr) => {
  if (!dateStr) return false;
  const year = parseInt(String(dateStr).split('-')[0], 10);
  if (isNaN(year)) return false;
  return getHolidaysMemoized(year).includes(String(dateStr));
};

const isWeekendOrHoliday = (dateStr) => {
  const d = parseLocalDate(dateStr);
  if (!d) return false;
  const day = d.getDay();
  if (day === 0 || day === 6) return true;
  return isHoliday(dateStr);
};

// 入力内容チェック欄に「月間利用枠の残り」を表示するか（機能は実装済み。表示する場合は true にする）
const SHOW_MONTHLY_QUOTA_IN_CHECK = false;
// 月間利用枠（20時間/30時間）の上限チェックを行うか。2027/2/1以降は「1日あたりの上限」のみで運用するため false。
// ※計算コードは残しているので、再開する場合は true にするだけで元に戻ります。
const ENFORCE_MONTHLY_QUOTA = false;

// --- 団体パスワードの暗号化（ハッシュ化） ---
// パスワードそのものは保存せず、PBKDF2-SHA256 で変換した値（passwordHash）と団体ごとのランダム値（passwordSalt）だけを保存する。
const DEFAULT_GROUP_PASSWORD = 'kaiteki-user';
const PBKDF2_ITERATIONS = 100000;
const bufToHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
const makePasswordSalt = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return bufToHex(a); };
const hashGroupPassword = async (password, salt) => {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(String(salt)), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return bufToHex(bits);
};
// 保存用のフィールドを作る（forCreate=true は新規登録用。既存データ更新時は平文の password 欄を削除する）
const buildPasswordFields = async (password, forCreate = false) => {
  const passwordSalt = makePasswordSalt();
  const passwordHash = await hashGroupPassword(password, passwordSalt);
  const fields = { passwordHash, passwordSalt, passwordIsDefault: password === DEFAULT_GROUP_PASSWORD, passwordUpdatedAt: new Date().toISOString() };
  if (!forCreate) fields.password = deleteField();
  return fields;
};
// 入力されたパスワードが正しいか（暗号化済み → 旧方式の平文 → 未設定なら初期パスワード の順で判定）
const verifyGroupPassword = async (group, input) => {
  if (!group) return false;
  if (group.passwordHash && group.passwordSalt) return (await hashGroupPassword(input, group.passwordSalt)) === group.passwordHash;
  if (group.password) return group.password === input;
  return input === DEFAULT_GROUP_PASSWORD;
};
const getPasswordStatusLabel = (g) => {
  if (g.passwordHash) return g.passwordIsDefault ? '初期パスワード（暗号化済）' : '設定済（暗号化済）';
  if (g.password) return g.password === DEFAULT_GROUP_PASSWORD ? '初期パスワード（未暗号化）' : '設定済（未暗号化）';
  return '初期パスワード';
};
const GROUP_TYPE_LABELS = { mcc: '部活', employee: '従業員', external: '一般', soumu: '総務' };
const csvCell = (v) => { const t = (v === null || v === undefined) ? '' : String(v); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const downloadCsv = (filename, headers, rows) => {
  const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); link.download = filename; link.click();
};
// --- ペナルティ・チェックイン処理（トランザクションで最新の値を読み直してから書き込む） ---
const addGroupPenaltyInTx = async (tx, groupId, addCount, secondPenaltyDays) => {
  if (!groupId || addCount <= 0) return null;
  const gRef = doc(db, 'artifacts', appId, 'public', 'data', 'groups', groupId);
  const gSnap = await tx.get(gRef);
  if (!gSnap.exists()) return null;
  const g = gSnap.data();
  const nextCount = (Number(g.penaltyCount) || 0) + addCount;
  const pDays = Number(secondPenaltyDays) || 30;
  let pUntil = g.penaltyUntil || null;
  if (nextCount >= 2 && pDays > 0) { const u = new Date(); u.setDate(u.getDate() + pDays); pUntil = u.toISOString(); }
  return () => tx.update(gRef, { penaltyCount: nextCount, penaltyUntil: pUntil });
};
const addGroupPenaltyTx = (groupId, addCount, secondPenaltyDays) => runTransaction(db, async (tx) => {
  const write = await addGroupPenaltyInTx(tx, groupId, addCount, secondPenaltyDays);
  if (write) write();
});
const processNoShowTx = (reservationId, groupId, mode, secondPenaltyDays) => runTransaction(db, async (tx) => {
  const rRef = doc(db, 'artifacts', appId, 'public', 'data', 'reservations', reservationId);
  const rSnap = await tx.get(rRef);
  if (!rSnap.exists()) return 'skipped';
  const r = rSnap.data();
  if (r.status === 'cancelled' || r.checkedIn === true || r.noShowProcessed === true) return 'skipped';
  const writeGroup = mode === 'penalty' ? await addGroupPenaltyInTx(tx, groupId, 1, secondPenaltyDays) : null;
  const nowIso = new Date().toISOString();
  if (mode === 'penalty') tx.update(rRef, { checkInStatus: 'no_show_penalized', noShowProcessed: true, noShowPenalizedAt: nowIso, noShowProcessedBy: '予約アプリ管理画面' });
  else if (mode === 'exempt') tx.update(rRef, { checkInStatus: 'exempted', noShowProcessed: true, noShowProcessedBy: '予約アプリ管理画面' });
  else tx.update(rRef, { checkedIn: true, checkedInAt: nowIso, checkInStatus: 'checked_in', noShowProcessed: true, checkedInDevice: '管理者手動確認（予約アプリ）' });
  if (writeGroup) writeGroup();
  return 'applied';
});
const hmToMinutes = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };

// 時刻（HH:MM）に分を加算するヘルパー
const addMinutesToTime = (time, minutes) => {
  const [h, m] = String(time || '00:00').split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

// --- ルール切替スケジュール（利用日に応じて自動で切替） ---
// 新しいルールを追加する場合は、この配列に effectiveFrom（適用開始日）付きで1行追加するだけで
// タイムライン・予約チェック・規約画面・印刷表がすべて自動で連動します。
const RULE_SCHEDULE = [
  { effectiveFrom: '0000-01-01', open: '08:30', close: '21:00', durationLimit: null },
  { effectiveFrom: '2027-02-01', open: '08:00', close: '21:00', durationLimit: { weekdayMinutes: 120, holidayMinutes: 240 } },
];
// 指定日に適用されるルールを返す
const getRulesForDate = (dateStr) => {
  const key = String(dateStr || '');
  let current = RULE_SCHEDULE[0];
  RULE_SCHEDULE.forEach(r => { if (key >= r.effectiveFrom) current = r; });
  return current;
};
// 今日より後に控えている次のルール変更（なければ null）
const getNextRuleChange = (todayStr) => RULE_SCHEDULE.find(r => r.effectiveFrom > String(todayStr || '')) || null;
const formatRuleDateJa = (dateStr) => {
  const d = parseLocalDate(dateStr);
  return d ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : String(dateStr || '');
};
const laterTime = (a, b) => (String(a) > String(b) ? a : b);
const earlierTime = (a, b) => (String(a) < String(b) ? a : b);
// 土日・祝日の時間：管理画面の設定値を使い、ルールの開館〜閉館の範囲内に収める
// ※旧デフォルト「08:30」が管理画面に保存されたままでも、ルールの開館時間を優先する（2/1以降に8:30開館のまま残るのを防止）
const LEGACY_HOLIDAY_OPEN = '08:30';
const getHolidayHoursForRule = (rule, operatingHours) => ({
  open: laterTime((operatingHours?.holidayStartTime && operatingHours.holidayStartTime !== LEGACY_HOLIDAY_OPEN) ? operatingHours.holidayStartTime : rule.open, rule.open),
  close: earlierTime(operatingHours?.holidayEndTime || rule.close, rule.close),
});
// 1日あたりの予約上限の案内文（上限なしのルールは空文字）
const getDurationLimitText = (rule) => rule?.durationLimit
  ? `平日 ${rule.durationLimit.weekdayMinutes / 60}時間／土日祝・振替休日 ${rule.durationLimit.holidayMinutes / 60}時間`
  : '';

const getOperatingHoursForDate = (dateStr, operatingHours) => {
  const rule = getRulesForDate(dateStr);
  if (isWeekendOrHoliday(dateStr)) {
    const { open, close } = getHolidayHoursForRule(rule, operatingHours);
    return { open, close, isHolidayType: true };
  }
  return { open: rule.open, close: rule.close, isHolidayType: false };
};

// 現在時刻を定期更新するフック（毎月1日 昼12:00の自動開放をリアルタイム反映）
const useNow = (intervalMs = 30000) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
};

// 団体区分ごとの予約可能上限日を取得するヘルパー（毎月1日 昼12:00開放ルール対応）
const getMaxReservableDateInfo = (groupType, now = new Date()) => {
  const baseMonthDate = new Date(now.getFullYear(), now.getMonth(), 1);
  if (now.getDate() === 1 && now.getHours() < 12) {
    baseMonthDate.setMonth(baseMonthDate.getMonth() - 1);
  }
  const getEndOfMonth = (base, addMonths) => new Date(base.getFullYear(), base.getMonth() + addMonths + 1, 0, 23, 59, 59);

  if (groupType === 'mcc') {
    const maxDate = getEndOfMonth(baseMonthDate, 11);
    return { maxDate, maxDateStr: formatDateStr(maxDate), shortLabel: '1年分保有' };
  }
  if (groupType === 'employee') {
    const maxDate = getEndOfMonth(baseMonthDate, 2);
    return { maxDate, maxDateStr: formatDateStr(maxDate), shortLabel: '3ヶ月分保有' };
  }
  if (groupType === 'external') {
    const maxDate = getEndOfMonth(baseMonthDate, 1);
    return { maxDate, maxDateStr: formatDateStr(maxDate), shortLabel: '2ヶ月分保有' };
  }
  return { maxDate: null, maxDateStr: '', shortLabel: '制限なし' };
};

// --- 1回あたりの予約時間上限（RULE_SCHEDULE に連動。利用日のルールで判定） ---
const getDurationLimitInfo = (dateStr) => {
  if (!dateStr) return null;
  const rule = getRulesForDate(dateStr);
  if (!rule.durationLimit) return null;
  const isHolidayType = isWeekendOrHoliday(dateStr);
  return {
    limitMinutes: isHolidayType ? rule.durationLimit.holidayMinutes : rule.durationLimit.weekdayMinutes,
    label: isHolidayType ? '土日・祝日' : '平日'
  };
};
// 上限超過メッセージを返す（総務区分・上限対象外の日付は null）
// 1日あたりの上限：同じ団体・同じ利用日の有効な予約時間の合計で判定
// existingReservations … 全予約、groupId … 対象団体、excludeId … 変更中の予約（合計から除外）
const getDurationLimitViolation = (dateStr, startTime, endTime, groupType, existingReservations = [], groupId = null, excludeId = null) => {
  if (groupType === 'soumu') return null;
  const info = getDurationLimitInfo(dateStr);
  if (!info) return null;
  const sameDayMinutes = existingReservations
    .filter(r => r.groupId === groupId && r.date === dateStr && r.status !== 'cancelled' && r.id !== excludeId)
    .reduce((sum, r) => sum + calculateDurationMinutes(r.startTime, r.endTime), 0);
  const total = sameDayMinutes + calculateDurationMinutes(startTime, endTime);
  if (total <= info.limitMinutes) return null;
  return `・${dateStr} は${info.label}のため、1日あたりの予約は最大${info.limitMinutes / 60}時間までです（同日の合計 ${(total / 60).toFixed(1)}時間／総務の許可が必要です）。`;
};

// --- iPadチェックイン状況（CheckInApp.jsx が保存する checkedIn / checkInStatus / actualUserCount を表示） ---
// checkInStatus：'checked_in'＝受付済、'no_show_penalized'＝未チェックインでペナルティ付与、'exempted'＝ペナルティ免除
const getCheckInLabel = (res, todayStr, groupsList = []) => {
  if (res.checkedIn) return 'チェックイン済';
  if (res.status === 'cancelled') return '-';
  // 総務の予約は CheckInApp の受付・ペナルティ対象外
  if (res.userType === 'soumu' || groupsList.find(g => g.id === res.groupId)?.type === 'soumu') return '受付対象外（総務）';
  if (res.checkInStatus === 'no_show_penalized') return '未チェックイン（ペナルティ付与）';
  if (res.checkInStatus === 'exempted') return '未チェックイン（免除）';
  const now = new Date();
  const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (res.date < todayStr || (res.date === todayStr && String(res.startTime || '') <= nowHM)) return '未チェックイン';
  return '受付前';
};

// --- ペナルティ・月間枠消費の統一ロジック ---
const isPenaltyTarget = (res) => {
  if (!res || !res.createdAt || !res.date) return false;
  const now = new Date();
  const createdAt = new Date(res.createdAt);
  if (now.getTime() - createdAt.getTime() <= 60 * 60 * 1000) return false;
  const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const resDateZero = parseLocalDate(res.date);
  if (!resDateZero) return false;
  return Math.floor((resDateZero - todayZero) / 86400000) <= 0;
};

// 全画面で統一した月間枠消費の判定関数
const isQuotaConsuming = (res) => {
  if (!res) return false;
  if (res.status !== 'cancelled') return true;
  if (res.quotaReturned === true) return false;
  if (
    res.cancelReason === '災害等による特例免除' ||
    res.cancelReason === '免除・枠戻し' ||
    res.cancelReason === '前日までの通常キャンセル'
  ) {
    return false;
  }
  // 当日キャンセル（ペナルティ対象）や管理者の「取消(枠消費)」は枠を消費したままにする
  return true;
};

// --- サブコンポーネント ---
function TabButton({ icon, label, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`flex-1 flex flex-col items-center justify-center py-2 px-3 sm:py-3 sm:px-4 gap-1 transition-all duration-200 border-b-4 ${isActive ? 'border-white text-white bg-blue-700' : 'border-transparent text-blue-200 hover:text-white hover:bg-blue-800'}`}>
      {React.cloneElement(icon, { className: `${icon.props.className || ''} w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'animate-bounce' : ''}` })}
      <span className="text-[10px] sm:text-xs font-black">{label}</span>
    </button>
  );
}

function CourtButton({ label, active, occupied, onClick }) {
  return (
    <button type="button" disabled={occupied} onClick={onClick} className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl font-bold text-xl transition-all shadow flex items-center justify-center relative ${occupied ? 'bg-red-50 text-red-300 border-2 border-red-100 cursor-not-allowed opacity-60' : active ? 'bg-blue-600 text-white shadow-blue-400/40 border-2 border-blue-400 scale-105' : 'bg-white text-gray-500 border-2 border-gray-100 hover:border-blue-400 hover:text-blue-500'}`}>
      {label}
      {occupied && <X className="absolute h-3 w-3 text-red-300 bottom-1 right-1" />}
    </button>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3">{label}</label>
      <input type={type} required placeholder={placeholder} value={value} onChange={(e)=>onChange(e.target.value)} className="bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white p-3.5 rounded-2xl w-full text-base font-bold outline-none transition-all shadow-inner" />
    </div>
  );
}

function TimeGridSelector({ selectedDate, reservations, closedDays = [], operatingHours, currentStartTime, currentEndTime, currentFacilities, currentCourts, isAdmin, maxSelectableMinutes = null, onSelectionChange }) {
  // 利用者は上限時間（残り時間）を超える幅をドラッグできない（30分単位）
  const maxSlots = (!isAdmin && maxSelectableMinutes !== null) ? Math.floor(maxSelectableMinutes / 30) : null;
  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  // タップ（クリック）で範囲選択：1回目＝開始枠、2回目＝終了枠
  const [tapAnchor, setTapAnchor] = useState(null);
  const [tapNotice, setTapNotice] = useState('');
  const lastTouchAtRef = useRef(0);
  useEffect(() => { setTapAnchor(null); setTapNotice(''); }, [selectedDate]);

  const occupiedMap = useMemo(() => {
    const map = {};
    const dayClosedEvents = closedDays.filter(cd => cd.date === selectedDate);
    const { open, close } = getOperatingHoursForDate(selectedDate, operatingHours);

    RESOURCES.forEach((res, rIndex) => {
      TIME_SLOTS.forEach((t, cIndex) => {
        const start = t; const end = END_TIMES[cIndex];
        const isOutsideHours = start < open || end > close;
        const isClosedSlot = dayClosedEvents.some(cd => {
          if (!cd.startTime || !cd.endTime) return true;
          return isTimeOverlapping(start, end, cd.startTime, cd.endTime);
        });
        const isOccupiedByRes = reservations.some(r => {
          if (r.date !== selectedDate || r.status === 'cancelled') return false; 
          if (!isTimeOverlapping(start, end, r.startTime, r.endTime)) return false;
          if (res.type === '体育館' && String(r.place||"").includes('体育館') && Array.isArray(r.courts) && r.courts.includes(res.id)) return true;
          if (res.type === '多目的室' && String(r.place||"").includes('多目的室')) return true;
          return false;
        });
        if (isOutsideHours) map[`${rIndex}-${cIndex}`] = 'outside';
        else if (isClosedSlot) map[`${rIndex}-${cIndex}`] = 'closed';
        else if (isOccupiedByRes) map[`${rIndex}-${cIndex}`] = 'occupied';
        else map[`${rIndex}-${cIndex}`] = false;
      });
    });
    return map;
  }, [selectedDate, reservations, closedDays, operatingHours]);

  const dragRect = useMemo(() => {
    if (!isDragging || !dragStart || !dragCurrent) return null;
    const minR = Math.min(dragStart.r, dragCurrent.r);
    const maxR = Math.max(dragStart.r, dragCurrent.r);
    const minC = Math.min(dragStart.c, dragCurrent.c);
    const maxC = Math.max(dragStart.c, dragCurrent.c);
    let conflict = false;
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (occupiedMap[`${r}-${c}`]) { conflict = true; break; }
      }
    }
    return { minR, maxR, minC, maxC, conflict };
  }, [isDragging, dragStart, dragCurrent, occupiedMap]);

  const handleMouseDown = (r, c, status) => {
    if (Date.now() - lastTouchAtRef.current < 800) return; // タッチ後の疑似マウス操作は無視
    if (status) return;
    if (maxSlots !== null && maxSlots < 1) return alert('この日の予約上限時間に達しているため、これ以上は予約できません。\n※上限を超えて利用したい場合は、総務にご相談ください。');
    setIsDragging(true); setDragStart({ r, c }); setDragCurrent({ r, c });
  };
  const handleMouseEnter = (r, c) => {
    if (!isDragging) return;
    let nextC = c;
    if (maxSlots !== null && dragStart) {
      nextC = Math.min(Math.max(c, dragStart.c - (maxSlots - 1)), dragStart.c + (maxSlots - 1));
    }
    setDragCurrent({ r, c: nextC });
  };
  // --- タップ（クリック）で範囲選択 ---
  const LIMIT_MSG = 'この日の予約上限時間に達しているため、これ以上は予約できません。\n※上限を超えて利用したい場合は、総務にご相談ください。';
  const handleTapCell = (r, c) => {
    if (occupiedMap[`${r}-${c}`]) return;
    if (maxSlots !== null && maxSlots < 1) { alert(LIMIT_MSG); return; }
    const res = RESOURCES[r];
    // 1回目：開始枠を決めて、その30分を仮選択
    if (!tapAnchor) {
      setTapAnchor({ r, c });
      setTapNotice(`開始：${res.name} ${TIME_SLOTS[c]}〜　終了したい枠をタップしてください（同じ枠をもう一度タップで解除）`);
      onSelectionChange({ startTime: TIME_SLOTS[c], endTime: END_TIMES[c], facilities: [res.type], courts: res.type === '体育館' ? [res.id] : [] });
      return;
    }
    // 同じ枠をもう一度：開始枠の指定を解除（30分の選択は残す）
    if (tapAnchor.r === r && tapAnchor.c === c) {
      setTapAnchor(null); setTapNotice('');
      return;
    }
    // 2回目：開始枠〜タップした枠までをまとめて選択
    const minR = Math.min(tapAnchor.r, r); const maxR = Math.max(tapAnchor.r, r);
    let minC = Math.min(tapAnchor.c, c); let maxC = Math.max(tapAnchor.c, c);
    let clamped = false;
    if (maxSlots !== null && (maxC - minC + 1) > maxSlots) {
      clamped = true;
      if (c >= tapAnchor.c) { minC = tapAnchor.c; maxC = tapAnchor.c + maxSlots - 1; }
      else { maxC = tapAnchor.c; minC = tapAnchor.c - maxSlots + 1; }
    }
    for (let rr = minR; rr <= maxR; rr++) {
      for (let cc = minC; cc <= maxC; cc++) {
        if (occupiedMap[`${rr}-${cc}`]) {
          setTapNotice('空いていない時間（予約済み・休館・時間外）が含まれています。別の終了枠をタップしてください。');
          return;
        }
      }
    }
    const facilities = new Set(); const courts = [];
    for (let rr = minR; rr <= maxR; rr++) {
      facilities.add(RESOURCES[rr].type);
      if (RESOURCES[rr].type === '体育館') courts.push(RESOURCES[rr].id);
    }
    onSelectionChange({ startTime: TIME_SLOTS[minC], endTime: END_TIMES[maxC], facilities: Array.from(facilities), courts });
    setTapAnchor(null);
    setTapNotice(clamped ? `1日の上限を超えるため、${TIME_SLOTS[minC]}〜${END_TIMES[maxC]} までにして選択しました。` : '');
  };

  // --- スマホ対応：長押し（約0.3秒）してからなぞる／タップで範囲選択 ---
  const gridRef = useRef(null);
  const latestRef = useRef({});
  const touchRef = useRef({ timer: null, startX: 0, startY: 0, cell: null, dragging: false, moved: false });
  latestRef.current = { occupiedMap, maxSlots, handleMouseDown: null, handleMouseEnter: null, handleMouseUp: null, handleTapCell: null, onSelectionChange };
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const getCell = (x, y) => {
      const target = document.elementFromPoint(x, y);
      const td = target && target.closest ? target.closest('td[data-c]') : null;
      if (!td || !el.contains(td)) return null;
      return { r: Number(td.dataset.r), c: Number(td.dataset.c) };
    };
    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const cell = getCell(t.clientX, t.clientY);
      if (!cell) return;
      const st = touchRef.current;
      st.cell = cell; st.startX = t.clientX; st.startY = t.clientY; st.dragging = false; st.moved = false;
      clearTimeout(st.timer);
      st.timer = setTimeout(() => {
        const L = latestRef.current;
        if (st.moved || L.occupiedMap[`${cell.r}-${cell.c}`]) return;
        st.dragging = true;
        if (navigator.vibrate) navigator.vibrate(20);
        L.handleMouseDown(cell.r, cell.c, false);
      }, 300);
    };
    const onTouchMove = (e) => {
      const st = touchRef.current;
      const t = e.touches[0];
      if (!st.dragging) {
        if (Math.abs(t.clientX - st.startX) > 8 || Math.abs(t.clientY - st.startY) > 8) { st.moved = true; clearTimeout(st.timer); }
        return; // 長押し前の指の動きは通常スクロール
      }
      e.preventDefault(); // なぞり中は画面スクロールを止める
      const cell = getCell(t.clientX, t.clientY);
      if (cell) latestRef.current.handleMouseEnter(cell.r, cell.c);
    };
    const onTouchEnd = (e) => {
      const st = touchRef.current;
      clearTimeout(st.timer);
      const L = latestRef.current;
      if (st.dragging) {
        lastTouchAtRef.current = Date.now();
        if (e && e.cancelable) e.preventDefault();
        L.handleMouseUp();
      } else if (!st.moved && st.cell) {
        // タップ：1回目＝開始枠、2回目＝終了枠で範囲選択
        lastTouchAtRef.current = Date.now();
        if (e && e.cancelable) e.preventDefault(); // 後から来る疑似マウス操作で二重に反応しないようにする
        L.handleTapCell(st.cell.r, st.cell.c);
      }
      st.dragging = false; st.cell = null;
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: false });
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const handleMouseUp = () => {
    // クリック（1枠だけ）の場合は、タップと同じく「開始→終了」の範囲選択として扱う
    if (isDragging && dragRect && dragRect.minR === dragRect.maxR && dragRect.minC === dragRect.maxC) {
      setIsDragging(false); setDragStart(null); setDragCurrent(null);
      handleTapCell(dragRect.minR, dragRect.minC);
      return;
    }
    if (isDragging && dragRect && !dragRect.conflict) {
      setTapAnchor(null); setTapNotice('');
      const facilities = new Set(); const courts = [];
      for (let r = dragRect.minR; r <= dragRect.maxR; r++) {
        const res = RESOURCES[r];
        facilities.add(res.type);
        if (res.type === '体育館') courts.push(res.id);
      }
      onSelectionChange({ startTime: TIME_SLOTS[dragRect.minC], endTime: END_TIMES[dragRect.maxC], facilities: Array.from(facilities), courts: courts });
    }
    setIsDragging(false); setDragStart(null); setDragCurrent(null);
  };
  latestRef.current.handleMouseDown = handleMouseDown;
  latestRef.current.handleMouseEnter = handleMouseEnter;
  latestRef.current.handleMouseUp = handleMouseUp;
  latestRef.current.handleTapCell = handleTapCell;

  return (
    <>
    {tapNotice && (
      <p className={`text-[11px] font-black mb-2 px-3 py-2 rounded-xl border ${tapAnchor ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>{tapNotice}</p>
    )}
    <div ref={gridRef} className="overflow-x-auto border-2 border-blue-100 rounded-2xl bg-white shadow-inner select-none relative max-w-full pb-2">
      <table className="w-full text-xs min-w-[1000px] border-collapse bg-white">
        <thead>
          <tr>
            <th className="sticky left-0 bg-blue-50 z-20 p-2 border-b-2 border-r-2 border-blue-100 text-blue-900 font-bold min-w-[120px] shadow-[2px_0_5px_rgba(0,0,0,0.05)] text-left">施設 / コート</th>
            {TIME_SLOTS.map((t) => <th key={t} className="border-b-2 border-r border-blue-50 p-1 font-mono text-gray-500 font-bold min-w-[40px] text-[10px] text-center">{t}</th>)}
          </tr>
        </thead>
        <tbody onMouseLeave={() => setIsDragging(false)} onMouseUp={handleMouseUp}>
          {RESOURCES.map((resource, rIndex) => (
            <tr key={resource.id}>
              <td className="sticky left-0 bg-white z-10 p-2 border-b border-r-2 border-gray-100 font-bold text-gray-700 whitespace-nowrap text-xs shadow-[2px_0_5px_rgba(0,0,0,0.05)]">{resource.name}</td>
              {TIME_SLOTS.map((t, cIndex) => {
                const status = occupiedMap[`${rIndex}-${cIndex}`];
                let cellClass = "border-b border-r border-gray-100 p-0 h-8 transition-colors ";
                
                if (status === 'outside') cellClass += "bg-slate-200 bg-[repeating-linear-gradient(-45deg,transparent,transparent_4px,rgba(71,85,105,0.18)_4px,rgba(71,85,105,0.18)_8px)] cursor-not-allowed ";
                else if (status === 'closed') cellClass += "bg-red-50 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(239,68,68,0.2)_4px,rgba(239,68,68,0.2)_8px)] cursor-not-allowed ";
                else if (status === 'occupied') cellClass += "bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(0,0,0,0.05)_4px,rgba(0,0,0,0.05)_8px)] bg-gray-200 cursor-not-allowed ";
                else cellClass += "cursor-crosshair hover:bg-blue-50 ";

                if (dragRect && rIndex >= dragRect.minR && rIndex <= dragRect.maxR && cIndex >= dragRect.minC && cIndex <= dragRect.maxC) {
                  cellClass += dragRect.conflict ? "bg-red-400 opacity-80 " : "bg-blue-400 opacity-80 ";
                } else if (!isDragging && !status) {
                  const isSelected = currentStartTime <= TIME_SLOTS[cIndex] && currentEndTime >= END_TIMES[cIndex] &&
                    ((resource.type === '体育館' && currentFacilities.includes('体育館') && currentCourts.includes(resource.id)) ||
                    (resource.type === '多目的室' && currentFacilities.includes('多目的室')));
                  if (isSelected) cellClass += "bg-blue-600 shadow-inner ";
                }
                const isAnchor = !!tapAnchor && tapAnchor.r === rIndex && tapAnchor.c === cIndex;
                return (
                  <td key={t} title={status === 'outside' ? '営業時間外' : status === 'closed' ? '休館・制限時間帯' : status === 'occupied' ? '予約済み' : `${t}〜${END_TIMES[cIndex]}`} className={cellClass} style={isAnchor ? { backgroundColor: '#fb923c', boxShadow: 'inset 0 0 0 2px #c2410c' } : undefined} data-r={rIndex} data-c={cIndex} onMouseDown={() => handleMouseDown(rIndex, cIndex, status)} onMouseEnter={() => handleMouseEnter(rIndex, cIndex)}>
                      <div className="w-full h-full"></div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

// --- 提案D：パスワード任意変更モーダル ---
function ChangePasswordModal({ loggedInGroup, onClose, onSuccess }) {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(await verifyGroupPassword(loggedInGroup, currentPass))) {
      return alert('現在のパスワードが正しくありません。');
    }
    if (newPass.length < 6) {
      return alert('新しいパスワードは6文字以上で設定してください。');
    }
    if (newPass === 'kaiteki-user') {
      return alert('初期パスワード（kaiteki-user）以外のパスワードを設定してください。');
    }
    if (newPass !== confirmPass) {
      return alert('新しいパスワードと確認用パスワードが一致しません。');
    }

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', loggedInGroup.id), await buildPasswordFields(newPass));
      onSuccess('パスワードを変更しました');
    } catch (err) {
      console.error(err);
      alert('パスワードの変更に失敗しました。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl w-full max-w-md space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-black text-blue-900 flex items-center"><KeyRound className="mr-2 text-blue-500 w-5 h-5" /> パスワードの変更</h3>
            <p className="text-xs font-bold text-gray-500 mt-1">{loggedInGroup?.name} ({loggedInGroup?.authId})</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">現在のパスワード</label>
            <input type={showPass ? 'text' : 'password'} required value={currentPass} onChange={e => setCurrentPass(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-500 focus:bg-white p-3 rounded-xl font-bold outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">新しいパスワード（6文字以上）</label>
            <input type={showPass ? 'text' : 'password'} required value={newPass} onChange={e => setNewPass(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-500 focus:bg-white p-3 rounded-xl font-bold outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">新しいパスワード（確認用）</label>
            <input type={showPass ? 'text' : 'password'} required value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="w-full bg-gray-50 border-2 border-gray-100 focus:border-blue-500 focus:bg-white p-3 rounded-xl font-bold outline-none" />
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-gray-500 cursor-pointer select-none pt-1">
            <input type="checkbox" checked={showPass} onChange={e => setShowPass(e.target.checked)} className="rounded text-blue-600" />
            パスワードを表示する
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">キャンセル</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-md flex items-center justify-center">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : '変更する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- 予約編集モーダル（🔴①休館時間チェック＆②営業時間外チェック対応） ---
function EditReservationModal({ reservation, groups, allReservations, closedDays, operatingHours, isAdmin, onClose, onSuccess }) {
  const [startTime, setStartTime] = useState(reservation.startTime || '');
  const [endTime, setEndTime] = useState(reservation.endTime || '');
  const initialFacilities = [];
  if (String(reservation.place||"").includes('体育館')) initialFacilities.push('体育館');
  if (String(reservation.place||"").includes('多目的室')) initialFacilities.push('多目的室');
  const [facilities, setFacilities] = useState(initialFacilities);
  const [courts, setCourts] = useState(Array.isArray(reservation.courts) ? reservation.courts : []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const occupiedCourts = useMemo(() => {
    const occCourts = [];
    allReservations.forEach(r => {
      if (r.date === reservation.date && r.id !== reservation.id && r.status !== 'cancelled' && String(r.place||"").includes('体育館') && Array.isArray(r.courts)) {
        if (isTimeOverlapping(startTime, endTime, r.startTime, r.endTime)) {
          occCourts.push(...r.courts);
        }
      }
    });
    return occCourts;
  }, [allReservations, reservation, startTime, endTime]);

  const toggleFacility = (facility) => {
    setFacilities(prev => prev.includes(facility) ? prev.filter(f => f !== facility) : [...prev, facility]);
    if (facility === '体育館' && facilities.includes('体育館')) setCourts([]);
  };
  const toggleCourt = (court) => {
    if (occupiedCourts.includes(court)) return;
    setCourts(prev => prev.includes(court) ? prev.filter(c => c !== court) : [...prev, court].sort());
  };

  const handleUpdate = async () => {
    const todayStr = formatDateStr(new Date());
    if (!isAdmin && String(reservation.date || "") < todayStr) {
      return alert("過去の日付の予約は変更できません。");
    }
    if (!startTime || !endTime) return alert("時間を指定してください。");
    if (String(startTime) >= String(endTime)) return alert("終了時間は開始時間より後に設定してください。");
    if (facilities.length === 0) return alert("利用する施設を選択してください。");
    if (facilities.includes('体育館') && courts.length === 0) return alert("コートを選んでください。");
    if (!isAdmin && facilities.includes('体育館') && courts.length > 3) return alert("体育館の利用は最大3面までです。4面以上は原則禁止されています。");

    if (facilities.includes('体育館') && courts.some(c => occupiedCourts.includes(c))) return alert(`指定のコートは既に予約されています。時間を変更してください。`);
    if (facilities.includes('多目的室')) {
      const roomConflict = allReservations.some(r => r.date === reservation.date && r.id !== reservation.id && String(r.place||"").includes('多目的室') && r.status !== 'cancelled' && isTimeOverlapping(startTime, endTime, r.startTime, r.endTime));
      if (roomConflict) return alert(`多目的室は既に予約されています。時間を変更してください。`);
    }

    const groupData = groups.find(g => g.id === reservation.groupId);
    if (!groupData) return alert("団体データが見つかりません");

    let requiresAdminOverride = false;
    let overrideMsgs = [];

    // 営業時間外チェック
    const { open, close, isHolidayType } = getOperatingHoursForDate(reservation.date, operatingHours);
    if (String(startTime) < open || String(endTime) > close) {
      overrideMsgs.push(`・${isHolidayType ? '土日・祝日' : '平日'}の利用可能時間（${open}〜${close}）外です。`);
      requiresAdminOverride = true;
    }

    // 休館日・一部休館時間帯チェック
    const dayClosures = closedDays.filter(cd => cd.date === reservation.date);
    for (const cd of dayClosures) {
      if (!cd.startTime || !cd.endTime) {
        overrideMsgs.push(`・${reservation.date} は終日休館日です（${cd.reason || '理由未設定'}）。`);
        requiresAdminOverride = true;
      } else if (isTimeOverlapping(startTime, endTime, cd.startTime, cd.endTime)) {
        overrideMsgs.push(`・${cd.startTime}〜${cd.endTime} は休館・制限時間帯です（${cd.reason || 'メンテナンス等'}）。`);
        requiresAdminOverride = true;
      }
    }

    // 保有期間チェック
    const now = new Date();
    let baseMonthDate = new Date(now.getFullYear(), now.getMonth(), 1);
    if (now.getDate() === 1 && now.getHours() < 12) baseMonthDate.setMonth(baseMonthDate.getMonth() - 1);
    const getEndOfMonth = (base, addMonths) => new Date(base.getFullYear(), base.getMonth() + addMonths + 1, 0, 23, 59, 59);
    const targetDateObj = parseLocalDate(reservation.date);
    
    if (targetDateObj) {
      if (groupData.type === 'mcc' && targetDateObj > getEndOfMonth(baseMonthDate, 11)) { overrideMsgs.push(`・会社の部活の予約可能期間（1年分保有）を超えています。`); requiresAdminOverride = true; }
      else if (groupData.type === 'employee' && targetDateObj > getEndOfMonth(baseMonthDate, 2)) { overrideMsgs.push(`・従業員の予約可能期間（3ヶ月分保有）を超えています。`); requiresAdminOverride = true; }
      else if (groupData.type === 'external' && targetDateObj > getEndOfMonth(baseMonthDate, 1)) { overrideMsgs.push(`・一般・団体の予約可能期間（2ヶ月分保有）を超えています。`); requiresAdminOverride = true; }
    }

    // 予約時間上限チェック（2/1以降：平日2時間／土日・祝日4時間）
    // 既存予約は保護：利用者が時間を延長する場合のみ上限を判定（管理者は対象外）
    const isExtension = calculateDurationMinutes(startTime, endTime) > calculateDurationMinutes(reservation.startTime, reservation.endTime);
    const durationViolation = (!isAdmin && isExtension)
      ? getDurationLimitViolation(reservation.date, startTime, endTime, groupData.type, allReservations, reservation.groupId, reservation.id)
      : null;
    if (durationViolation) {
      overrideMsgs.push(durationViolation);
      requiresAdminOverride = true;
    }

    // 月間利用枠チェック（統一ロジック）
    const limitType = groupData.limitType || (groupData.isExemptFromLimit ? 'unlimited' : '20');
    const isExempt = limitType === 'unlimited';
    const limitMinutes = limitType === '30' ? 30 * 60 : 20 * 60;
    const monthStr = String(reservation.date || "").substring(0, 7);
    const newMinutes = calculateDurationMinutes(startTime, endTime);

    let currentTotalMinutes = 0;
    const existingResInMonth = allReservations.filter(r => r.groupId === reservation.groupId && String(r.date || "").startsWith(monthStr) && r.id !== reservation.id);
    existingResInMonth.forEach(r => {
      if (isQuotaConsuming(r)) {
        currentTotalMinutes += calculateDurationMinutes(r.startTime, r.endTime);
      }
    });

    if (ENFORCE_MONTHLY_QUOTA && !isExempt && currentTotalMinutes + newMinutes > limitMinutes) {
      overrideMsgs.push(`・月間予約上限（${limitMinutes/60}時間）を超過します。`);
      requiresAdminOverride = true;
    }

    if (requiresAdminOverride) {
      if (isAdmin) {
        if (!window.confirm("【管理者特権】以下の制限に抵触しています：\n" + overrideMsgs.join('\n') + "\n\n無視して変更しますか？")) return;
      } else {
        return alert("予約変更エラー：\n" + overrideMsgs.join('\n') + (overrideMsgs.some(m => m.includes('総務の許可')) ? "\n\n※上限を超えて利用したい場合は、総務にご相談ください。" : ''));
      }
    }

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reservations', reservation.id), { startTime, endTime, place: facilities.join(', '), courts: facilities.includes('体育館') ? courts : null });
      onSuccess("予約内容を変更しました。");
    } catch(e) { alert("変更に失敗しました。"); } 
    finally { setIsSubmitting(false); }
  };

  const { open, close } = getOperatingHoursForDate(reservation.date, operatingHours);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-6">
        <div className="flex justify-between items-start">
          <div><h3 className="text-xl font-black text-blue-900 flex items-center"><Edit2 className="mr-2 text-blue-500 w-5 h-5"/> 予約内容の変更</h3><p className="text-sm font-bold text-gray-500 mt-1">{reservation.name}</p></div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full"><X className="w-5 h-5"/></button>
        </div>
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm font-bold text-blue-800 flex justify-between items-center">
          <span>対象日: {reservation.date}</span>
          <span className="text-xs bg-white px-2 py-1 rounded border border-blue-200">利用可能 {open}〜{close}</span>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><label className="text-[10px] font-bold text-gray-500 uppercase px-1">開始時間</label><input type="time" step="600" value={startTime} onChange={e=>setStartTime(e.target.value)} className="bg-gray-50 p-3 rounded-xl w-full text-center text-lg font-bold border-2 border-transparent focus:border-blue-500 outline-none" /></div>
            <div className="space-y-2"><label className="text-[10px] font-bold text-gray-500 uppercase px-1">終了時間</label><input type="time" step="600" value={endTime} onChange={e=>setEndTime(e.target.value)} className="bg-gray-50 p-3 rounded-xl w-full text-center text-lg font-bold border-2 border-transparent focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase px-1">利用施設</label>
            <div className="flex gap-4">
              {['体育館', '多目的室'].map(facility => (
                <label key={facility} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer font-bold text-sm ${facilities.includes(facility) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                  <input type="checkbox" checked={facilities.includes(facility)} onChange={() => toggleFacility(facility)} className="hidden" />
                  {facilities.includes(facility) ? <CheckSquare className="w-4 h-4 text-blue-500" /> : <div className="h-4 w-4 border-2 border-gray-200 rounded" />} {facility}
                </label>
              ))}
            </div>
          </div>
          {facilities.includes('体育館') && (
            <div className="space-y-3 p-4 bg-gray-100 rounded-2xl">
              <label className="text-xs font-bold text-blue-800 flex justify-between px-1">
                <span>コート選択 * <span className="text-[10px] font-normal text-red-500 ml-2">※最大3面まで</span></span>
                <span className="text-[10px] bg-blue-100 px-2 py-0.5 rounded-full">選択中: {courts.length}/6</span>
              </label>
              <div className="flex justify-center items-center gap-4 sm:gap-8 py-4 bg-gray-200 rounded-[2rem] shadow-inner border-2 border-white">
                <div className="text-[12px] font-black text-gray-400 tracking-widest" style={{ writingMode: 'vertical-rl' }}>用具側</div>
                <div className="flex flex-col gap-4">
                  <CourtButton label="A" active={courts.includes('A')} occupied={occupiedCourts.includes('A')} onClick={() => toggleCourt('A')} />
                  <CourtButton label="B" active={courts.includes('B')} occupied={occupiedCourts.includes('B')} onClick={() => toggleCourt('B')} />
                  <CourtButton label="C" active={courts.includes('C')} occupied={occupiedCourts.includes('C')} onClick={() => toggleCourt('C')} />
                </div>
                <div className="flex flex-col gap-4">
                  <CourtButton label="D" active={courts.includes('D')} occupied={occupiedCourts.includes('D')} onClick={() => toggleCourt('D')} />
                  <CourtButton label="E" active={courts.includes('E')} occupied={occupiedCourts.includes('E')} onClick={() => toggleCourt('E')} />
                  <CourtButton label="F" active={courts.includes('F')} occupied={occupiedCourts.includes('F')} onClick={() => toggleCourt('F')} />
                </div>
                <div className="text-[12px] font-black text-gray-400 tracking-widest" style={{ writingMode: 'vertical-rl' }}>入口側</div>
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-3 pt-4">
          <button onClick={onClose} disabled={isSubmitting} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">キャンセル</button>
          <button onClick={handleUpdate} disabled={isSubmitting} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-md flex items-center justify-center">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : '変更を保存する'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- メインアプリケーション ---
export default function App() {
  const [isPortalAuthorized, setIsPortalAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState('calendar');
  const [toastMessage, setToastMessage] = useState(null);
  const [preSelectedDate, setPreSelectedDate] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [portalIdInput, setPortalIdInput] = useState('');
  const [portalPassInput, setPortalPassInput] = useState('');
  // 🔴④ 常に最新の団体データ（ペナルティ回数等）を参照するためIDのみ保持し、groupsから導出
  const [loggedInGroupId, setLoggedInGroupId] = useState(null);
  const [requirePasswordChange, setRequirePasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const isAdmin = isAdminMode || !!(user && user.email);
  const [reservations, setReservations] = useState([]);
  const [closedDays, setClosedDays] = useState([]);
  const [groups, setGroups] = useState([]); 
  const [reports, setReports] = useState([]); 
  const [announcementText, setAnnouncementText] = useState(''); 
  const [penaltySettings, setPenaltySettings] = useState({ secondPenaltyDays: 30 });
  const [operatingHours, setOperatingHours] = useState({ holidayStartTime: '08:00', holidayEndTime: '21:00' });
  const [isLoading, setIsLoading] = useState(true);
  const [editingReservation, setEditingReservation] = useState(null);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);
  const [remainingLockTime, setRemainingLockTime] = useState(0);
  const MAX_ATTEMPTS = 5; const LOCKOUT_DURATION = 5 * 60 * 1000; 

  const loggedInGroup = useMemo(() => {
    if (!loggedInGroupId) return null;
    return groups.find(g => g.id === loggedInGroupId) || null;
  }, [groups, loggedInGroupId]);

  // FontAwesome CDN 動的読み込み
  useEffect(() => {
    const linkId = 'font-awesome-cdn';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const storedAttempts = parseInt(localStorage.getItem('gym_login_attempts') || '0', 10);
    const storedLockout = parseInt(localStorage.getItem('gym_lockout_until') || '0', 10);
    setLoginAttempts(storedAttempts);
    if (storedLockout > Date.now()) setLockoutUntil(storedLockout);
    else if (storedLockout !== 0) { localStorage.removeItem('gym_login_attempts'); localStorage.removeItem('gym_lockout_until'); setLoginAttempts(0); setLockoutUntil(null); }
  }, []);

  useEffect(() => {
    let timer;
    if (lockoutUntil && lockoutUntil > Date.now()) {
      setRemainingLockTime(Math.ceil((lockoutUntil - Date.now()) / 1000));
      timer = setInterval(() => {
        const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
        if (remaining <= 0) {
          clearInterval(timer); setLockoutUntil(null); setLoginAttempts(0); localStorage.removeItem('gym_login_attempts'); localStorage.removeItem('gym_lockout_until'); setRemainingLockTime(0);
        } else { setRemainingLockTime(remaining); }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          try { await signInWithCustomToken(auth, __initial_auth_token); } catch (e) { await signInAnonymously(auth); }
        } else { await signInAnonymously(auth); }
      } catch (error) { console.error("Auth init error", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => { setUser(u); if (!u) setIsLoading(false); });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setIsLoading(false); return; }
    setIsLoading(true);
    const fallbackTimer = setTimeout(() => { setIsLoading(false); }, 5000);
    const groupsRef = collection(db, 'artifacts', appId, 'public', 'data', 'groups');
    const unsubGroups = onSnapshot(groupsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGroups(data.sort((a,b) => String(a.name || "").localeCompare(String(b.name || ""), 'ja')));
    }, (err) => console.error(err));

    let unsubRes = () => {}; let unsubClosed = () => {}; let unsubReports = () => {}; let unsubAnnounce = () => {}; let unsubPenSettings = () => {}; let unsubOpHours = () => {};
    if (isAdmin || isPortalAuthorized) {
      const resRef = collection(db, 'artifacts', appId, 'public', 'data', 'reservations');
      unsubRes = onSnapshot(resRef, (snapshot) => {
        clearTimeout(fallbackTimer);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setReservations(data); setIsLoading(false);
      }, (err) => { clearTimeout(fallbackTimer); console.error(err); setIsLoading(false); });

      const closedRef = collection(db, 'artifacts', appId, 'public', 'data', 'closed_days');
      unsubClosed = onSnapshot(closedRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); setClosedDays(data);
      }, (err) => console.error(err));

      const reportsRef = collection(db, 'artifacts', appId, 'public', 'data', 'reports');
      unsubReports = onSnapshot(reportsRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); setReports(data);
      }, (err) => console.error(err));

      const announceRef = doc(db, 'artifacts', appId, 'public', 'data', 'system_messages', 'announcement');
      unsubAnnounce = onSnapshot(announceRef, (docSnap) => {
        if (docSnap.exists()) setAnnouncementText(docSnap.data().text || ''); else setAnnouncementText('');
      }, (err) => console.error(err));

      const penSettingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'penalty');
      unsubPenSettings = onSnapshot(penSettingsRef, (docSnap) => {
        if (docSnap.exists()) setPenaltySettings({ secondPenaltyDays: docSnap.data().secondPenaltyDays ?? 30 });
      }, (err) => console.error(err));

      const opHoursRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'operating_hours');
      unsubOpHours = onSnapshot(opHoursRef, (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setOperatingHours({
            holidayStartTime: d.holidayStartTime || '08:00',
            holidayEndTime: d.holidayEndTime || '21:00'
          });
        }
      }, (err) => console.error(err));
    } else { setIsLoading(false); clearTimeout(fallbackTimer); }

    return () => { clearTimeout(fallbackTimer); unsubGroups(); unsubRes(); unsubClosed(); unsubReports(); unsubAnnounce(); unsubPenSettings(); unsubOpHours(); };
  }, [user, isAdmin, isPortalAuthorized]);

  const showToast = (msg) => { setToastMessage(msg); setTimeout(() => setToastMessage(null), 3000); };

  const handlePortalLogin = async (e) => {
    e.preventDefault();
    if (lockoutUntil && lockoutUntil > Date.now()) return;
    const candidates = groups.filter(g => String(g.authId || "").trim().toUpperCase() === portalIdInput.trim().toUpperCase());
    let group = null;
    try {
      for (const g of candidates) { if (await verifyGroupPassword(g, portalPassInput)) { group = g; break; } }
    } catch (err) { console.error(err); return alert('ログイン処理でエラーが発生しました。https のページで開いているか確認してください。'); }
    if (group) {
      setLoggedInGroupId(group.id); setLoginAttempts(0); setLockoutUntil(null); localStorage.removeItem('gym_login_attempts'); localStorage.removeItem('gym_lockout_until');
      // 旧方式（平文）のパスワードが残っている団体は、ログイン成功時に自動で暗号化して平文を削除
      if (group.password && !group.passwordHash) {
        try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', group.id), await buildPasswordFields(portalPassInput)); } catch (err) { console.warn('password migration skipped:', err); }
      }
      if (portalPassInput === DEFAULT_GROUP_PASSWORD) { setRequirePasswordChange(true); } 
      else { setIsPortalAuthorized(true); setPortalPassInput(''); }
    } else {
      const newAttempts = loginAttempts + 1; setLoginAttempts(newAttempts); localStorage.setItem('gym_login_attempts', newAttempts);
      if (newAttempts >= MAX_ATTEMPTS) {
        const lockoutTime = Date.now() + LOCKOUT_DURATION; setLockoutUntil(lockoutTime); localStorage.setItem('gym_lockout_until', lockoutTime);
        alert(`パスワードを${MAX_ATTEMPTS}回間違えたため、5分間ロックされました。`);
      } else { alert(`ログインIDまたはパスワードが正しくありません。\n（あと${MAX_ATTEMPTS - newAttempts}回間違えるとロックされます）`); }
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!loggedInGroup) return;
    if (newPassword !== newPasswordConfirm) return alert('新しいパスワードと確認用パスワードが一致しません。');
    if (newPassword.length < 6) return alert('パスワードは6文字以上で設定してください。');
    if (newPassword === 'kaiteki-user') return alert('初期パスワード以外のパスワードを設定してください。');
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', loggedInGroup.id), await buildPasswordFields(newPassword));
      setIsPortalAuthorized(true); setRequirePasswordChange(false); setPortalPassInput(''); setNewPassword(''); setNewPasswordConfirm('');
      showToast('パスワードを変更してログインしました');
    } catch(err) { console.error(err); alert('パスワードの更新に失敗しました。'); }
  };

  // テスト用の簡易管理者ログイン（パスワード「admin」）。本番では false のままにしてください。
  const ALLOW_SIMPLE_ADMIN_LOGIN = false;
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, emailInput, passInput);
      setShowLoginModal(false); setEmailInput(''); setPassInput(''); setActiveTab('admin'); setIsPortalAuthorized(true); setLoggedInGroupId(null); showToast('管理者としてログインしました');
    } catch (error) {
      if (ALLOW_SIMPLE_ADMIN_LOGIN && (passInput === "admin" || (emailInput === "admin@example.com" && passInput === "admin"))) {
        setShowLoginModal(false); setEmailInput(''); setPassInput(''); setActiveTab('admin'); setIsAdminMode(true); setIsPortalAuthorized(true); setLoggedInGroupId(null); showToast('管理者としてログインしました（簡易認証）');
      } else { alert('メールアドレスまたはパスワードが正しくありません。'); }
    }
  };

  const handleAdminLogout = async () => {
    try { await signOut(auth); await signInAnonymously(auth); } catch (error) { console.error(error); } 
    finally { setIsAdminMode(false); setActiveTab('calendar'); setIsPortalAuthorized(false); setLoggedInGroupId(null); showToast('ログアウトしました'); }
  };

  const handleCalendarDelete = async (targetRes) => {
    const todayStr = formatDateStr(new Date());
    if (!isAdmin && targetRes.groupId !== loggedInGroup?.id) return alert("他の団体の予約はキャンセルできません。");
    if (!isAdmin && String(targetRes.date || "") < todayStr) return alert("過去の日付の予約はキャンセルできません。");

    const willPenalty = isPenaltyTarget(targetRes);
    let isExemptChecked = false;

    if (willPenalty) {
      if (isAdmin) {
        if (!window.confirm("【警告：ペナルティ対象期間のキャンセルです】\n\nこの予約を取り消しますか？")) return;
        isExemptChecked = window.confirm("このキャンセルを災害等による「特例免除（ペナルティなし・枠戻し）」扱いにしますか？\n\n・「OK」を選ぶと免除されます\n・「キャンセル」を選ぶとペナルティが付与されます");
      } else {
        if (!window.confirm(`【警告：ペナルティ対象のキャンセルです】\n\nこのキャンセルは当日・無断キャンセルのため、ペナルティ（予約停止）${ENFORCE_MONTHLY_QUOTA ? 'および月間枠消費' : ''}の対象となります。\n本当にキャンセルを実行しますか？`)) return;
      }
    } else {
      if (!window.confirm(`【${targetRes.name}】の予約を取り消しますか？\n${ENFORCE_MONTHLY_QUOTA ? '（※前日までの通常キャンセルのため、月間利用枠は戻ります）' : ''}`)) return;
    }

    try {
      const resRef = doc(db, 'artifacts', appId, 'public', 'data', 'reservations', targetRes.id);
      const returnQuota = !willPenalty || isExemptChecked;
      const reason = isExemptChecked
        ? '災害等による特例免除'
        : (!willPenalty ? '前日までの通常キャンセル' : '当日キャンセル(カレンダーから)');
      await runTransaction(db, async (tx) => {
        const rSnap = await tx.get(resRef);
        if (!rSnap.exists() || rSnap.data().status === 'cancelled') return;
        const writeGroup = (willPenalty && !isExemptChecked) ? await addGroupPenaltyInTx(tx, targetRes.groupId, 1, penaltySettings.secondPenaltyDays) : null;
        tx.update(resRef, { status: 'cancelled', cancelReason: reason, quotaReturned: returnQuota });
        if (writeGroup) writeGroup();
      });
      showToast('予約を取り消しました');
    } catch (err) { alert("削除に失敗しました。"); }
  };

  const handleCalendarEdit = (targetRes) => {
    const todayStr = formatDateStr(new Date());
    if (!isAdmin && targetRes.groupId !== loggedInGroup?.id) return alert("他の団体の予約は変更できません。");
    if (!isAdmin && String(targetRes.date || "") < todayStr) return alert("過去の日付の予約は変更できません。");
    setEditingReservation(targetRes);
  };

  if (!isPortalAuthorized && !isAdmin) {
    const isLocked = lockoutUntil && lockoutUntil > Date.now();
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4 relative font-sans">
        <button 
          onClick={() => setShowLoginModal(true)} 
          className="absolute top-4 right-4 bg-blue-800 text-blue-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 flex items-center gap-2 shadow-lg transition-colors"
        >
          <ShieldCheck className="w-4 h-4" /> 管理者ログイン
        </button>

        <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md text-center space-y-8 animate-in zoom-in duration-500 z-10 mt-8">
          <div className="flex justify-center">
            <div className={`p-4 rounded-3xl select-none ${isLocked ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
              {isLocked ? <Lock className="w-12 h-12" /> : <UserCircle className="w-12 h-12" />}
            </div>
          </div>
          <div className="space-y-2"><h1 className="text-3xl font-black text-blue-950">KAITEKIケミカル体育館</h1><p className="text-gray-500 font-bold">予約システム 利用者ログイン</p></div>
          {requirePasswordChange ? (
             <form onSubmit={handlePasswordChange} className="space-y-6 animate-in fade-in slide-in-from-right-4">
               <div className="bg-yellow-50 p-4 rounded-2xl border border-yellow-200 text-sm font-bold text-yellow-800 text-left mb-6 shadow-sm"><AlertTriangle className="w-5 h-5 inline-block mr-1 mb-1 text-yellow-600" /> セキュリティのため、初期パスワードからの変更が必要です。新しいパスワードを設定してください。</div>
               <div className="space-y-1 relative">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-left px-4">新しいパスワード (6文字以上)</label>
                 <input type={showPassword ? "text" : "password"} required autoFocus value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-gray-50 border-4 border-transparent focus:border-blue-500 focus:bg-white p-4 rounded-[2rem] text-center text-xl tracking-[0.3em] outline-none transition-all shadow-inner" />
                 <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-8 text-gray-400 p-2">{showPassword ? <X className="w-5 h-5"/> : <Check className="w-5 h-5"/>}</button>
               </div>
               <div className="space-y-1 relative">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-left px-4">新しいパスワード (確認用)</label>
                 <input type={showPassword ? "text" : "password"} required value={newPasswordConfirm} onChange={e => setNewPasswordConfirm(e.target.value)} className="w-full bg-gray-50 border-4 border-transparent focus:border-blue-500 focus:bg-white p-4 rounded-[2rem] text-center text-xl tracking-[0.3em] outline-none transition-all shadow-inner" />
               </div>
               <div className="pt-2"><button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-xl hover:bg-blue-700 shadow-xl transition-all active:scale-95">変更してシステムに入る</button><button type="button" onClick={() => {setRequirePasswordChange(false); setLoggedInGroupId(null);}} className="mt-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">キャンセルして戻る</button></div>
             </form>
          ) : isLocked ? (
             <div className="bg-red-50 p-6 rounded-2xl border-2 border-red-200 space-y-3 animate-in fade-in">
               <p className="font-bold text-red-800 text-sm flex items-center justify-center"><AlertTriangle className="w-4 h-4 mr-2" /> セキュリティロック中</p>
               <div className="text-4xl font-black text-red-600 font-mono tracking-widest bg-white py-3 rounded-xl border border-red-100 shadow-inner">{Math.floor(remainingLockTime / 60).toString().padStart(2, '0')}:{(remainingLockTime % 60).toString().padStart(2, '0')}</div>
               <p className="text-xs text-red-500 font-bold leading-relaxed">規定回数パスワードを間違えたため<br/>一時的にアクセスを制限しています</p>
             </div>
          ) : (
            <form onSubmit={handlePortalLogin} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-left px-4">ログインID (団体ID)</label>
                <input type="text" required value={portalIdInput} onChange={e => setPortalIdInput(e.target.value)} className="w-full bg-gray-50 border-4 border-transparent focus:border-blue-500 focus:bg-white p-4 rounded-[2rem] text-center text-xl font-bold tracking-widest outline-none transition-all shadow-inner uppercase" />
              </div>
              <div className="space-y-1 relative">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block text-left px-4">パスワード</label>
                <input type={showPassword ? "text" : "password"} required value={portalPassInput} onChange={e => setPortalPassInput(e.target.value)} className="w-full bg-gray-50 border-4 border-transparent focus:border-blue-500 focus:bg-white p-4 rounded-[2rem] text-center text-xl tracking-[0.3em] outline-none transition-all shadow-inner" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-8 text-gray-400 p-2">{showPassword ? <X className="w-5 h-5"/> : <Check className="w-5 h-5"/>}</button>
              </div>
              {loginAttempts > 0 && <p className="text-xs font-bold text-red-500 text-left px-4 animate-pulse">※ あと {MAX_ATTEMPTS - loginAttempts} 回間違えるとロックされます</p>}
              <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-[2rem] font-black text-xl hover:bg-blue-700 shadow-xl transition-all active:scale-95">ログインしてシステムに入る</button>
            </form>
          )}
        </div>
        {showLoginModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm">
              <h3 className="text-xl font-bold mb-6 flex items-center text-blue-800"><ShieldCheck className="mr-3 w-6 h-6"/>管理者ログイン</h3>
              <form onSubmit={handleAdminLogin}>
                <input type="email" autoFocus value={emailInput} onChange={(e) => setEmailInput(e.target.value)} required className="w-full border-2 border-gray-100 p-3 rounded-xl mb-4 text-sm font-bold focus:border-blue-500 outline-none transition-all shadow-inner" placeholder="管理者メールアドレス" />
                <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} required className="w-full border-2 border-gray-100 p-3 rounded-xl mb-6 text-center text-lg tracking-widest focus:border-blue-500 outline-none transition-all shadow-inner" placeholder="パスワード" />
                <div className="flex space-x-3"><button type="button" onClick={() => setShowLoginModal(false)} className="flex-1 text-gray-500 py-2 font-bold hover:bg-gray-100 rounded-xl transition-colors">閉じる</button><button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95">ログイン</button></div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <header className="bg-blue-800 text-white shadow-md sticky top-0 z-40 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex items-center space-x-3 mb-2 sm:mb-0">
            <Building className="w-8 h-8 text-blue-200" />
            <div>
              <div className="flex items-center flex-wrap gap-y-1">
                <h1 className="text-xl font-bold tracking-tight mr-3 select-none cursor-default" onDoubleClick={() => !isAdmin && setShowLoginModal(true)}>KAITEKIケミカル体育館</h1>
                {isAdmin ? (
                  <div className="flex items-center gap-2"><span className="bg-yellow-400 text-yellow-900 text-[10px] px-2 py-0.5 rounded-full font-black">管理者</span><button onClick={handleAdminLogout} className="flex items-center text-[10px] bg-gray-200 text-gray-700 px-3 py-1 rounded-full font-bold hover:bg-gray-300 shadow-sm"><LogOut className="w-3 h-3 mr-1" />ログアウト</button></div>
                ) : isPortalAuthorized && loggedInGroup ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-black truncate max-w-[140px]">{loggedInGroup.name}</span>
                    {/* 提案D：パスワード任意変更ボタン */}
                    <button onClick={() => setShowChangePasswordModal(true)} className="flex items-center text-[10px] bg-white/15 text-blue-100 px-2.5 py-1 rounded-full font-bold hover:bg-white/25 shadow-sm" title="ログインパスワードを変更する">
                      <KeyRound className="w-3 h-3 mr-1" />PASS変更
                    </button>
                    <button onClick={() => {setIsPortalAuthorized(false); setLoggedInGroupId(null); setRequirePasswordChange(false); setNewPassword(''); setNewPasswordConfirm('');}} className="flex items-center text-[10px] bg-white/20 text-white px-2.5 py-1 rounded-full font-bold hover:bg-white/30 shadow-sm">
                      <LogOut className="w-3 h-3 mr-1" />ログアウト
                    </button>
                  </div>
                ) : null}
              </div>
              <p className="text-[10px] text-blue-200 opacity-80 font-bold">三菱ケミカル / リックスビジネスパートナーズ㈱</p>
            </div>
          </div>
          <nav className="flex space-x-1 bg-blue-900/50 p-1 rounded-lg overflow-x-auto w-full sm:w-auto shadow-inner">
            <TabButton icon={<Calendar />} label="状況" isActive={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} />
            <TabButton icon={<FileText />} label="予約" isActive={activeTab === 'reserve'} onClick={() => { setActiveTab('reserve'); setPreSelectedDate(''); }} />
            <TabButton icon={<XCircle />} label="取消" isActive={activeTab === 'cancel'} onClick={() => setActiveTab('cancel')} />
            <TabButton icon={<MessageSquare />} label="連絡" isActive={activeTab === 'report'} onClick={() => setActiveTab('report')} />
            <TabButton icon={<Info />} label="規約" isActive={activeTab === 'rules'} onClick={() => setActiveTab('rules')} />
            {isAdmin && <TabButton icon={<ShieldCheck className="text-yellow-400" />} label={`管理${reports.filter(r=>r.status==='unread').length > 0 ? '(!)' : ''}`} isActive={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 relative min-h-[500px] print:max-w-none print:px-0 print:py-0 print:m-0">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 bg-opacity-75 z-10 py-20 print:hidden"><Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" /><p className="text-base font-bold text-gray-500">読み込み中...</p></div>
        ) : (
          <div className="w-full space-y-8 print:space-y-0">
            {announcementText && activeTab !== 'admin' && (
              <div className="bg-yellow-50 border-l-[6px] border-yellow-400 p-4 rounded-r-2xl shadow-sm flex items-start animate-in fade-in slide-in-from-top-4 print:hidden">
                <Megaphone className="w-6 h-6 text-yellow-500 mr-3 flex-shrink-0 mt-0.5" />
                <div><h4 className="text-sm font-black text-yellow-800 mb-1 tracking-tight">管理者からのお知らせ</h4><p className="text-sm text-yellow-900 whitespace-pre-wrap font-bold leading-relaxed">{announcementText}</p></div>
              </div>
            )}
            {activeTab === 'calendar' && <CalendarView reservations={reservations} closedDays={closedDays} operatingHours={operatingHours} groups={groups} isAdmin={isAdmin} loggedInGroup={loggedInGroup} onEditClick={handleCalendarEdit} onDeleteClick={handleCalendarDelete} onReserveClick={(d) => {setPreSelectedDate(d); setActiveTab('reserve');}} />}
            {activeTab === 'reserve' && <ReservationForm initialDate={preSelectedDate} reservations={reservations} closedDays={closedDays} operatingHours={operatingHours} groups={groups} user={user} loggedInGroup={loggedInGroup} isAdmin={isAdmin} onSuccess={(msg) => {showToast(msg || '予約が完了しました。'); setActiveTab('calendar');}} />}
            {activeTab === 'cancel' && <CancelView reservations={reservations} groups={groups} penaltySettings={penaltySettings} isAdmin={isAdmin} loggedInGroup={loggedInGroup} onSuccess={(msg) => { showToast(msg || '予約を取り消しました'); setActiveTab('calendar'); }} />}
            {activeTab === 'report' && <ReportView groups={groups} user={user} isAdmin={isAdmin} loggedInGroup={loggedInGroup} onSuccess={(msg) => { showToast(msg); setActiveTab('calendar'); }} />}
            {activeTab === 'rules' && <RulesView operatingHours={operatingHours} penaltySettings={penaltySettings} />}
            {activeTab === 'admin' && isAdmin && <AdminDashboard reservations={reservations} closedDays={closedDays} groups={groups} reports={reports} currentAnnouncement={announcementText} penaltySettings={penaltySettings} operatingHours={operatingHours} onStatusUpdate={() => showToast('更新しました')} />}
          </div>
        )}
      </main>

      {editingReservation && <EditReservationModal reservation={editingReservation} groups={groups} allReservations={reservations} closedDays={closedDays} operatingHours={operatingHours} isAdmin={isAdmin} onClose={() => setEditingReservation(null)} onSuccess={(msg) => { showToast(msg); setEditingReservation(null); }} />}
      {showChangePasswordModal && loggedInGroup && <ChangePasswordModal loggedInGroup={loggedInGroup} onClose={() => setShowChangePasswordModal(false)} onSuccess={(msg) => { showToast(msg); setShowChangePasswordModal(false); }} />}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-8 py-3 rounded-full shadow-2xl flex items-center space-x-3 animate-in slide-in-from-bottom-10 z-50 print:hidden"><CheckSquare className="w-5 h-5 text-green-400" /><span className="text-sm font-bold">{toastMessage}</span></div>
      )}
    </div>
  );
}

// --- 状況（カレンダー）画面 ---
function CalendarView({ reservations, closedDays, operatingHours, groups = [], isAdmin, loggedInGroup, onEditClick, onDeleteClick, onReserveClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(formatDateStr(new Date()));
  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  const now = useNow(30000);
  const todayStr = formatDateStr(now);
  const maxReservableInfo = useMemo(
    () => getMaxReservableDateInfo(loggedInGroup?.type, now),
    [loggedInGroup?.type, now]
  );
  const isPastSelectedDate = selectedDateStr < todayStr;
  const isBeyondReservablePeriod = !isAdmin && Boolean(maxReservableInfo.maxDateStr) && selectedDateStr > maxReservableInfo.maxDateStr;
  const selectedDayReservations = reservations.filter(res => res.date === selectedDateStr && res.status !== 'cancelled');
  const selectedDayClosedInfos = closedDays.filter(cd => cd.date === selectedDateStr);
  const isAllClosedSelected = selectedDayClosedInfos.some(cd => !cd.startTime || !cd.endTime);
  const isPartiallyClosedSelected = selectedDayClosedInfos.length > 0 && !isAllClosedSelected;
  const isReserveDisabled = isAllClosedSelected || (!isAdmin && isPastSelectedDate) || isBeyondReservablePeriod;
  const todaysReservations = useMemo(() => { return reservations.filter(r => r.date === todayStr && r.status !== 'cancelled'); }, [reservations, todayStr]);
  const { open: selectedOpen, close: selectedClose } = getOperatingHoursForDate(selectedDateStr, operatingHours);

  const isCurrentlyUsing = (startTime, endTime) => {
    const now = new Date(); const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [sH, sM] = String(startTime||"").split(':').map(Number);
    const [eH, eM] = String(endTime||"").split(':').map(Number);
    return currentMinutes >= (sH * 60 + sM) && currentMinutes < (eH * 60 + eM);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {isAdmin && (
        <div className="bg-red-50 rounded-2xl border-[3px] border-red-500 shadow-xl overflow-hidden animate-in slide-in-from-top-4">
          <div className="bg-red-500 text-white p-4 flex items-center justify-between"><h3 className="text-lg font-black flex items-center tracking-widest"><AlertTriangle className="w-6 h-6 mr-2 animate-pulse" /> 緊急時：本日の利用状況（安否確認）</h3><span className="bg-red-700 px-3 py-1 rounded-full text-xs font-bold">{todayStr}</span></div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-60 overflow-y-auto">
            {todaysReservations.length === 0 ? <p className="col-span-full text-center text-red-400 font-bold py-4">本日の予約はありません。</p> : (
              todaysReservations.sort((a,b)=>String(a.startTime || "").localeCompare(String(b.startTime || ""))).map(res => {
                const isUsing = isCurrentlyUsing(res.startTime, res.endTime);
                return (
                  <div key={res.id} className={`p-4 rounded-xl border-2 flex flex-col justify-between ${isUsing ? 'bg-red-100 border-red-400 shadow-md' : 'bg-white border-red-100 opacity-70'}`}>
                    <div>
                      <div className="flex justify-between items-center mb-2"><span className="font-black text-red-900 text-lg">{res.startTime} - {res.endTime}</span>{isUsing && <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded animate-pulse">現在利用中</span>}</div>
                      <p className="font-black text-gray-800 text-sm truncate">{res.name}</p><p className="text-xs font-bold text-gray-500 mt-1">{res.place} {res.courts ? `(${Array.isArray(res.courts) ? res.courts.join(', ') : res.courts})` : ''}</p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-red-200/50 flex flex-wrap gap-1 justify-between items-center text-xs font-bold">
                      <span className="text-gray-500">想定人数: {res.userCount}名{res.actualUserCount != null && res.actualUserCount !== '' ? <span className="text-red-800"> ／ 実人数: {res.actualUserCount}名</span> : null}</span>
                      <span className="text-red-700 bg-red-200/50 px-2 py-1 rounded">ID: {groups.find(g => g.id === res.groupId)?.authId || res.authId || '-'}</span>
                    </div>
                    {(() => { const ck = getCheckInLabel(res, todayStr, groups); return <span className={`mt-2 self-start text-[10px] font-black px-2 py-0.5 rounded ${ck === 'チェックイン済' ? 'bg-green-600 text-white' : ck.startsWith('未チェックイン') ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'}`}>{ck}</span>; })()}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center tracking-tight"><CalendarDays className="w-7 h-7 mr-2 text-blue-600"/> 予約状況カレンダー</h2>
        <div className="flex space-x-4 text-xs bg-white px-4 py-2 rounded-xl shadow-sm border font-bold"><span className="flex items-center"><span className="w-3 h-3 rounded-full bg-blue-500 mr-1.5 shadow-sm border border-white"></span>予約確定済</span><span className="flex items-center text-red-500"><Ban className="w-3 h-3 mr-1" />休館日(制限あり)</span></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border p-6">
          <div className="flex justify-between items-center mb-6">
            <button onClick={handlePrevMonth} className="p-2 border rounded-xl hover:bg-gray-50 transition-colors"><ChevronLeft className="w-5 h-5 text-blue-600"/></button>
            <span className="font-bold text-xl text-blue-950">{currentYear}年 {currentMonth}月</span>
            <button onClick={handleNextMonth} className="p-2 border rounded-xl hover:bg-gray-50 transition-colors"><ChevronRight className="w-5 h-5 text-blue-600"/></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-gray-400 text-[10px] font-bold mb-3 uppercase tracking-widest"><div className="text-red-400">Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div className="text-blue-400">Sat</div></div>
          <div className="grid grid-cols-7 gap-2">
            {blanks.map(b => <div key={`b-${b}`} className="p-2"></div>)}
            {days.map(d => {
              const dStr = formatDateStr(new Date(currentYear, currentMonth - 1, d));
              const dayRes = reservations.filter(r => r.date === dStr && r.status !== 'cancelled');
              const dayClosedInfos = closedDays.filter(cd => cd.date === dStr);
              const isAllClosed = dayClosedInfos.some(cd => !cd.startTime || !cd.endTime);
              const isPartiallyClosed = dayClosedInfos.length > 0 && !isAllClosed;
              const isOutOfPeriodDay = !isAdmin && Boolean(maxReservableInfo.maxDateStr) && dStr > maxReservableInfo.maxDateStr;
              const hasApp = dayRes.length > 0;
              const isToday = todayStr === dStr;
              const isHol = isHoliday(dStr);
              const dateObj = new Date(currentYear, currentMonth - 1, d);
              const dayOfWeek = dateObj.getDay();
              
              let dateColor = 'text-gray-700';
              if (isAllClosed || isPartiallyClosed) dateColor = 'text-red-500';
              else if (dStr === selectedDateStr) dateColor = 'text-blue-900';
              else if (isOutOfPeriodDay) dateColor = 'text-gray-400';
              else if (isToday) dateColor = 'text-orange-600';
              else if (dayOfWeek === 0 || isHol) dateColor = 'text-red-500';
              else if (dayOfWeek === 6) dateColor = 'text-blue-500';

              return (
                <button key={d} onClick={() => setSelectedDateStr(dStr)} className={`min-h-[4.5rem] border-2 rounded-xl flex flex-col items-center justify-between p-2 transition-all ${dStr === selectedDateStr ? 'border-blue-600 bg-blue-50 shadow ring-2 ring-blue-100' : 'border-gray-50 hover:border-blue-200 hover:bg-blue-50/50'} ${isToday ? 'bg-orange-50/50' : ''} ${isAllClosed ? 'bg-red-50/30 border-red-100' : ''} ${isPartiallyClosed ? 'bg-orange-50/20 border-orange-100' : ''} ${isOutOfPeriodDay && dStr !== selectedDateStr && !isAllClosed && !isPartiallyClosed ? 'bg-gray-100/70 border-gray-100' : ''} ${isHol && !isAllClosed && !isPartiallyClosed && !isOutOfPeriodDay && dStr !== selectedDateStr ? 'bg-red-50/10' : ''}`}>
                  <div className="flex flex-col items-center"><span className={`text-base font-bold ${dateColor}`}>{d}</span>{isHol && <span className="text-[8px] font-black text-red-500 mt-0.5">祝</span>}</div>
                  <div className="flex flex-col items-center space-y-0.5">{isAllClosed && <span className="text-[8px] font-black text-red-500 tracking-tighter">休館</span>}{isPartiallyClosed && <span className="text-[8px] font-black text-orange-500 tracking-tighter">一部制限</span>}{!isAllClosed && !isPartiallyClosed && isOutOfPeriodDay && <span className="text-[8px] font-bold text-gray-400 tracking-tighter">未開放</span>}<div className="flex space-x-1 mb-1">{hasApp && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm border border-white" />}</div></div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md border overflow-hidden flex flex-col h-full min-h-[500px]">
          <div className="p-5 bg-blue-800 text-white font-bold flex justify-between items-center text-sm border-b-4 border-blue-900">
            <div>
              <span>{String(selectedDateStr).split('-')[1] || ''}月{String(selectedDateStr).split('-')[2] || ''}日 の詳細</span>
              <span className="block text-[10px] text-blue-200 font-normal mt-0.5">利用可能時間: {selectedOpen}〜{selectedClose}</span>
            </div>
            <Clock className="w-5 h-5 opacity-60" />
          </div>
          <div className="p-5 flex-1 overflow-y-auto bg-gray-50/50 space-y-4">
            {(isAllClosedSelected || isPartiallyClosedSelected) && (
              <div className="bg-red-50 border-2 border-red-100 p-4 rounded-xl flex flex-col gap-2 text-red-700 animate-in slide-in-from-top-2">
                <div className="flex items-start space-x-3"><Ban className="w-5 h-5 mt-0.5 flex-shrink-0" /><div><p className="font-black text-sm uppercase tracking-widest">{isAllClosedSelected ? '休館日' : '一部休館（時間指定ブロック）'}</p><p className="text-xs font-bold leading-relaxed">{selectedDayClosedInfos.find(cd => cd.reason)?.reason || 'この日は施設のご利用が制限されています。'}</p></div></div>
                {isPartiallyClosedSelected && <div className="bg-white p-2 rounded text-xs font-bold border border-red-200">制限時間: {selectedDayClosedInfos.filter(cd => cd.startTime).map(cd => `${cd.startTime}~${cd.endTime}`).join(', ')}</div>}
              </div>
            )}
            
            {selectedDayReservations.length > 0 ? (
              <div className="space-y-4">
                {selectedDayReservations.sort((a,b)=>String(a.startTime || "").localeCompare(String(b.startTime || ""))).map(res => {
                   const isMyReservation = Boolean(loggedInGroup?.id && res.groupId === loggedInGroup.id);
                   const isOwnReservation = isAdmin || isMyReservation;
                   const canModify = isOwnReservation && (isAdmin || !isPastSelectedDate);
                   return (
                    <div key={res.id} className={`border-l-8 p-4 rounded-xl shadow transition-all relative group ${canModify ? 'border-orange-500 bg-orange-50/30 hover:scale-[1.02] cursor-pointer' : isOwnReservation ? 'border-orange-300 bg-orange-50/10' : 'border-blue-500 bg-white'}`} onClick={() => canModify && onEditClick(res)}>
                      {canModify && <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2"><button onClick={(e) => { e.stopPropagation(); onDeleteClick(res); }} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-100 flex items-center shadow-sm transition-colors border border-red-200"><Trash2 className="w-3 h-3 mr-1" /> 取消</button></div>}
                      <div className="text-base font-bold text-gray-900 mb-1 tracking-tight pr-28">{res.startTime || '--:--'} - {res.endTime || '--:--'}</div>
                      <div className="text-xs font-bold text-blue-700 my-1 bg-blue-50 px-2 py-0.5 rounded inline-block border border-blue-100">{res.place} {res.courts ? `(${Array.isArray(res.courts) ? res.courts.join(', ') : res.courts})` : ''}</div>
                      <div className="text-[10px] font-bold text-gray-500 border-t pt-2 mt-2 truncate flex items-center gap-2">
                        {isAdmin ? (
                          <>
                            <span>団体: <span className="text-gray-700">{res.name}</span></span>
                            <span className="bg-orange-500 text-white text-[8px] px-1.5 py-0.5 rounded-sm">管理者編集（クリックで変更）</span>
                          </>
                        ) : isMyReservation ? (
                          <>
                            <span>団体: <span className="text-gray-700">{loggedInGroup?.name || res.name}</span></span>
                            <span className="bg-orange-500 text-white text-[8px] px-1.5 py-0.5 rounded-sm">{canModify ? 'あなたの予約（クリックで変更）' : 'あなたの予約（終了）'}</span>
                          </>
                        ) : (
                          <span className="text-gray-400 flex items-center gap-1"><Lock className="w-3 h-3" /> 予約済み（非公開）</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : !isAllClosedSelected && <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4 py-10 opacity-50 grayscale"><CheckSquare className="w-12 h-12" /><p className="text-sm font-bold">予約はありません</p></div>}
          </div>
          <div className="p-5 border-t bg-white space-y-2">
            {isBeyondReservablePeriod && (
              <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center leading-relaxed">
                ※現在の区分（{maxReservableInfo.shortLabel}）では <span className="underline">{maxReservableInfo.maxDateStr.replace(/-/g, '/')}</span> まで予約可能です<br/>
                （毎月1日 昼12:00に翌月分が開放されます）
              </p>
            )}
            <button disabled={isReserveDisabled} onClick={() => onReserveClick(selectedDateStr)} className={`w-full py-3.5 rounded-xl font-bold text-base transition-all active:scale-95 flex items-center justify-center shadow-lg ${isReserveDisabled ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
              {isAllClosedSelected ? (
                <><Ban className="w-4 h-4 mr-2" /> 予約不可（終日休館日）</>
              ) : (!isAdmin && isPastSelectedDate) ? (
                <><Ban className="w-4 h-4 mr-2" /> 過去の日付は予約不可</>
              ) : isBeyondReservablePeriod ? (
                <><Lock className="w-4 h-4 mr-2" /> 予約可能期間外（未開放）</>
              ) : (
                <><Plus className="w-5 h-5 mr-2" /> この日で予約</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- 新規予約画面（🔴②時間チェック、③過去日防止、⑤枠計算統一、🟡①営業時間連動） ---
function ReservationForm({ initialDate, reservations, closedDays, operatingHours, groups, user, loggedInGroup, isAdmin, onSuccess }) {
  const [adminSelectedGroupId, setAdminSelectedGroupId] = useState('');
  const currentGroupId = isAdmin ? adminSelectedGroupId : loggedInGroup?.id;
  const selectedGroupData = groups.find(g => g.id === currentGroupId);
  const userType = selectedGroupData ? selectedGroupData.type : '';
  const groupName = selectedGroupData ? selectedGroupData.name : '';

  const [selectedDate, setSelectedDate] = useState(initialDate || '');
  const [formData, setFormData] = useState({ startTime: '', endTime: '', purpose: '', userCount: '' });
  const [selectedFacilities, setSelectedFacilities] = useState(['体育館']);
  const [selectedCourts, setSelectedCourts] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringEndDate, setRecurringEndDate] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const now = useNow(30000);
  const todayStr = formatDateStr(now);
  const maxReservableInfo = useMemo(
    () => getMaxReservableDateInfo(userType, now),
    [userType, now]
  );
  const isSelectedDateOutOfPeriod = !isAdmin && Boolean(maxReservableInfo.maxDateStr) && Boolean(selectedDate) && selectedDate > maxReservableInfo.maxDateStr;
  const isRecurringEndOutOfPeriod = !isAdmin && isRecurring && Boolean(maxReservableInfo.maxDateStr) && Boolean(recurringEndDate) && recurringEndDate > maxReservableInfo.maxDateStr;

  const maxRecurringCount = useMemo(() => {
    if (userType === 'mcc' || userType === 'soumu') return 53;
    if (userType === 'employee') return 15;
    return 10; 
  }, [userType]);

  const targetDates = useMemo(() => {
    if (!selectedDate) return [];
    let dates = [selectedDate];
    if (isRecurring && recurringEndDate) {
      let current = parseLocalDate(selectedDate);
      const end = parseLocalDate(recurringEndDate);
      if (current && end) {
        while (true) {
          current.setDate(current.getDate() + 7);
          if (current > end) break;
          dates.push(formatDateStr(current));
        }
      }
    }
    return dates;
  }, [selectedDate, isRecurring, recurringEndDate]);

  const partitionedDates = useMemo(() => {
    const valid = []; const closed = [];
    targetDates.forEach(d => {
      const dayClosures = closedDays.filter(cd => cd.date === d);
      const isConflict = dayClosures.some(cd => {
        if (!cd.startTime || !cd.endTime) return true;
        if (formData.startTime && formData.endTime) {
          return isTimeOverlapping(formData.startTime, formData.endTime, cd.startTime, cd.endTime);
        }
        return false;
      });
      if (isConflict) closed.push(d); else valid.push(d);
    });
    return { valid, closed, targetDates };
  }, [targetDates, closedDays, formData.startTime, formData.endTime]);

  const hasClosedDayInTargets = partitionedDates.closed.length > 0;
  const isSelectedDateAllClosed = useMemo(() => { return closedDays.some(cd => cd.date === selectedDate && (!cd.startTime || !cd.endTime)); }, [closedDays, selectedDate]);

  const getOccupiedCourts = (date) => {
    if (!date || !formData.startTime || !formData.endTime || !selectedFacilities.includes('体育館')) return [];
    const occCourts = [];
    reservations.forEach(r => {
      if (r.date === date && r.status !== 'cancelled' && String(r.place||"").includes('体育館') && Array.isArray(r.courts)) {
        if (isTimeOverlapping(formData.startTime, formData.endTime, r.startTime, r.endTime)) {
          occCourts.push(...r.courts);
        }
      }
    });
    return occCourts;
  };

  const occupiedCourts = getOccupiedCourts(selectedDate);

  const toggleFacility = (facility) => {
    setSelectedFacilities(prev => prev.includes(facility) ? prev.filter(f => f !== facility) : [...prev, facility]);
    if (facility === '体育館' && selectedFacilities.includes('体育館')) setSelectedCourts([]);
  };

  const toggleCourt = (court) => {
    if (occupiedCourts.includes(court)) return;
    setSelectedCourts(prev => prev.includes(court) ? prev.filter(c => c !== court) : [...prev, court].sort());
  };

  const toggleEquipment = (item) => setEquipment(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);

  // --- 入力途中でわかるリアルタイムチェック（確認ボタンを押す前に表示） ---
  const selectedMinutes = (formData.startTime && formData.endTime) ? Math.max(0, calculateDurationMinutes(formData.startTime, formData.endTime)) : 0;
  // 1日あたりの上限（利用者のみ・利用日のルールで判定）
  const dailyCapInfo = useMemo(() => {
    if (isAdmin || !selectedDate || !currentGroupId || userType === 'soumu') return null;
    const info = getDurationLimitInfo(selectedDate);
    if (!info) return null;
    const usedMinutes = reservations
      .filter(r => r.groupId === currentGroupId && r.date === selectedDate && r.status !== 'cancelled')
      .reduce((sum, r) => sum + calculateDurationMinutes(r.startTime, r.endTime), 0);
    return { ...info, usedMinutes, remainingMinutes: Math.max(0, info.limitMinutes - usedMinutes) };
  }, [isAdmin, selectedDate, currentGroupId, userType, reservations]);
  // 月間利用枠（選択日の月）
  const monthlyQuotaInfo = useMemo(() => {
    if (!selectedDate || !selectedGroupData) return null;
    const limitType = selectedGroupData.limitType || (selectedGroupData.isExemptFromLimit ? 'unlimited' : '20');
    if (limitType === 'unlimited') return { unlimited: true };
    const limitMinutes = limitType === '30' ? 30 * 60 : 20 * 60;
    const monthStr = String(selectedDate).substring(0, 7);
    const usedMinutes = reservations
      .filter(r => r.groupId === currentGroupId && String(r.date || '').startsWith(monthStr) && isQuotaConsuming(r))
      .reduce((sum, r) => sum + calculateDurationMinutes(r.startTime, r.endTime), 0);
    return { unlimited: false, limitMinutes, usedMinutes, remainingMinutes: Math.max(0, limitMinutes - usedMinutes), monthStr };
  }, [selectedDate, selectedGroupData, reservations, currentGroupId]);
  const selectedDayHours = selectedDate ? getOperatingHoursForDate(selectedDate, operatingHours) : null;
  const isOutsideHoursLive = Boolean(selectedDayHours && formData.startTime && formData.endTime && (formData.startTime < selectedDayHours.open || formData.endTime > selectedDayHours.close));
  const isDailyCapOverLive = Boolean(dailyCapInfo && selectedMinutes > dailyCapInfo.remainingMinutes);
  const isMonthlyOverLive = Boolean(SHOW_MONTHLY_QUOTA_IN_CHECK && monthlyQuotaInfo && !monthlyQuotaInfo.unlimited && selectedMinutes > monthlyQuotaInfo.remainingMinutes);
  const isTooManyCourtsLive = !isAdmin && selectedFacilities.includes('体育館') && selectedCourts.length > 3;
  // --- 空いている時間の候補（選択中のコート・多目的室がすべて空いている時間帯） ---
  const suggestionTargetCourts = selectedFacilities.includes('体育館') ? selectedCourts : [];
  const suggestionUseRoom = selectedFacilities.includes('多目的室');
  const freeWindows = useMemo(() => {
    if (!selectedDate || (suggestionTargetCourts.length === 0 && !suggestionUseRoom)) return [];
    const { open, close } = getOperatingHoursForDate(selectedDate, operatingHours);
    const dayClosures = closedDays.filter(cd => cd.date === selectedDate);
    const dayRes = reservations.filter(r => r.date === selectedDate && r.status !== 'cancelled');
    const isFree = (st, en) => {
      if (st < open || en > close) return false;
      if (dayClosures.some(cd => !cd.startTime || !cd.endTime || isTimeOverlapping(st, en, cd.startTime, cd.endTime))) return false;
      return !dayRes.some(r => isTimeOverlapping(st, en, r.startTime, r.endTime) && (
        (suggestionTargetCourts.length > 0 && String(r.place || '').includes('体育館') && Array.isArray(r.courts) && r.courts.some(c => suggestionTargetCourts.includes(c))) ||
        (suggestionUseRoom && String(r.place || '').includes('多目的室'))
      ));
    };
    const windows = []; let cur = null;
    TIME_SLOTS.forEach((st, i) => {
      const en = END_TIMES[i];
      if (isFree(st, en)) {
        if (cur && cur.end === st) cur.end = en;
        else { cur = { start: st, end: en }; windows.push(cur); }
      } else cur = null;
    });
    return windows;
  }, [selectedDate, suggestionTargetCourts.join(','), suggestionUseRoom, reservations, closedDays, operatingHours]);
  const hasSuggestionTarget = suggestionTargetCourts.length > 0 || suggestionUseRoom;
  const isSelectionFreeLive = freeWindows.some(w => w.start <= formData.startTime && formData.endTime <= w.end);
  const isSelectionConflictLive = Boolean(selectedDate && hasSuggestionTarget && selectedMinutes > 0 && !isSelectionFreeLive);
  // 候補をタップ：希望の長さ（未入力なら2時間）を、空き時間・その日の残り上限の範囲で入れる
  const applySuggestion = (w) => {
    const windowMinutes = calculateDurationMinutes(w.start, w.end);
    let length = Math.min(windowMinutes, selectedMinutes > 0 ? selectedMinutes : 120);
    if (dailyCapInfo) length = Math.min(length, Math.floor(dailyCapInfo.remainingMinutes / 30) * 30);
    if (length <= 0) return alert('この日の予約上限時間に達しているため、これ以上は予約できません。');
    setFormData(prev => ({ ...prev, startTime: w.start, endTime: addMinutesToTime(w.start, length) }));
  };

  const fmtH = (m) => `${(m / 60).toFixed(1).replace(/\.0$/, '')}時間`;

  const handlePreSubmit = (e) => {
    e.preventDefault();
    if (!user) return alert("認証エラーです");
    if (!currentGroupId) return alert("団体を選択してください。");
    if (!selectedDate) return alert("利用日を選択してください。");
    if (!isAdmin && selectedDate < todayStr) return alert("過去の日付は予約できません。今日以降の日付を選択してください。");
    if (!formData.startTime || !formData.endTime) return alert("開始時間と終了時間を入力してください。");
    if (String(formData.startTime) >= String(formData.endTime)) return alert("終了時間は開始時間より後に設定してください。");
    if (selectedFacilities.length === 0) return alert("利用する施設を選択してください。");
    if (!isRecurring && isSelectedDateAllClosed) return alert("終日休館日のため予約できません。");
    if (!isRecurring && partitionedDates.valid.length === 0) return alert("指定された時間帯は休館・メンテナンスブロックと重複しているため予約できません。");
    if (isRecurring && partitionedDates.valid.length === 0) return alert("選択された期間の全ての日付が休館日または制限時間帯と重複しています。");
    if (selectedFacilities.includes('体育館') && selectedCourts.length === 0) return alert("コート(A-F)を選んでください。");
    if (!isAdmin && selectedFacilities.includes('体育館') && selectedCourts.length > 3) return alert("体育館の利用は最大3面までです。");
    if (!selectedGroupData) return alert("団体が見つかりません。");

    if (selectedGroupData.penaltyUntil) {
      const penaltyEnd = new Date(selectedGroupData.penaltyUntil);
      if (penaltyEnd > new Date()) return alert(`【予約停止のお知らせ】\n当日または無断キャンセルのペナルティにより、${formatDateStr(penaltyEnd)}まで新規予約が停止されています。`);
    }

    let requiresAdminOverride = false; let adminOverrideMessages = [];

    // 営業時間外チェック（全対象日）
    for (const d of partitionedDates.valid) {
      const { open, close, isHolidayType } = getOperatingHoursForDate(d, operatingHours);
      if (String(formData.startTime) < open || String(formData.endTime) > close) {
        adminOverrideMessages.push(`・${d} は${isHolidayType ? '土日・祝日' : '平日'}の利用可能時間（${open}〜${close}）外です。`);
        requiresAdminOverride = true;
        break;
      }
    }

    if (partitionedDates.targetDates.length > maxRecurringCount) {
      adminOverrideMessages.push(`・定期予約上限（${maxRecurringCount}回）を超えています。`); requiresAdminOverride = true;
    }

    const now = new Date();
    let baseMonthDate = new Date(now.getFullYear(), now.getMonth(), 1);
    if (now.getDate() === 1 && now.getHours() < 12) baseMonthDate.setMonth(baseMonthDate.getMonth() - 1);
    const getEndOfMonth = (base, addMonths) => new Date(base.getFullYear(), base.getMonth() + addMonths + 1, 0, 23, 59, 59);
    
    // 保有期間ルール（部活：1年=11ヶ月先、社内：3ヶ月=2ヶ月先、社外：2ヶ月=1ヶ月先）
    for (const d of partitionedDates.valid) {
      const targetDateObj = parseLocalDate(d);
      if (!targetDateObj) continue;
      if (userType === 'mcc' && targetDateObj > getEndOfMonth(baseMonthDate, 11)) { adminOverrideMessages.push(`・会社の部活の予約可能期間（1年分保有）を超えています。`); requiresAdminOverride = true; break; }
      if (userType === 'employee' && targetDateObj > getEndOfMonth(baseMonthDate, 2)) { adminOverrideMessages.push(`・従業員の予約可能期間（3ヶ月分保有）を超えています。`); requiresAdminOverride = true; break; }
      if (userType === 'external' && targetDateObj > getEndOfMonth(baseMonthDate, 1)) { adminOverrideMessages.push(`・一般・団体の予約可能期間（2ヶ月分保有）を超えています。`); requiresAdminOverride = true; break; }
    }

    // 予約時間上限チェック（2/1以降：平日2時間／土日・祝日4時間、定期予約は日付ごとに判定）
    // 利用者画面のみ適用（管理者の代理予約・特例登録は対象外）
    if (!isAdmin) for (const d of partitionedDates.valid) {
      const durationViolation = getDurationLimitViolation(d, formData.startTime, formData.endTime, userType, reservations, currentGroupId);
      if (durationViolation) { adminOverrideMessages.push(durationViolation); requiresAdminOverride = true; break; }
    }

    // 月間利用枠チェック（統一ロジック isQuotaConsuming を使用）
    const newBookingMinutes = calculateDurationMinutes(formData.startTime, formData.endTime);
    const monthlyNewBookings = {};
    partitionedDates.valid.forEach(d => { const monthStr = String(d).substring(0, 7); monthlyNewBookings[monthStr] = (monthlyNewBookings[monthStr] || 0) + 1; });

    const limitType = selectedGroupData.limitType || (selectedGroupData.isExemptFromLimit ? 'unlimited' : '20');
    const isExempt = limitType === 'unlimited';
    const limitMinutes = limitType === '30' ? 30 * 60 : 20 * 60;

    for (const monthStr of Object.keys(monthlyNewBookings)) {
      const additionalMinutes = newBookingMinutes * monthlyNewBookings[monthStr];
      const existingResInMonth = reservations.filter(r => r.groupId === currentGroupId && String(r.date || "").startsWith(monthStr));
      let currentTotalMinutes = 0;
      existingResInMonth.forEach(r => {
        if (isQuotaConsuming(r)) {
          currentTotalMinutes += calculateDurationMinutes(r.startTime, r.endTime);
        }
      });

      if (ENFORCE_MONTHLY_QUOTA && !isExempt && currentTotalMinutes + additionalMinutes > limitMinutes) {
        adminOverrideMessages.push(`・【${monthStr}】の月間予約上限（${limitMinutes/60}時間）を超過します。`); requiresAdminOverride = true;
      }
    }

    if (requiresAdminOverride) {
      if (isAdmin) { if (!window.confirm("【管理者特権】\n制限をオーバーしていますが無視して続行しますか？\n" + adminOverrideMessages.join('\n'))) return; } 
      else { return alert("予約エラー：\n" + adminOverrideMessages.join('\n') + (adminOverrideMessages.some(m => m.includes('総務の許可')) ? "\n\n※上限を超えて利用したい場合は、総務にご相談ください。" : '')); }
    }

    for (const d of partitionedDates.valid) {
      if (selectedFacilities.includes('体育館')) {
        const occ = getOccupiedCourts(d);
        if (selectedCourts.some(c => occ.includes(c))) return alert(`${d} に指定のコートが既に予約されています。`);
      }
      if (selectedFacilities.includes('多目的室')) {
        const roomConflict = reservations.some(r => r.date === d && String(r.place||"").includes('多目的室') && r.status !== 'cancelled' && isTimeOverlapping(formData.startTime, formData.endTime, r.startTime, r.endTime));
        if (roomConflict) return alert(`${d} の多目的室は既に予約されています。`);
      }
    }
    setShowConfirmModal(true);
  };

  const executeReservation = async () => {
    setIsSubmitting(true);
    try {
      const batch = writeBatch(db);
      const resCollection = collection(db, 'artifacts', appId, 'public', 'data', 'reservations');
      partitionedDates.valid.forEach(d => {
        batch.set(doc(resCollection), {
          date: d, userType, groupId: currentGroupId, name: groupName, ...formData, 
          place: selectedFacilities.join(', '), courts: selectedFacilities.includes('体育館') ? selectedCourts : null,
          equipment, status: 'approved', createdAt: new Date().toISOString(), userId: user?.uid || 'anonymous', isRecurring: isRecurring
        });
      });
      await batch.commit(); setShowConfirmModal(false);
      let successMsg = '予約が完了しました。';
      if (partitionedDates.closed.length > 0) successMsg = `一部の休館日を除外して予約が完了しました。\n※除外された日程：\n${[...partitionedDates.closed].sort().join(', ')}`;
      onSuccess(successMsg);
    } catch (err) { alert("保存に失敗しました。"); } 
    finally { setIsSubmitting(false); }
  };

  return (
    <>
    <form onSubmit={handlePreSubmit} className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-6 duration-500 pb-10">
      <h2 className="text-3xl font-bold flex items-center text-gray-900 tracking-tight">
        <div className="bg-blue-600 text-white p-2.5 rounded-2xl mr-4 shadow-lg"><FileText className="w-7 h-7" /></div>
        施設利用申し込み
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl border shadow-lg space-y-6 h-fit">
          <h3 className="font-bold border-b-2 border-blue-50 pb-3 flex items-center text-blue-900 text-lg tracking-tight"><Users className="w-6 h-6 mr-3 text-blue-500"/> ① 利用者情報</h3>
          <div className="space-y-4">
            {isAdmin ? (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3">【管理者用】予約する団体を選択 *</label>
                <select value={adminSelectedGroupId} onChange={(e) => setAdminSelectedGroupId(e.target.value)} className="bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white p-3.5 rounded-2xl w-full text-base font-bold outline-none transition-all shadow-inner text-gray-800">
                  <option value="">-- 団体を選択してください --</option>
                  {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
            ) : (
              <div className="bg-blue-50 border-2 border-blue-100 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1 flex items-center"><Check className="w-3 h-3 mr-1" /> ログイン中の団体</p>
                <p className="text-lg font-black text-blue-900">{loggedInGroup?.name}</p>
                <div className="mt-2"><span className="text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider bg-blue-200 text-blue-800 border border-blue-300">ID: {loggedInGroup?.authId}</span></div>
              </div>
            )}
            <div className="pt-4 border-t border-gray-100">
              <InputField label="使用人数 *" type="number" value={formData.userCount} onChange={(v)=>setFormData({...formData, userCount:v})} placeholder="名" />
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border shadow-lg space-y-6 lg:col-span-2">
          <h3 className="font-bold border-b-2 border-blue-50 pb-3 flex items-center text-blue-900 text-lg tracking-tight"><MapPin className="w-6 h-6 mr-3 text-blue-500"/> ② 日時と場所</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">利用日 *</label>
                  <button type="button" onClick={() => setIsRecurring(!isRecurring)} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black transition-all ${isRecurring ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>
                    <RefreshCw className={`w-3 h-3 ${isRecurring ? 'animate-spin-slow' : ''}`} />定期予約{isRecurring ? 'ON' : 'OFF'}
                  </button>
                </div>
                <input type="date" required min={isAdmin ? undefined : todayStr} max={(!isAdmin && maxReservableInfo.maxDateStr) ? maxReservableInfo.maxDateStr : undefined} value={selectedDate} onChange={(e)=>setSelectedDate(e.target.value)} className={`border-2 p-4 rounded-2xl w-full font-bold text-lg outline-none transition-all ${(isSelectedDateAllClosed || isSelectedDateOutOfPeriod) ? 'border-red-500 bg-red-50 text-red-900' : 'border-gray-100 text-blue-900 focus:border-blue-500'}`} />
                {isSelectedDateAllClosed && <p className="text-red-500 text-xs font-black flex items-center gap-1 mt-1 px-1"><Ban className="w-3 h-3" /> 終日休館日のため予約できません</p>}
                {!isSelectedDateAllClosed && isSelectedDateOutOfPeriod && <p className="text-red-500 text-xs font-black flex items-center gap-1 mt-1 px-1"><Lock className="w-3 h-3" /> 予約可能期間外です（{maxReservableInfo.maxDateStr.replace(/-/g, '/')}まで予約可）</p>}
              </div>
              {isRecurring && (
                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <label className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest px-1 flex items-center gap-2"><RefreshCw className="w-3 h-3" /> 定期予約の終了日 *</label>
                  <input type="date" required min={selectedDate || todayStr} max={(!isAdmin && maxReservableInfo.maxDateStr) ? maxReservableInfo.maxDateStr : undefined} value={recurringEndDate} onChange={(e)=>setRecurringEndDate(e.target.value)} className={`border-2 p-4 rounded-2xl w-full font-bold text-lg text-indigo-900 outline-none transition-all ${isRecurringEndOutOfPeriod ? 'border-red-500 bg-red-50 text-red-900' : hasClosedDayInTargets ? 'border-amber-400 bg-amber-50' : 'border-indigo-100 focus:border-indigo-500'}`} />
                  {userType && <p className="text-[10px] text-indigo-500 font-bold px-1 mt-1">※ 現在の団体区分では最大 {maxRecurringCount} 回分{maxReservableInfo.maxDateStr ? `（${maxReservableInfo.maxDateStr.replace(/-/g, '/')}まで）` : ''}まで一括申請可能です。</p>}
                  {isRecurringEndOutOfPeriod && <p className="text-red-500 text-xs font-black flex items-center gap-1 mt-1 px-1"><Lock className="w-3 h-3" /> 終了日が予約可能期間（{maxReservableInfo.maxDateStr.replace(/-/g, '/')}まで）を超えています</p>}
                  {hasClosedDayInTargets && <div className="bg-amber-50 border border-amber-200 p-2 rounded-lg mt-2"><p className="text-amber-700 text-[10px] font-black flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> 休館日や制限時間帯が含まれています（自動除外）</p></div>}
                </div>
              )}
            </div>

            <div className="space-y-3 px-2 pt-2 animate-in fade-in duration-500">
              <label className="text-xs font-bold text-blue-700 flex items-center gap-2"><MousePointerClick className="w-5 h-5" /> スケジュールアシスタント（ドラッグで予約）</label>
              <p className="text-[10px] text-gray-500 font-bold mb-2">
                ※ 表で「時間」と「場所」をなぞると自動で入力されます（スマホは枠を長押ししてからなぞる）。開始の枠→終了の枠の順にタップ（クリック）しても範囲を選べます。<br/>
                {(() => {
                  const guideRule = getRulesForDate(selectedDate || todayStr);
                  const guideHoliday = getHolidayHoursForRule(guideRule, operatingHours);
                  const upcomingRule = getNextRuleChange(selectedDate || todayStr);
                  return (
                    <>
                      ※ 平日 {guideRule.open}〜{guideRule.close} ／ 土日・祝日 {guideHoliday.open}〜{guideHoliday.close}<br/>
                      {guideRule.durationLimit
                        ? <>※ 1日あたりの予約は {getDurationLimitText(guideRule)} までです（超える場合は総務へご相談ください）。</>
                        : upcomingRule && <>※ {formatRuleDateJa(upcomingRule.effectiveFrom)}以降の利用分から、開館 {upcomingRule.open}〜・1日あたりの予約上限（{getDurationLimitText(upcomingRule)}）が適用されます。</>}
                    </>
                  );
                })()}
              </p>
              {selectedDate && !isSelectedDateAllClosed && !isSelectedDateOutOfPeriod ? (
                <TimeGridSelector selectedDate={selectedDate} reservations={reservations} closedDays={closedDays} operatingHours={operatingHours} currentStartTime={formData.startTime} currentEndTime={formData.endTime} currentFacilities={selectedFacilities} currentCourts={selectedCourts} isAdmin={isAdmin} maxSelectableMinutes={dailyCapInfo ? dailyCapInfo.remainingMinutes : null} onSelectionChange={({ startTime, endTime, facilities, courts }) => { setFormData(prev => ({ ...prev, startTime, endTime })); setSelectedFacilities(facilities); setSelectedCourts(courts); }} />
              ) : (
                <div className="bg-gray-50 border-2 border-gray-100 rounded-2xl p-8 text-center text-gray-400 font-bold">
                  {isSelectedDateAllClosed
                    ? '終日休館日のためタイムラインは表示されません'
                    : isSelectedDateOutOfPeriod
                      ? `予約可能期間外のため選択できません（${maxReservableInfo.maxDateStr.replace(/-/g, '/')}まで予約可）`
                      : '利用日を選択するとタイムラインが表示されます'}
                </div>
              )}
            </div>
            
            <div className="pt-4 border-t-2 border-gray-50">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-4">手動入力（微調整用）</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-2">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">開始 *</label>
                  <input type="time" step="600" required value={formData.startTime} onChange={(e)=>setFormData({...formData, startTime:e.target.value})} className="bg-gray-50 p-4 rounded-2xl w-full text-center text-lg font-bold border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">終了 *</label>
                  <input type="time" step="600" required value={formData.endTime} onChange={(e)=>setFormData({...formData, endTime:e.target.value})} className="bg-gray-50 p-4 rounded-2xl w-full text-center text-lg font-bold border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none" />
                </div>
              </div>
              {/* リアルタイムチェック：最後まで進まなくても条件を満たしているかわかる */}
              {selectedDate && (
                <div className="mx-2 mt-4 bg-blue-50/60 border-2 border-blue-100 rounded-2xl p-4 space-y-2 text-xs font-bold">
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">入力内容チェック（リアルタイム）</p>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-gray-600">選択中の時間</span>
                    <span className="text-blue-900">{selectedMinutes > 0 ? `${formData.startTime}〜${formData.endTime}（${fmtH(selectedMinutes)}）` : '未選択'}</span>
                  </div>
                  {selectedDayHours && (
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-600">この日の利用可能時間</span>
                      <span className={isOutsideHoursLive ? 'text-red-600' : 'text-green-700'}>{selectedDayHours.open}〜{selectedDayHours.close}{isOutsideHoursLive ? '（時間外です）' : selectedMinutes > 0 ? '（OK）' : ''}</span>
                    </div>
                  )}
                  {dailyCapInfo && (
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-600">1日の上限（{dailyCapInfo.label} {fmtH(dailyCapInfo.limitMinutes)}）</span>
                      <span className={isDailyCapOverLive ? 'text-red-600' : 'text-green-700'}>残り {fmtH(dailyCapInfo.remainingMinutes)}{dailyCapInfo.usedMinutes > 0 ? `（同日予約済 ${fmtH(dailyCapInfo.usedMinutes)}）` : ''}{isDailyCapOverLive ? ' → 超過しています' : ''}</span>
                    </div>
                  )}
                  {SHOW_MONTHLY_QUOTA_IN_CHECK && monthlyQuotaInfo && (
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-gray-600">今月の利用枠</span>
                      <span className={isMonthlyOverLive ? 'text-red-600' : 'text-green-700'}>{monthlyQuotaInfo.unlimited ? '無制限' : `残り ${fmtH(monthlyQuotaInfo.remainingMinutes)} ／ ${fmtH(monthlyQuotaInfo.limitMinutes)}`}{isMonthlyOverLive ? ' → 超過しています' : ''}</span>
                    </div>
                  )}
                  {isTooManyCourtsLive && <p className="text-red-600">・コートは最大3面までです（現在 {selectedCourts.length}面）</p>}
                  {(isDailyCapOverLive || isOutsideHoursLive) && !isAdmin && <p className="text-[10px] text-red-500">※このままでは予約できません。時間を短くするか、上限を超える場合は総務にご相談ください。</p>}
                  {isRecurring && <p className="text-[10px] text-indigo-500">※定期予約は、各日付ごとの上限を確認ボタンで一括チェックします。</p>}
                  {/* 空いている時間の候補 */}
                  <div className={`pt-2 mt-1 border-t ${isSelectionConflictLive ? 'border-red-200' : 'border-blue-100'}`}>
                    <p className={`text-[11px] font-black mb-2 ${isSelectionConflictLive ? 'text-red-600' : 'text-blue-700'}`}>
                      {isSelectionConflictLive ? '選択した時間は空いていません。空いている時間の候補：' : '空いている時間の候補'}
                      {hasSuggestionTarget && <span className="text-[10px] text-gray-500 font-bold ml-1">（{[suggestionTargetCourts.length > 0 ? `コート${suggestionTargetCourts.join(',')}` : null, suggestionUseRoom ? '多目的室' : null].filter(Boolean).join('・')}）</span>}
                    </p>
                    {!hasSuggestionTarget ? (
                      <p className="text-[10px] text-gray-400">コートまたは多目的室を選ぶと、空いている時間が表示されます。</p>
                    ) : freeWindows.length === 0 ? (
                      <p className="text-[10px] text-gray-500">この日は選択中の場所に空き時間がありません。別のコートや日付をお試しください。</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {freeWindows.slice(0, 8).map(w => (
                          <button key={w.start} type="button" onClick={() => applySuggestion(w)} className="bg-white border-2 border-blue-200 text-blue-800 px-3 py-1.5 rounded-xl text-[11px] font-black hover:bg-blue-100 hover:border-blue-400 transition-colors">
                            {w.start}〜{w.end}<span className="text-[9px] text-gray-500 font-bold ml-1">（{fmtH(calculateDurationMinutes(w.start, w.end))}空き）</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {hasSuggestionTarget && freeWindows.length > 0 && <p className="text-[10px] text-gray-400 mt-1">※候補をタップすると開始・終了時間が入ります（希望の長さ、未入力なら2時間。上限の範囲内で調整）。</p>}
                  </div>
                </div>
              )}
              <div className="space-y-4 pt-6">
                <div className="space-y-3 px-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">利用施設 (複数選択可) *</label>
                  <div className="flex gap-4">
                    {['体育館', '多目的室'].map(facility => (
                      <label key={facility} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer font-bold text-sm ${selectedFacilities.includes(facility) ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                        <input type="checkbox" checked={selectedFacilities.includes(facility)} onChange={() => toggleFacility(facility)} className="hidden" />
                        {selectedFacilities.includes(facility) ? <CheckSquare className="w-4 h-4" /> : <div className="h-4 w-4 border-2 border-gray-200 rounded" />}
                        {facility}
                      </label>
                    ))}
                  </div>
                </div>
                {selectedFacilities.includes('体育館') && (
                  <div className="space-y-4 animate-in zoom-in duration-300 px-2">
                    <label className="text-xs font-bold text-blue-800 flex justify-between px-1">
                      <span>コート選択 * <span className="text-[10px] font-normal text-red-500 ml-2">※最大3面まで（4面以上は原則禁止）</span></span>
                      <span className="text-[10px] bg-blue-100 px-2 py-0.5 rounded-full">選択中: {selectedCourts.length}/6</span>
                    </label>
                    <div className="flex justify-center items-center gap-4 sm:gap-8 py-4 bg-gray-100 rounded-[2rem] shadow-inner border-2 border-white">
                      <div className="text-[12px] font-black text-gray-400 tracking-widest" style={{ writingMode: 'vertical-rl' }}>用具側</div>
                      <div className="flex flex-col gap-4">
                        <CourtButton label="A" active={selectedCourts.includes('A')} occupied={occupiedCourts.includes('A')} onClick={() => toggleCourt('A')} />
                        <CourtButton label="B" active={selectedCourts.includes('B')} occupied={occupiedCourts.includes('B')} onClick={() => toggleCourt('B')} />
                        <CourtButton label="C" active={selectedCourts.includes('C')} occupied={occupiedCourts.includes('C')} onClick={() => toggleCourt('C')} />
                      </div>
                      <div className="flex flex-col gap-4">
                        <CourtButton label="D" active={selectedCourts.includes('D')} occupied={occupiedCourts.includes('D')} onClick={() => toggleCourt('D')} />
                        <CourtButton label="E" active={selectedCourts.includes('E')} occupied={occupiedCourts.includes('E')} onClick={() => toggleCourt('E')} />
                        <CourtButton label="F" active={selectedCourts.includes('F')} occupied={occupiedCourts.includes('F')} onClick={() => toggleCourt('F')} />
                      </div>
                      <div className="text-[12px] font-black text-gray-400 tracking-widest" style={{ writingMode: 'vertical-rl' }}>入口側</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-2 px-2 pt-4">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">利用目的 *</label>
              <textarea required placeholder="例：バレー練習" value={formData.purpose} onChange={(e)=>setFormData({...formData, purpose:e.target.value})} className="bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white p-4 rounded-2xl w-full text-sm font-bold h-20 outline-none transition-all shadow-inner" />
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border shadow-lg space-y-6 lg:col-span-2">
          <h3 className="font-bold border-b-2 border-blue-50 pb-3 flex items-center text-blue-900 text-lg tracking-tight"><CheckSquare className="w-7 h-7 mr-3 text-blue-500"/> ③ 貸出備品</h3>
          <div className="px-2">
            <p className="text-xs font-bold text-gray-500 mb-4">すべての団体・個人で利用可能な備品です。（複数選択可）</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {equipmentForAll.map(item => (
                <label key={item} className="flex items-center space-x-3 text-sm font-bold cursor-pointer hover:bg-blue-50 p-3 rounded-xl transition-colors border border-gray-100">
                  <input type="checkbox" checked={equipment.includes(item)} onChange={() => toggleEquipment(item)} className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center pt-10 space-y-6">
        <button type="submit" disabled={isSubmitting || (partitionedDates.valid.length === 0) || isSelectedDateOutOfPeriod || isRecurringEndOutOfPeriod || (!isAdmin && (isDailyCapOverLive || isTooManyCourtsLive))} className="w-full max-w-lg bg-blue-600 text-white py-5 rounded-[2rem] font-bold text-xl hover:bg-blue-700 transition-all shadow-xl active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center">
          {(isSelectedDateOutOfPeriod || isRecurringEndOutOfPeriod) ? '予約可能期間外の日程が含まれています' : (!isAdmin && isDailyCapOverLive) ? '1日の上限時間を超えています' : (!isAdmin && isTooManyCourtsLive) ? 'コートは最大3面までです' : (partitionedDates.valid.length === 0) ? '予約可能な日程がありません' : '予約内容を確認する'}
        </button>
      </div>
    </form>

    {showConfirmModal && (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
        <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black text-blue-900 flex items-center justify-center"><CheckSquare className="w-6 h-6 mr-2 text-blue-500"/> 最終確認</h3>
            <p className="text-sm font-bold text-gray-500">以下の内容で予約を確定しますか？</p>
          </div>
          <div className="bg-blue-50 p-5 rounded-2xl space-y-4 border border-blue-100">
            <div><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">団体名</p><p className="font-bold text-blue-900">{groupName}</p></div>
            <div>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">日時</p>
              <p className="font-bold text-blue-900">{isRecurring ? `${selectedDate} から ${recurringEndDate} までの毎週（有効 ${partitionedDates.valid.length}回）` : selectedDate} <br/>{formData.startTime} 〜 {formData.endTime}</p>
            </div>
            <div><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">場所</p><p className="font-bold text-blue-900">{selectedFacilities.join(', ')} {selectedCourts.length > 0 ? `(${selectedCourts.join(', ')})` : ''}</p></div>
            <div><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">目的</p><p className="font-bold text-blue-900">{formData.purpose}</p></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" disabled={isSubmitting} onClick={() => setShowConfirmModal(false)} className="flex-1 py-4 font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors">修正する</button>
            <button type="button" disabled={isSubmitting} onClick={executeReservation} className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-lg active:scale-95 transition-all flex items-center justify-center disabled:opacity-50">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : '本当に確定する'}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}

// --- 取消画面（🔴③過去予約保護 ＋ 提案C：まとめて複数選択キャンセル） ---
function CancelView({ reservations, groups, penaltySettings, isAdmin, loggedInGroup, onSuccess }) {
  const [adminSearchId, setAdminSearchId] = useState('');
  const [isExemptChecked, setIsExemptChecked] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayStr = formatDateStr(new Date());
  const targetGroup = isAdmin ? groups.find(g => String(g.authId || "").trim().toUpperCase() === String(adminSearchId).trim().toUpperCase()) : loggedInGroup;
  
  const filteredResults = useMemo(() => {
    if (!targetGroup) return [];
    return reservations
      .filter(res => {
        if (res.status === 'cancelled' || res.groupId !== targetGroup.id) return false;
        // 一般利用者は今日以降の予約のみ表示（過去の予約を誤って消してペナルティになるのを防止）
        if (!isAdmin && String(res.date || "") < todayStr) return false;
        return true;
      })
      .sort((a,b) => String(a.date || "").localeCompare(String(b.date || "")) || String(a.startTime || "").localeCompare(String(b.startTime || "")));
  }, [reservations, targetGroup, isAdmin, todayStr]);

  // 対象団体が変わったら選択解除
  useEffect(() => {
    setSelectedIds([]);
  }, [targetGroup?.id]);

  const toggleSelectId = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredResults.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredResults.map(r => r.id));
    }
  };

  const executeCancelList = async (targetList) => {
    if (!targetList || targetList.length === 0) return;

    const penaltyTargets = targetList.filter(r => isPenaltyTarget(r));
    const penaltyCountToAdd = (isExemptChecked) ? 0 : penaltyTargets.length;

    if (penaltyCountToAdd > 0) {
      const msg = targetList.length === 1
        ? `【警告：ペナルティ対象のキャンセルです】\n当日・無断キャンセルのため、ペナルティ（予約停止）${ENFORCE_MONTHLY_QUOTA ? 'および月間枠消費' : ''}の対象となります。\n本当にキャンセルを実行しますか？`
        : `【警告：選択した ${targetList.length}件 のうち、${penaltyCountToAdd}件 がペナルティ対象です】\n当日・無断キャンセル分はペナルティ（予約停止）${ENFORCE_MONTHLY_QUOTA ? 'および月間枠消費' : ''}の対象となります。\n本当にまとめてキャンセルを実行しますか？`;
      if (!window.confirm(msg)) return;
    } else {
      const msg = targetList.length === 1
        ? `この予約を取り消しますか？${ENFORCE_MONTHLY_QUOTA ? '（※前日までのキャンセル・特例免除は月間利用枠が戻ります）' : ''}`
        : `選択した ${targetList.length}件 の予約をまとめて取り消しますか？`;
      if (!window.confirm(msg)) return;
    }

    setIsSubmitting(true);
    try {
      // FirestoreのwriteBatch上限（500件）に備えてチャンク分割
      const CHUNK_SIZE = 400;
      for (let i = 0; i < targetList.length; i += CHUNK_SIZE) {
        const chunk = targetList.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        chunk.forEach(targetRes => {
          const willPenalty = isPenaltyTarget(targetRes);
          const returnQuota = !willPenalty || isExemptChecked;
          const reason = isExemptChecked
            ? '災害等による特例免除'
            : (!willPenalty ? '前日までの通常キャンセル' : '当日キャンセル');
          const resRef = doc(db, 'artifacts', appId, 'public', 'data', 'reservations', targetRes.id);
          batch.update(resRef, { status: 'cancelled', cancelReason: reason, quotaReturned: returnQuota });
        });

        await batch.commit();
      }
      if (penaltyCountToAdd > 0 && targetGroup) {
        await addGroupPenaltyTx(targetGroup.id, penaltyCountToAdd, penaltySettings.secondPenaltyDays);
      }
      setSelectedIds([]);
      setIsExemptChecked(false);
      onSuccess(targetList.length === 1 ? '予約を取り消しました' : `${targetList.length}件の予約をまとめて取り消しました`);
    } catch (err) {
      console.error(err);
      alert("削除に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center"><XCircle className="w-8 h-8 mr-3 text-red-500" /> 予約の取り消し</h2>
        <p className="text-sm text-gray-500 font-bold">不要になった予約は1件ずつ、またはチェックでまとめてキャンセルできます</p>
      </div>
      <div className="bg-white p-8 rounded-[2.5rem] border shadow-xl">
        {isAdmin && (
          <div className="relative group mb-8">
            <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
            <input type="text" value={adminSearchId} onChange={(e) => setAdminSearchId(e.target.value)} placeholder="【管理者用】団体認証IDを入力して検索" className="w-full pl-16 pr-14 py-4 bg-gray-50 border-4 border-transparent focus:border-red-400 focus:bg-white rounded-[2rem] text-lg font-bold outline-none transition-all shadow-inner tracking-widest uppercase" />
          </div>
        )}
        {targetGroup ? (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center mb-4"><span className="bg-red-100 text-red-700 px-4 py-1.5 rounded-full text-sm font-black border border-red-200">{targetGroup.name} の予約一覧（{filteredResults.length}件）</span></div>
            {filteredResults.length > 0 && isAdmin && (
              <div className="bg-red-50 p-4 rounded-2xl mb-4 border border-red-200">
                <label className="flex items-start gap-3 cursor-pointer p-2 hover:bg-red-100 rounded-lg transition-colors">
                  <input type="checkbox" checked={isExemptChecked} onChange={(e) => setIsExemptChecked(e.target.checked)} className="mt-1 w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                  <div>
                    <span className="text-sm font-black text-red-800 block">災害・大雪などによる特例免除として申告する（管理者専用）</span>
                    <span className="text-[10px] font-bold text-red-600 block mt-1 leading-relaxed">※当日・無断キャンセルでもペナルティが免除されます{ENFORCE_MONTHLY_QUOTA ? '（利用枠も戻ります）' : ''}。</span>
                  </div>
                </label>
              </div>
            )}

            {/* 提案C：まとめて取消バー */}
            {filteredResults.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-200">
                <label className="flex items-center gap-2 text-xs font-black text-gray-700 cursor-pointer select-none px-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredResults.length && filteredResults.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
                  />
                  すべて選択（{selectedIds.length}/{filteredResults.length}件）
                </label>
                <button
                  type="button"
                  disabled={selectedIds.length === 0 || isSubmitting}
                  onClick={() => executeCancelList(filteredResults.filter(r => selectedIds.includes(r.id)))}
                  className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-red-700 shadow-md transition-all disabled:bg-gray-300 disabled:shadow-none flex items-center gap-1.5"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  選択した {selectedIds.length}件 をまとめて取消
                </button>
              </div>
            )}

            {filteredResults.length > 0 ? (
              filteredResults.map(res => {
                const willPenalty = isPenaltyTarget(res);
                const isPast = String(res.date || "") < todayStr;
                const isSelected = selectedIds.includes(res.id);
                return (
                  <div key={res.id} className={`bg-white p-5 rounded-3xl border-2 shadow-md flex justify-between items-center gap-3 group transition-all ${isSelected ? 'border-red-400 bg-red-50/30' : 'border-gray-50 hover:border-red-100'}`}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectId(res.id)}
                      className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500 flex-shrink-0 cursor-pointer"
                    />
                    <div className="space-y-1 relative w-full pr-2 cursor-pointer" onClick={() => toggleSelectId(res.id)}>
                      {willPenalty && !isExemptChecked && <div className="absolute -top-3 right-0 bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded shadow animate-pulse">ペナルティ対象</div>}
                      {isPast && isAdmin && <span className="inline-block bg-gray-200 text-gray-600 text-[9px] font-black px-1.5 py-0.5 rounded mr-1">過去</span>}
                      <div className="font-black text-lg text-gray-900">{res.date} <span className="text-red-500 ml-2">({res.startTime}-{res.endTime})</span></div>
                      <div className="text-xs font-bold text-gray-500">{res.place} {res.courts ? `(${Array.isArray(res.courts) ? res.courts.join(', ') : res.courts})` : ''}</div>
                    </div>
                    <button disabled={isSubmitting} onClick={() => executeCancelList([res])} className="bg-red-50 text-red-500 p-3.5 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm flex-shrink-0" title="この予約を取り消す"><Trash2 className="w-5 h-5" /></button>
                  </div>
                );
              })
            ) : <div className="text-center py-12 text-gray-400 space-y-2"><CheckSquare className="w-10 h-10 mx-auto opacity-20" /><p className="font-bold">現在、取り消し可能な有効な予約はありません</p></div>}
          </div>
        ) : !isAdmin && <div className="text-center py-12 text-gray-400 space-y-2"><p className="font-bold">団体情報が見つかりません。再ログインしてください。</p></div>}
      </div>
    </div>
  );
}

// --- 連絡・故障報告画面 ---
function ReportView({ groups, user, isAdmin, loggedInGroup, onSuccess }) {
  const [adminSearchId, setAdminSearchId] = useState('');
  const [category, setCategory] = useState('施設・設備について');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const targetGroup = isAdmin ? groups.find(g => String(g.authId || "").trim().toUpperCase() === String(adminSearchId).trim().toUpperCase()) : loggedInGroup;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!targetGroup) return;
    if (!message.trim()) return alert("報告内容を入力してください。");
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'reports'), {
        groupId: targetGroup.id, groupName: targetGroup.name, category, message, status: 'unread',
        createdAt: new Date().toISOString(), userId: user?.uid || 'anonymous'
      });
      setMessage(''); onSuccess('報告を送信しました。'); setAdminSearchId('');
    } catch (err) { alert("送信に失敗しました。"); } 
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center"><MessageSquare className="w-8 h-8 mr-3 text-blue-500" /> 連絡・故障報告</h2>
      </div>
      <div className="bg-white p-8 rounded-[2.5rem] border shadow-xl">
        {isAdmin && (
          <div className="relative group mb-8">
            <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
            <input type="text" value={adminSearchId} onChange={(e) => setAdminSearchId(e.target.value)} placeholder="【管理者用】代理で報告する団体IDを入力" className="w-full pl-16 pr-14 py-4 bg-gray-50 border-4 border-transparent focus:border-blue-400 focus:bg-white rounded-[2rem] text-lg font-bold outline-none uppercase" />
          </div>
        )}
        {targetGroup && (
          <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in pt-2">
            <div className="text-center mb-6"><span className="bg-blue-100 text-blue-800 px-4 py-1.5 rounded-full text-sm font-black">{targetGroup.name} からの報告</span></div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">報告カテゴリ</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border-2 border-gray-100 p-4 rounded-2xl text-sm font-bold outline-none focus:border-blue-500">
                <option value="施設・設備について">施設・設備について</option>
                <option value="備品について">備品について</option>
                <option value="その他">その他</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">内容詳細 *</label>
              <textarea required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="例：Aコート側のネットが破れています。" className="w-full border-2 border-transparent bg-gray-50 p-4 rounded-2xl text-sm font-bold outline-none focus:bg-white focus:border-blue-500 h-32" />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 shadow-lg active:scale-95 disabled:bg-gray-300 mt-4">
              {isSubmitting ? <><Loader2 className="animate-spin mr-2"/> 送信中...</> : '管理者に報告を送信'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// --- 管理者ダッシュボード（🟡①〜④復元 ＋ 提案A：曜日指定一括ブロック） ---
function AdminDashboard({ reservations, closedDays, groups, reports, currentAnnouncement, penaltySettings, operatingHours, onStatusUpdate }) {
  const [printWeekStart, setPrintWeekStart] = useState(formatDateStr(new Date()));
  const [showPrintView, setShowPrintView] = useState(false);
  const [showMonthlyPrintView, setShowMonthlyPrintView] = useState(false); 
  const [printMonthStr, setPrintMonthStr] = useState(formatDateStr(new Date()).substring(0, 7)); 
  
  const [closedStart, setClosedStart] = useState('');
  const [closedEnd, setClosedEnd] = useState('');
  const [closedStartTime, setClosedStartTime] = useState('');
  const [closedEndTime, setClosedEndTime] = useState('');
  const [closedReason, setClosedReason] = useState('');
  // 提案A：曜日指定（0:日 〜 6:土）
  const [closedWeekdays, setClosedWeekdays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [isSavingClosed, setIsSavingClosed] = useState(false);
  const [selectedClosedIds, setSelectedClosedIds] = useState([]);
  const [isDeletingClosed, setIsDeletingClosed] = useState(false);

  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupType, setNewGroupType] = useState('external');
  const [newGroupAuthId, setNewGroupAuthId] = useState('');
  const [newGroupPassword, setNewGroupPassword] = useState('kaiteki-user');
  const [newGroupLimitType, setNewGroupLimitType] = useState('20');
  const [editAnnouncementText, setEditAnnouncementText] = useState('');
  const [editPenaltySettings, setEditPenaltySettings] = useState({ secondPenaltyDays: 30 });
  const [editOperatingHours, setEditOperatingHours] = useState({ holidayStartTime: '08:00', holidayEndTime: '21:00' });
  const [groupSearchTerm, setGroupSearchTerm] = useState('');
  const [resFilterPeriod, setResFilterPeriod] = useState('upcoming');
  const [resFilterGroup, setResFilterGroup] = useState('all');
  const [reportFilter, setReportFilter] = useState('unread');
  const [usageMonth, setUsageMonth] = useState(formatDateStr(new Date()).substring(0, 7));

  useEffect(() => { setEditAnnouncementText(currentAnnouncement); }, [currentAnnouncement]);
  useEffect(() => { setEditPenaltySettings(penaltySettings); }, [penaltySettings]);
  useEffect(() => { setEditOperatingHours(operatingHours); }, [operatingHours]);

  const governanceStats = useMemo(() => {
    const resInMonth = reservations.filter(r => String(r.date || "").startsWith(usageMonth));
    const validResInMonth = resInMonth.filter(r => isQuotaConsuming(r));
    const cancelledResInMonth = resInMonth.filter(r => r.status === 'cancelled');

    const totalValidCount = validResInMonth.length;
    let totalValidHours = 0; let totalUsersCount = 0;
    validResInMonth.forEach(r => {
      totalValidHours += calculateDurationMinutes(r.startTime, r.endTime) / 60;
      totalUsersCount += Number(r.userCount) || 0;
    });

    const cancelRate = resInMonth.length > 0 ? Math.round((cancelledResInMonth.length / resInMonth.length) * 100) : 0;
    const groupHours = {};
    validResInMonth.forEach(r => { groupHours[r.groupId] = (groupHours[r.groupId] || 0) + (calculateDurationMinutes(r.startTime, r.endTime) / 60); });
    const top3 = Object.entries(groupHours).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([gid, hours]) => {
      const group = groups.find(g => g.id === gid);
      return { name: group ? group.name : '不明', authId: group ? group.authId : '-', hours, percentage: totalValidHours > 0 ? Math.round((hours / totalValidHours) * 100) : 0 };
    });

    return { totalValidCount, totalValidHours: totalValidHours.toFixed(1), totalUsersCount, cancelRate, top3 };
  }, [reservations, groups, usageMonth]);

  const groupUsageStats = useMemo(() => {
    const statsMap = new Map();
    groups.forEach(g => { statsMap.set(g.id, { id: g.id, name: g.name, authId: g.authId, type: g.type, limitType: g.limitType || (g.isExemptFromLimit ? 'unlimited' : '20'), usedMinutes: 0, totalResCount: 0, cancelCount: 0, totalUsers: 0 }); });
    const resInMonth = reservations.filter(r => String(r.date || "").startsWith(usageMonth));
    resInMonth.forEach(r => {
      let groupStat = statsMap.get(r.groupId);
      if (!groupStat) { groupStat = { id: r.groupId, name: r.name || '削除済', authId: '???', type: 'unknown', limitType: 'unlimited', usedMinutes: 0, totalResCount: 0, cancelCount: 0, totalUsers: 0 }; statsMap.set(r.groupId, groupStat); }
      groupStat.totalResCount++;
      if (r.status === 'cancelled') groupStat.cancelCount++;
      if (isQuotaConsuming(r)) { groupStat.usedMinutes += calculateDurationMinutes(r.startTime, r.endTime); groupStat.totalUsers += Number(r.userCount) || 0; }
    });
    return Array.from(statsMap.values()).map(s => { s.cancelRate = s.totalResCount > 0 ? Math.round((s.cancelCount / s.totalResCount) * 100) : 0; return s; }).sort((a, b) => b.usedMinutes - a.usedMinutes);
  }, [groups, reservations, usageMonth]);

  const handleUpdateAnnouncement = async () => {
    try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'system_messages', 'announcement'), { text: editAnnouncementText, updatedAt: new Date().toISOString() }); onStatusUpdate(); } 
    catch (err) { alert("失敗しました"); }
  };

  const handleUpdatePenaltySettings = async () => {
    try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'penalty'), { secondPenaltyDays: Number(editPenaltySettings.secondPenaltyDays), updatedAt: new Date().toISOString() }); onStatusUpdate(); } 
    catch (err) { alert("ペナルティ設定の保存に失敗しました"); }
  };

  const handleUpdateOperatingHours = async () => {
    if (!editOperatingHours.holidayStartTime || !editOperatingHours.holidayEndTime) return alert("開始・終了時間を入力してください");
    if (editOperatingHours.holidayStartTime >= editOperatingHours.holidayEndTime) return alert("閉館時間は開館時間より後に設定してください");
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'operating_hours'), {
        holidayStartTime: editOperatingHours.holidayStartTime,
        holidayEndTime: editOperatingHours.holidayEndTime,
        updatedAt: new Date().toISOString()
      });
      onStatusUpdate();
    } catch (err) { alert("開館時間の設定保存に失敗しました"); }
  };

  const handleResetPenalty = async (id, name) => {
    if (window.confirm(`【${name}】のペナルティを解除しますか？`)) {
      try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id), { penaltyCount: 0, penaltyUntil: null }); onStatusUpdate(); } 
      catch (err) { alert("失敗しました"); }
    }
  };

  const nextIdGuides = useMemo(() => {
    const getIds = type => groups.filter(g => g.type === type).map(g => parseInt(String(g.authId || "").replace(/[A-Z]/, ''))).filter(n => !isNaN(n));
    return { mcc: `M${Math.max(1000, ...getIds('mcc')) + 1}`, employee: `E${Math.max(1000, ...getIds('employee')) + 1}`, external: `G${Math.max(1000, ...getIds('external')) + 1}`, soumu: `S${Math.max(1000, ...getIds('soumu')) + 1}` };
  }, [groups]);

  const filteredGroups = useMemo(() => {
    if (!groupSearchTerm.trim()) return groups;
    return groups.filter(g => String(g.name || "").includes(groupSearchTerm) || String(g.authId || "").toUpperCase().includes(groupSearchTerm.toUpperCase()));
  }, [groups, groupSearchTerm]);

  const periodOptions = useMemo(() => {
    const months = new Set();
    reservations.forEach(r => { if(r.date) months.add(String(r.date).substring(0, 7)); });
    return [ { value: 'upcoming', label: '今日以降の予約のみ' }, { value: 'all', label: 'すべての期間' }, ...Array.from(months).sort().reverse().map(m => ({ value: m, label: `${m.split('-')[0]}年${m.split('-')[1]}月` })) ];
  }, [reservations]);

  const filteredAndSortedReservations = useMemo(() => {
    const todayStr = formatDateStr(new Date());
    return reservations.filter(r => {
      if (resFilterGroup !== 'all' && r.groupId !== resFilterGroup) return false;
      if (resFilterPeriod === 'upcoming') return String(r.date || "") >= todayStr;
      else if (resFilterPeriod !== 'all') return String(r.date || "").startsWith(resFilterPeriod);
      return true;
    }).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")) || String(a.startTime || "").localeCompare(String(b.startTime || "")));
  }, [reservations, resFilterPeriod, resFilterGroup]);

  const filteredReports = useMemo(() => {
    return (reportFilter === 'all' ? reports : reports.filter(r => r.status === reportFilter)).sort((a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0));
  }, [reports, reportFilter]);

  const updateReservationStatus = async (id, status) => {
    if (window.confirm(`この予約を「${status === 'approved' ? '予約確定に復元' : '取消（月間枠消費）'}」に変更しますか？`)) {
      const payload = status === 'cancelled'
        ? { status: 'cancelled', cancelReason: '管理者取消(枠消費)', quotaReturned: false }
        : { status: 'approved', cancelReason: null, quotaReturned: false };
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reservations', id), payload);
      onStatusUpdate();
    }
  };
  const deleteReservationPermanent = async (id) => { if (window.confirm('この予約を完全削除しますか？（利用枠も戻ります）')) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reservations', id)); onStatusUpdate(); } };
  const updateReportStatus = async (id, status) => { try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reports', id), { status }); onStatusUpdate(); } catch(e){} };

  const handleAddGroup = async (e) => {
    e.preventDefault(); if (!newGroupName || !newGroupAuthId) return;
    try {
      const pwFields = await buildPasswordFields(newGroupPassword.trim() || DEFAULT_GROUP_PASSWORD, true);
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'groups'), { name: newGroupName, type: newGroupType, authId: newGroupAuthId.trim().toUpperCase(), ...pwFields, limitType: newGroupLimitType, penaltyCount: 0, penaltyUntil: null, createdAt: new Date().toISOString() });
      setNewGroupName(''); setNewGroupAuthId(''); setNewGroupPassword('kaiteki-user'); setNewGroupLimitType('20'); onStatusUpdate();
    } catch(e) { alert("追加失敗"); }
  };
  const handleDeleteGroup = async (id) => { if (window.confirm('削除しますか？')) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id)); onStatusUpdate(); } };
  const updateGroupType = async (id, current, newType) => { if(current!==newType && window.confirm('区分を変更しますか？')){ await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id), { type: newType }); onStatusUpdate(); } };
  const toggleLimitType = async (id, currentType) => {
    const types = ['20', '30', 'unlimited'];
    const labels = { '20': '20時間/月', '30': '30時間/月', 'unlimited': '無制限' };
    const next = types[(types.indexOf(currentType||'20')+1)%types.length];
    if (window.confirm(`月間利用枠を「${labels[next]}」に変更しますか？`)){ await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id), { limitType: next }); onStatusUpdate(); }
  };
  const updateGroupAuthId = async (id, cur, name) => { const n = window.prompt(`【${name}】の新しいID:`, cur); if (n && n.trim()!==cur){ await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id), { authId: n.trim().toUpperCase() }); onStatusUpdate(); } };
  const updateGroupPassword = async (id, cur, name) => {
    const n = window.prompt(`【${name}】の新しいパスワードを入力してください。\n※暗号化して保存するため、保存後は管理者も確認できません。\n（初期パスワードに戻す場合は ${DEFAULT_GROUP_PASSWORD} と入力すると、次回ログイン時に変更を求めます）`, '');
    if (n && n.trim() !== '') {
      try { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'groups', id), await buildPasswordFields(n.trim())); onStatusUpdate(); }
      catch (err) { console.error(err); alert('パスワードの更新に失敗しました。'); }
    }
  };
  const plainPasswordGroups = groups.filter(g => g.password && !g.passwordHash);
  const [isMigratingPasswords, setIsMigratingPasswords] = useState(false);
  const migrateAllPasswords = async () => {
    if (plainPasswordGroups.length === 0) return;
    if (!window.confirm(`暗号化されていないパスワードが ${plainPasswordGroups.length}団体 分あります。\nすべて暗号化して、平文のパスワードを削除しますか？\n\n※実行後は管理画面でもパスワードの文字は表示されなくなります（各団体のログインはこれまでどおりのパスワードで可能です）。`)) return;
    setIsMigratingPasswords(true);
    try {
      for (let i = 0; i < plainPasswordGroups.length; i += 400) {
        const batch = writeBatch(db);
        for (const g of plainPasswordGroups.slice(i, i + 400)) {
          batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'groups', g.id), await buildPasswordFields(g.password));
        }
        await batch.commit();
      }
      alert('パスワードの暗号化が完了しました。');
      onStatusUpdate();
    } catch (err) { console.error(err); alert('暗号化に失敗しました。Firestoreの書き込み権限を確認してください。'); }
    finally { setIsMigratingPasswords(false); }
  };

  const toggleClosedWeekday = (dayIdx) => {
    setClosedWeekdays(prev => prev.includes(dayIdx) ? prev.filter(d => d !== dayIdx) : [...prev, dayIdx].sort());
  };

  // 提案A：曜日指定対応＆チャンク分割による安全一括登録
  const addClosedPeriod = async (e) => {
    e.preventDefault();
    if (!closedStart) return;
    if ((closedStartTime && !closedEndTime) || (!closedStartTime && closedEndTime)) {
      return alert("時間帯指定をする場合は、開始時間と終了時間の両方を入力してください。");
    }
    if (closedStartTime && closedEndTime && closedStartTime >= closedEndTime) {
      return alert("終了時間は開始時間より後に設定してください。");
    }
    if (closedWeekdays.length === 0) {
      return alert("対象の曜日を1つ以上選択してください。");
    }

    const dates = [];
    const startObj = parseLocalDate(closedStart);
    const endObj = closedEnd ? parseLocalDate(closedEnd) : parseLocalDate(closedStart);
    if (!startObj || !endObj || endObj < startObj) {
      return alert("終了日は開始日以降の日付を指定してください。");
    }

    let cur = new Date(startObj.getTime());
    while (cur <= endObj) {
      if (closedWeekdays.includes(cur.getDay())) {
        dates.push(formatDateStr(cur));
      }
      cur.setDate(cur.getDate() + 1);
    }

    if (dates.length === 0) {
      return alert("指定された期間内に、選択された曜日の日付がありません。");
    }
    if (dates.length > 31 && !window.confirm(`対象日が ${dates.length}日分 あります。一括登録しますか？`)) {
      return;
    }
    // 既存予約との重複チェック（予約は自動で取り消さず、警告のみ）
    const dateSet = new Set(dates);
    const overlapped = reservations.filter(r => r.status !== 'cancelled' && dateSet.has(r.date) && (!closedStartTime || isTimeOverlapping(closedStartTime, closedEndTime, r.startTime, r.endTime)));
    if (overlapped.length > 0) {
      const list = overlapped.sort((a, b) => String(a.date + a.startTime).localeCompare(String(b.date + b.startTime))).slice(0, 10).map(r => `・${r.date} ${r.startTime}-${r.endTime} ${r.name || ''}`).join('\n');
      const more = overlapped.length > 10 ? `\n…ほか ${overlapped.length - 10}件` : '';
      if (!window.confirm(`【注意】登録する休館・制限時間帯と重なる予約が ${overlapped.length}件 あります。\n${list}${more}\n\n※予約は自動では取り消されません。必要に応じて団体へ連絡のうえ個別に対応してください。\nこのまま登録しますか？`)) return;
    }

    setIsSavingClosed(true);
    try {
      const CHUNK_SIZE = 400;
      const closedCol = collection(db, 'artifacts', appId, 'public', 'data', 'closed_days');
      for (let i = 0; i < dates.length; i += CHUNK_SIZE) {
        const chunk = dates.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        chunk.forEach(d => {
          batch.set(doc(closedCol), { 
            date: d, startTime: closedStartTime || null, endTime: closedEndTime || null, reason: closedReason, createdAt: new Date().toISOString() 
          });
        });
        await batch.commit();
      }
      setClosedStart(''); setClosedEnd(''); setClosedStartTime(''); setClosedEndTime(''); setClosedReason('');
      setClosedWeekdays([0, 1, 2, 3, 4, 5, 6]);
      onStatusUpdate();
    } catch(err) {
      console.error(err);
      alert("保存失敗");
    } finally {
      setIsSavingClosed(false);
    }
  };

  const toggleClosedSelect = (id) => setSelectedClosedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const removeSelectedClosedDays = async () => {
    if (selectedClosedIds.length === 0) return;
    if (!window.confirm(`選択した ${selectedClosedIds.length}件 の休館・固定枠を解除しますか？`)) return;
    setIsDeletingClosed(true);
    try {
      for (let i = 0; i < selectedClosedIds.length; i += 400) {
        const batch = writeBatch(db);
        selectedClosedIds.slice(i, i + 400).forEach(id => batch.delete(doc(db, 'artifacts', appId, 'public', 'data', 'closed_days', id)));
        await batch.commit();
      }
      setSelectedClosedIds([]);
      onStatusUpdate();
    } catch (err) { console.error(err); alert('一括解除に失敗しました'); }
    finally { setIsDeletingClosed(false); }
  };

  const removeClosedDay = async (id) => { if(window.confirm('解除しますか？')) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'closed_days', id)); onStatusUpdate(); } };

  const exportToCSV = () => {
    const todayStrCsv = formatDateStr(new Date());
    const headers = ["ステータス", "利用日", "開始", "終了", "場所", "コート", "団体名", "団体ID", "使用人数", "チェックイン", "実利用人数", "キャンセル理由"];
    const rows = filteredAndSortedReservations.map(r => [ r.status==='cancelled'?'キャンセル':'有効', r.date||'-', r.startTime||'-', r.endTime||'-', r.place||'-', Array.isArray(r.courts)?r.courts.join(' / '):'-', r.name||'-', groups.find(g => g.id === r.groupId)?.authId || r.authId || '-', r.userCount||'-', getCheckInLabel(r, todayStrCsv, groups), (r.actualUserCount != null && r.actualUserCount !== '') ? r.actualUserCount : '-', r.cancelReason||'-' ]);
    const csvContent = "\uFEFF" + [headers, ...rows].map(e=>e.join(",")).join("\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csvContent], {type:'text/csv;charset=utf-8;'})); link.download = `reservations.csv`; link.click();
  };

  // ===== 未チェックインの未処理一覧（CheckInApp と同じ項目・同じルールで処理） =====
  const [checkinConfig, setCheckinConfig] = useState({ trackingStartDate: '2027-02-01', autoPenaltyGraceMinutes: 30 });
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'checkin_config'),
      (snap) => { if (snap.exists()) setCheckinConfig(prev => ({ ...prev, ...snap.data() })); },
      (err) => console.warn('checkin_config listener error:', err));
    return () => unsub();
  }, []);
  const [selectedNoShowIds, setSelectedNoShowIds] = useState([]);
  const [isProcessingNoShow, setIsProcessingNoShow] = useState(false);
  const isSoumuRes = (r) => r.userType === 'soumu' || groups.find(g => g.id === r.groupId)?.type === 'soumu';
  const unprocessedNoShows = useMemo(() => {
    const now = new Date();
    const today = formatDateStr(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const tracking = checkinConfig.trackingStartDate || '2027-02-01';
    const grace = Number(checkinConfig.autoPenaltyGraceMinutes) || 30;
    return reservations.filter(r => {
      if (r.status === 'cancelled' || !r.date) return false;
      if (isSoumuRes(r)) return false;
      if (r.checkedIn === true || r.noShowProcessed === true) return false;
      if (r.date < tracking) return false;
      if (r.date < today) return true;
      return r.date === today && nowMin >= hmToMinutes(r.endTime) + grace;
    }).sort((a, b) => String(a.date + a.startTime).localeCompare(String(b.date + b.startTime)));
  }, [reservations, groups, checkinConfig]);
  const toggleNoShowSelect = (id) => setSelectedNoShowIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const processNoShows = async (mode, targetIds) => {
    const targets = unprocessedNoShows.filter(r => targetIds.includes(r.id)).slice(0, 150);
    if (targets.length === 0) return;
    const pDays = Number(penaltySettings?.secondPenaltyDays) || 30;
    // 同じ団体が複数件ある場合も、1件ずつ回数を積み上げる（CheckInApp と同じ計算）
    const counts = {}; const summary = [];
    if (mode === 'penalty') {
      targets.forEach(r => {
        const g = groups.find(x => x.id === r.groupId);
        if (!g) return;
        if (counts[g.id] === undefined) counts[g.id] = g.penaltyCount || 0;
        counts[g.id] += 1;
      });
      Object.keys(counts).forEach(id => {
        const g = groups.find(x => x.id === id);
        summary.push(`・${g.name}：ペナルティ計${counts[id]}回${counts[id] >= 2 ? `（${pDays}日間の予約停止）` : '（注意）'}`);
      });
    }
    const msg = mode === 'penalty'
      ? `選択した ${targets.length}件 に「未チェックイン・ペナルティ」を付与しますか？\n\n${summary.join('\n')}\n\n※予約停止は予約アプリにすぐ反映されます。`
      : mode === 'exempt'
        ? `選択した ${targets.length}件 を「免除（ペナルティなし）」として処理しますか？`
        : `「${targets[0].name}（${targets[0].date} ${targets[0].startTime}-${targets[0].endTime}）」を来館済み（チェックイン済）に修正しますか？\n※iPadの押し忘れなど、来館が確認できた場合に使います。`;
    if (!window.confirm(msg)) return;
    setIsProcessingNoShow(true);
    try {
      let skipped = 0;
      for (const r of targets) {
        const result = await processNoShowTx(r.id, r.groupId, mode, pDays);
        if (result === 'skipped') skipped += 1;
      }
      setSelectedNoShowIds(prev => prev.filter(id => !targets.some(t => t.id === id)));
      if (skipped > 0) alert(`${skipped}件は、すでにチェックイン済み、または他の端末で処理済みだったためスキップしました。`);
      onStatusUpdate();
    } catch (err) { console.error(err); alert('処理に失敗しました。'); }
    finally { setIsProcessingNoShow(false); }
  };

  // ===== 予約の一括取消・削除（団体・期間・曜日・時間で絞り込み） =====
  const [bulkGroupId, setBulkGroupId] = useState('');
  const [bulkFrom, setBulkFrom] = useState('');
  const [bulkTo, setBulkTo] = useState('');
  const [bulkWeekdays, setBulkWeekdays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [bulkStartTime, setBulkStartTime] = useState('');
  const [bulkOnlyRecurring, setBulkOnlyRecurring] = useState(false);
  const [bulkExcludeIds, setBulkExcludeIds] = useState([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const bulkCandidates = useMemo(() => {
    if (!bulkGroupId || !bulkFrom) return [];
    const to = bulkTo || bulkFrom;
    return reservations.filter(r => {
      if (r.groupId !== bulkGroupId || r.status === 'cancelled' || !r.date) return false;
      if (r.date < bulkFrom || r.date > to) return false;
      const d = parseLocalDate(r.date);
      if (!d || !bulkWeekdays.includes(d.getDay())) return false;
      if (bulkStartTime && r.startTime !== bulkStartTime) return false;
      if (bulkOnlyRecurring && !r.isRecurring && !r.autoBooked) return false;
      return true;
    }).sort((a, b) => String(a.date + a.startTime).localeCompare(String(b.date + b.startTime)));
  }, [reservations, bulkGroupId, bulkFrom, bulkTo, bulkWeekdays, bulkStartTime, bulkOnlyRecurring]);
  useEffect(() => { setBulkExcludeIds([]); }, [bulkGroupId, bulkFrom, bulkTo, bulkWeekdays, bulkStartTime, bulkOnlyRecurring]);
  const bulkTargets = bulkCandidates.filter(r => !bulkExcludeIds.includes(r.id));
  const bulkStartTimeOptions = useMemo(() => Array.from(new Set(reservations.filter(r => r.groupId === bulkGroupId && r.status !== 'cancelled').map(r => r.startTime).filter(Boolean))).sort(), [reservations, bulkGroupId]);
  const toggleBulkWeekday = (idx) => setBulkWeekdays(prev => prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx].sort());
  const toggleBulkExclude = (id) => setBulkExcludeIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const runBulkAction = async (mode) => {
    if (bulkTargets.length === 0) return;
    const gName = groups.find(g => g.id === bulkGroupId)?.name || '';
    const preview = bulkTargets.slice(0, 8).map(r => `・${r.date}（${WEEKDAY_LABELS[parseLocalDate(r.date).getDay()]}）${r.startTime}-${r.endTime}`).join('\n') + (bulkTargets.length > 8 ? `\n…ほか ${bulkTargets.length - 8}件` : '');
    const msg = mode === 'cancel'
      ? `【${gName}】の予約 ${bulkTargets.length}件 を取り消しますか？\n（管理者による取消：ペナルティなし。必要なら全予約リストから「復元」できます）\n\n${preview}`
      : `【${gName}】の予約 ${bulkTargets.length}件 を完全に削除しますか？\n※元に戻せません。記録を残したい場合は「取消」を使ってください。\n\n${preview}`;
    if (!window.confirm(msg)) return;
    setIsBulkProcessing(true);
    try {
      for (let i = 0; i < bulkTargets.length; i += 400) {
        const batch = writeBatch(db);
        bulkTargets.slice(i, i + 400).forEach(r => {
          const ref = doc(db, 'artifacts', appId, 'public', 'data', 'reservations', r.id);
          if (mode === 'cancel') batch.update(ref, { status: 'cancelled', cancelReason: '管理者一括取消', quotaReturned: true, cancelledAt: new Date().toISOString() });
          else batch.delete(ref);
        });
        await batch.commit();
      }
      alert(`${bulkTargets.length}件を${mode === 'cancel' ? '取り消しました' : '削除しました'}。`);
      setBulkExcludeIds([]);
      onStatusUpdate();
    } catch (err) { console.error(err); alert('一括処理に失敗しました。管理者でログインしているか確認してください。'); }
    finally { setIsBulkProcessing(false); }
  };

  // ===== 利用実績レポート（月次CSV） =====
  const [reportMonth, setReportMonth] = useState(() => formatDateStr(new Date()).substring(0, 7));
  const monthlyReport = useMemo(() => {
    const today = formatDateStr(new Date());
    const tracking = checkinConfig.trackingStartDate || '2027-02-01';
    const monthRes = reservations.filter(r => String(r.date || '').startsWith(reportMonth));
    const map = new Map();
    const blank = (id, g, r) => ({ id, name: g ? g.name : (r.name || '削除済の団体'), authId: g ? g.authId : (r.authId || '-'), type: GROUP_TYPE_LABELS[g ? g.type : r.userType] || '-',
      count: 0, minutes: 0, weekdayMinutes: 0, holidayMinutes: 0, planned: 0, pastCount: 0, checkedIn: 0, actual: 0, plannedOfChecked: 0,
      noShowPenalized: 0, noShowExempted: 0, noShowUnprocessed: 0, lateCancel: 0, normalCancel: 0 });
    monthRes.forEach(r => {
      const g = groups.find(x => x.id === r.groupId);
      if (!map.has(r.groupId)) map.set(r.groupId, blank(r.groupId, g, r));
      const st = map.get(r.groupId);
      if (r.status === 'cancelled') { if (isQuotaConsuming(r)) st.lateCancel += 1; else st.normalCancel += 1; return; }
      const mins = calculateDurationMinutes(r.startTime, r.endTime);
      st.count += 1; st.minutes += mins;
      if (isWeekendOrHoliday(r.date)) st.holidayMinutes += mins; else st.weekdayMinutes += mins;
      st.planned += Number(r.userCount) || 0;
      if (r.date <= today) st.pastCount += 1;
      if (r.checkedIn) { st.checkedIn += 1; st.actual += Number(r.actualUserCount) || 0; st.plannedOfChecked += Number(r.userCount) || 0; }
      else if (r.checkInStatus === 'no_show_penalized') st.noShowPenalized += 1;
      else if (r.checkInStatus === 'exempted') st.noShowExempted += 1;
      else if (r.date < today && r.date >= tracking && !isSoumuRes(r)) st.noShowUnprocessed += 1;
    });
    const rows = Array.from(map.values()).sort((a, b) => b.minutes - a.minutes);
    const total = rows.reduce((t, r) => { Object.keys(t).forEach(k => { if (typeof t[k] === 'number') t[k] += r[k]; }); return t; }, { ...blank('total', null, { name: '合計' }), name: '合計', authId: '', type: '' });
    return { rows, total };
  }, [reservations, groups, reportMonth, checkinConfig]);
  const pct = (a, b) => b > 0 ? `${Math.round((a / b) * 100)}%` : '-';
  const exportMonthlyReportCSV = () => {
    const headers = ['団体名', '団体ID', '区分', '予約件数', '利用時間(h)', 'うち平日(h)', 'うち土日祝(h)', '予約人数合計', 'チェックイン済', '来館率(チェックイン済/利用日経過分)', '実人数合計', '実人数/予約人数(チェックイン分)', '未チェックイン(ペナルティ)', '未チェックイン(免除)', '未チェックイン(未処理)', '当日・無断キャンセル等', '前日まで・免除のキャンセル'];
    const toRow = (r) => [r.name, r.authId, r.type, r.count, (r.minutes / 60).toFixed(1), (r.weekdayMinutes / 60).toFixed(1), (r.holidayMinutes / 60).toFixed(1), r.planned, r.checkedIn, pct(r.checkedIn, r.pastCount), r.actual, pct(r.actual, r.plannedOfChecked), r.noShowPenalized, r.noShowExempted, r.noShowUnprocessed, r.lateCancel, r.normalCancel];
    downloadCsv(`利用実績_団体別_${reportMonth}.csv`, headers, [...monthlyReport.rows.map(toRow), toRow(monthlyReport.total)]);
  };
  const exportMonthlyDetailCSV = () => {
    const today = formatDateStr(new Date());
    const headers = ['利用日', '曜日区分', '開始', '終了', '時間(h)', '場所', 'コート', '団体名', '団体ID', 'ステータス', 'キャンセル理由', '予約人数', 'チェックイン', 'チェックイン時刻', '実人数', '受付端末'];
    const rows = reservations.filter(r => String(r.date || '').startsWith(reportMonth))
      .sort((a, b) => String(a.date + a.startTime).localeCompare(String(b.date + b.startTime)))
      .map(r => [r.date, isWeekendOrHoliday(r.date) ? '土日祝' : '平日', r.startTime, r.endTime, (calculateDurationMinutes(r.startTime, r.endTime) / 60).toFixed(1), r.place || '', Array.isArray(r.courts) ? r.courts.join(' / ') : '', r.name || '', groups.find(g => g.id === r.groupId)?.authId || r.authId || '',
        r.status === 'cancelled' ? 'キャンセル' : '有効', r.cancelReason || '', r.userCount || '', getCheckInLabel(r, today, groups), r.checkedInAt ? new Date(r.checkedInAt).toLocaleString('ja-JP') : '', (r.actualUserCount != null && r.actualUserCount !== '') ? r.actualUserCount : '', r.checkedInDevice || '']);
    downloadCsv(`利用実績_明細_${reportMonth}.csv`, headers, rows);
  };

  if (showPrintView) return <WeeklyPrintView reservations={reservations} closedDays={closedDays} operatingHours={operatingHours} weekStartStr={printWeekStart} onBack={() => setShowPrintView(false)} />;
  if (showMonthlyPrintView) return <MonthlyPrintView reservations={reservations} closedDays={closedDays} operatingHours={operatingHours} monthStr={printMonthStr} onBack={() => setShowMonthlyPrintView(false)} />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 max-w-5xl mx-auto py-4 print:hidden">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b-2 pb-6 border-blue-100 gap-4">
        <div>
          <h2 className="text-3xl font-black flex items-center text-blue-950 tracking-tight"><ShieldCheck className="mr-3 w-10 h-10 text-blue-600"/> 管理者メニュー</h2>
        </div>
        <button onClick={exportToCSV} className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-green-700 shadow-lg active:scale-95"><Download className="w-4 h-4" /><span>CSV出力</span></button>
      </div>

      {/* 報告管理 */}
      <section className="bg-orange-50/30 p-6 rounded-[2rem] border-2 border-orange-100 shadow-xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b-2 border-orange-100 pb-4 gap-4">
          <h3 className="font-bold text-xl text-orange-900 flex items-center"><MessageSquare className="mr-2 w-6 h-6 text-orange-500" /> 連絡報告（未対応: {reports.filter(r => r.status === 'unread').length}件）</h3>
          <select value={reportFilter} onChange={e => setReportFilter(e.target.value)} className="border-none bg-white p-2 rounded-xl text-sm font-bold shadow-sm outline-none text-orange-900">
             <option value="unread">未対応</option><option value="resolved">対応済</option><option value="all">すべて</option>
          </select>
        </div>
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
          {filteredReports.length === 0 ? <p className="text-center text-orange-300 py-8 font-bold text-sm">該当する報告はありません</p> : filteredReports.map(rep => (
            <div key={rep.id} className={`bg-white p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between gap-4 ${rep.status === 'resolved' ? 'opacity-60 bg-gray-50' : 'border-orange-300 ring-2 ring-orange-100'}`}>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={`text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider ${(rep.category || "").includes('施設') ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-700'}`}>{rep.category}</span>
                  <span className="text-sm font-bold text-gray-800">{rep.groupName}</span>
                </div>
                <div className="text-sm font-bold text-gray-700 whitespace-pre-wrap pt-2 leading-relaxed">{rep.message}</div>
              </div>
              <div className="flex flex-row md:flex-col gap-2 min-w-[140px] justify-center items-end">
                {rep.status === 'unread' ? <button onClick={()=>updateReportStatus(rep.id, 'resolved')} className="w-full bg-orange-100 text-orange-700 font-bold px-4 py-2 rounded-xl text-xs"><CheckSquare className="w-4 h-4 inline mr-1" />対応済</button> : <button onClick={()=>updateReportStatus(rep.id, 'unread')} className="w-full bg-gray-100 text-gray-500 font-bold px-4 py-2 rounded-xl text-xs"><RotateCcw className="w-3 h-3 inline mr-1" />未対応</button>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* お知らせ設定 */}
        <div className="bg-yellow-50 p-6 rounded-[2rem] border-2 border-yellow-200 shadow-lg lg:col-span-2 space-y-4">
          <h3 className="font-bold text-lg flex items-center text-yellow-800"><Megaphone className="w-5 h-5 mr-2" /> システム全体のお知らせ設定</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <textarea value={editAnnouncementText} onChange={(e) => setEditAnnouncementText(e.target.value)} placeholder="空欄で非表示" className="flex-1 border p-3 rounded-xl text-sm font-bold outline-none bg-white h-20" />
            <button onClick={handleUpdateAnnouncement} className="bg-yellow-500 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-md active:scale-95 self-end">更新</button>
          </div>
        </div>

        {/* 🟡① 休日・祝日の開館時間設定 */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-teal-50 shadow-xl space-y-4">
          <h3 className="font-bold text-lg flex items-center text-teal-900"><Clock className="w-5 h-5 mr-2 text-teal-600" /> 休日・祝日の開館時間設定</h3>
          <p className="text-[11px] font-bold text-gray-500">土日・祝日の予約可能時間帯を設定します（タイムライン・規約画面に即時反映されます）。※各利用日のルールの開館〜閉館時間より広くは設定されません（2027/1/31以前は8:30開館、2/1以降は8:00開館に自動切替）。</p>
          <div className="bg-teal-50/70 p-4 rounded-2xl border border-teal-100 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-teal-700 block mb-1">開館時間</label>
                <input type="time" step="1800" value={editOperatingHours.holidayStartTime} onChange={e => setEditOperatingHours({...editOperatingHours, holidayStartTime: e.target.value})} className="w-full border-2 border-teal-200 p-2.5 rounded-xl font-bold text-center bg-white outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-teal-700 block mb-1">閉館時間</label>
                <input type="time" step="1800" value={editOperatingHours.holidayEndTime} onChange={e => setEditOperatingHours({...editOperatingHours, holidayEndTime: e.target.value})} className="w-full border-2 border-teal-200 p-2.5 rounded-xl font-bold text-center bg-white outline-none focus:border-teal-500" />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditOperatingHours({ holidayStartTime: '08:00', holidayEndTime: '17:00' })} className="flex-1 text-[10px] font-bold bg-white border border-teal-200 text-teal-700 py-1.5 rounded-lg hover:bg-teal-100">8:00〜17:00</button>
              <button type="button" onClick={() => setEditOperatingHours({ holidayStartTime: '08:00', holidayEndTime: '21:00' })} className="flex-1 text-[10px] font-bold bg-white border border-teal-200 text-teal-700 py-1.5 rounded-lg hover:bg-teal-100">8:00〜21:00</button>
            </div>
            <button type="button" onClick={handleUpdateOperatingHours} className="w-full bg-teal-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-teal-700 shadow-md active:scale-95 transition-all">開館時間を保存</button>
          </div>
        </div>

        {/* 🟡③ ペナルティ停止日数の設定 */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-red-50 shadow-xl space-y-4">
          <h3 className="font-bold text-lg flex items-center text-red-900"><AlertOctagon className="w-5 h-5 mr-2 text-red-600" /> ペナルティ（予約停止）日数設定</h3>
          <p className="text-[11px] font-bold text-gray-500">当日・無断キャンセルを繰り返した団体に対する自動予約停止日数を設定します。</p>
          <div className="bg-red-50/70 p-4 rounded-2xl border border-red-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-red-800">2回目以降の停止日数</span>
              <div className="flex items-center gap-2">
                <input type="number" min="0" value={editPenaltySettings.secondPenaltyDays} onChange={e => setEditPenaltySettings({ ...editPenaltySettings, secondPenaltyDays: e.target.value })} className="w-20 text-center font-bold text-lg p-2 rounded-xl border-2 border-red-200 bg-white outline-none focus:border-red-500" />
                <span className="text-sm font-bold text-red-800">日間</span>
              </div>
            </div>
            <button type="button" onClick={handleUpdatePenaltySettings} className="w-full bg-red-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-red-700 shadow-md active:scale-95 transition-all">ペナルティ日数を保存</button>
          </div>
        </div>

        {/* 🟡② 団体管理（利用枠選択＆現在値バッジ復元） */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-indigo-50 shadow-xl space-y-6 lg:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50 pb-4">
            <h3 className="font-bold text-lg flex items-center text-indigo-900"><Users className="w-5 h-5 mr-2" /> 利用団体の管理とペナルティ状況</h3>
            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-xl">推奨ID例: {nextIdGuides[newGroupType]}</span>
          </div>
          <form onSubmit={handleAddGroup} className="bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100 grid grid-cols-1 sm:grid-cols-12 gap-4">
             <div className="sm:col-span-3"><label className="text-[9px] font-black text-indigo-400">団体名 *</label><input required value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} className="w-full border p-2 rounded-xl bg-white text-sm font-bold" /></div>
             <div className="sm:col-span-2"><label className="text-[9px] font-black text-indigo-400">区分</label><select value={newGroupType} onChange={e=>setNewGroupType(e.target.value)} className="w-full border p-2 rounded-xl bg-white text-sm font-bold"><option value="external">一般</option><option value="employee">従業員</option><option value="mcc">部活</option><option value="soumu">総務</option></select></div>
             <div className="sm:col-span-2"><label className="text-[9px] font-black text-indigo-400">ID * ({nextIdGuides[newGroupType]})</label><input required value={newGroupAuthId} onChange={e=>setNewGroupAuthId(e.target.value)} className="w-full border p-2 rounded-xl bg-white text-sm font-bold uppercase font-mono" /></div>
             <div className="sm:col-span-2"><label className="text-[9px] font-black text-indigo-400">PASS *</label><input required value={newGroupPassword} onChange={e=>setNewGroupPassword(e.target.value)} className="w-full border p-2 rounded-xl bg-white text-sm font-bold font-mono" /></div>
             <div className="sm:col-span-3"><label className="text-[9px] font-black text-indigo-400">月間利用枠</label><select value={newGroupLimitType} onChange={e=>setNewGroupLimitType(e.target.value)} className="w-full border p-2 rounded-xl bg-white text-sm font-bold"><option value="20">20時間/月 (標準)</option><option value="30">30時間/月 (拡張)</option><option value="unlimited">無制限 (免除)</option></select></div>
             <div className="sm:col-span-12 flex justify-end"><button type="submit" className="bg-indigo-600 text-white px-8 py-2 rounded-xl font-bold text-sm hover:bg-indigo-700 shadow">追加登録</button></div>
          </form>
          {plainPasswordGroups.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-orange-50 border border-orange-200 p-3 rounded-2xl">
              <p className="text-xs font-bold text-orange-800">暗号化されていないパスワードが {plainPasswordGroups.length}団体 分残っています（ログイン時に自動で暗号化されます）。</p>
              <button type="button" disabled={isMigratingPasswords} onClick={migrateAllPasswords} className="bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-orange-700 disabled:bg-gray-300 shrink-0">{isMigratingPasswords ? '暗号化中…' : 'まとめて暗号化する'}</button>
            </div>
          )}
          <div className="space-y-4">
            <input type="text" placeholder="団体名/IDで検索..." value={groupSearchTerm} onChange={e => setGroupSearchTerm(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold bg-gray-50/50" />
            <div className="max-h-80 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredGroups.map(g => {
                const lType = g.limitType || (g.isExemptFromLimit ? 'unlimited' : '20');
                const limitBadge = lType === 'unlimited'
                  ? { text: '無制限', cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' }
                  : lType === '30'
                    ? { text: '30h/月', cls: 'bg-orange-100 text-orange-800 border-orange-200' }
                    : { text: '20h/月', cls: 'bg-gray-100 text-gray-700 border-gray-200' };
                const isSuspended = g.penaltyUntil && new Date(g.penaltyUntil) > new Date();
                return (
                <div key={g.id} className={`flex flex-col bg-white p-3 rounded-xl border-2 ${isSuspended ? 'border-red-400 bg-red-50/30' : g.penaltyCount > 0 ? 'border-red-200' : 'border-gray-100'}`}>
                   <div className="flex justify-between items-start mb-2">
                     <div className="flex flex-col w-full min-w-0">
                       <span className="text-sm font-black truncate" title={g.name}>{g.name}</span>
                       <div className="flex items-center gap-1 mt-1 flex-wrap">
                         <select value={g.type} onChange={e => updateGroupType(g.id, g.type, e.target.value)} className="text-[9px] font-black px-1 py-0.5 rounded bg-gray-100"><option value="mcc">部活</option><option value="employee">従業員</option><option value="external">一般</option><option value="soumu">総務</option></select>
                         <span onClick={() => updateGroupAuthId(g.id, g.authId, g.name)} className="text-[9px] font-mono cursor-pointer bg-gray-100 hover:bg-blue-100 px-1.5 py-0.5 rounded">ID:{g.authId}</span>
                         <span onClick={() => toggleLimitType(g.id, lType)} className={`text-[9px] font-black px-1.5 py-0.5 rounded border cursor-pointer hover:brightness-95 ${limitBadge.cls}`} title="クリックで利用枠を切替">{limitBadge.text}</span>
                       </div>
                       <div className="mt-1 flex justify-between items-center bg-gray-50 border rounded p-1">
                          <span className={`text-[9px] truncate ${g.passwordHash ? 'text-gray-600' : 'text-orange-600'}`}>PASS: {getPasswordStatusLabel(g)}</span><button onClick={()=>updateGroupPassword(g.id, null, g.name)} className="text-[9px] text-blue-600 font-bold shrink-0 ml-1">変更</button>
                       </div>
                     </div>
                     <div className="flex flex-col gap-1 ml-1 items-end shrink-0">
                       <button onClick={()=>toggleLimitType(g.id, lType)} className="p-1 hover:bg-gray-100 rounded" title="月間利用枠を切替">
                         {lType === 'unlimited' ? <Unlock className="w-4 h-4 text-yellow-500" /> : lType === '30' ? <Clock className="w-4 h-4 text-orange-500" /> : <Lock className="w-4 h-4 text-gray-400" />}
                       </button>
                       <button onClick={()=>handleDeleteGroup(g.id)} className="text-red-300 hover:text-red-600 p-1"><Trash2 className="w-4 h-4" /></button>
                     </div>
                   </div>
                   {g.penaltyCount > 0 && (
                     <div className="mt-auto p-2 rounded bg-red-100 text-[10px] text-red-800 flex justify-between items-center">
                       <div>
                         <span className="font-bold">ペナルティ: {g.penaltyCount}回</span>
                         {isSuspended && <span className="block text-[9px]">停止: ~{formatDateStr(new Date(g.penaltyUntil))}</span>}
                       </div>
                       <button onClick={()=>handleResetPenalty(g.id, g.name)} className="bg-white px-2 py-0.5 rounded text-red-600 font-bold border border-red-200">解除</button>
                     </div>
                   )}
                </div>
              )})}
            </div>
          </div>
        </div>

        {/* ガバナンスダッシュボード */}
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-cyan-50 shadow-2xl space-y-6 lg:col-span-2 relative">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-cyan-100 pb-4">
            <div><h3 className="font-bold text-2xl flex items-center text-cyan-900 tracking-tight"><BarChart3 className="mr-3 w-6 h-6 text-cyan-500"/> ガバナンス分析</h3></div>
            <input type="month" value={usageMonth} onChange={(e) => setUsageMonth(e.target.value)} className="border p-2 rounded-xl text-sm font-bold bg-gray-50" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-600 p-5 rounded-3xl text-white shadow-lg"><span className="text-[10px]">総予約件数</span><div className="text-3xl font-black mt-2">{governanceStats.totalValidCount}</div></div>
            <div className="bg-teal-500 p-5 rounded-3xl text-white shadow-lg"><span className="text-[10px]">総利用時間</span><div className="text-3xl font-black mt-2">{governanceStats.totalValidHours}</div></div>
            <div className="bg-purple-600 p-5 rounded-3xl text-white shadow-lg"><span className="text-[10px]">延べ人数</span><div className="text-3xl font-black mt-2">{governanceStats.totalUsersCount}</div></div>
            <div className="bg-red-500 p-5 rounded-3xl text-white shadow-lg"><span className="text-[10px]">キャンセル率</span><div className="text-3xl font-black mt-2">{governanceStats.cancelRate}%</div></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
            <div className="bg-gray-50 rounded-3xl p-6 border shadow-inner">
              <h4 className="text-sm font-black text-gray-700 mb-4">施設占有率 トップ3団体</h4>
              <div className="space-y-4">
                {governanceStats.top3.map((g, i) => (
                  <div key={i} className="text-xs font-bold text-gray-600">
                    <div className="flex justify-between mb-1"><span>{i+1}. {g.name}</span><span>{g.percentage}%</span></div>
                    <div className="w-full bg-gray-200 h-2 rounded-full"><div className="bg-cyan-500 h-full rounded-full" style={{ width: `${g.percentage}%` }}></div></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-black text-gray-700 flex items-center mb-4">全団体の利用枠消化状況</h4>
              <div className="max-h-52 overflow-y-auto pr-2 space-y-4">
                {groupUsageStats.map(stat => (
                  <div key={stat.id} className="flex items-center justify-between gap-4 text-xs">
                    <div className="w-1/3 font-bold text-gray-600 truncate">{stat.name}</div>
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5"><div className="bg-cyan-400 h-full" style={{ width: `${Math.min(100, (stat.usedMinutes / ((stat.limitType==='30'?30:20)*60))*100)}%` }}></div></div>
                    <div className="w-auto text-right font-black text-gray-600">{Number(stat.usedMinutes/60).toFixed(1)}h</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 印刷 */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-blue-50 shadow-xl space-y-4 lg:col-span-2">
          <h3 className="font-bold text-lg flex items-center text-blue-900"><Printer className="mr-2 w-5 h-5"/> 予定表の印刷</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-5 rounded-2xl border"><input type="date" value={printWeekStart} onChange={e=>setPrintWeekStart(e.target.value)} className="border p-3 w-full mb-2 rounded bg-white font-bold" /><button onClick={()=>setShowPrintView(true)} className="bg-blue-600 text-white p-3 w-full rounded font-bold hover:bg-blue-700">7日間の印刷プレビュー</button></div>
            <div className="bg-indigo-50 p-5 rounded-2xl border"><input type="month" value={printMonthStr} onChange={e=>setPrintMonthStr(e.target.value)} className="border p-3 w-full mb-2 rounded bg-white font-bold" /><button onClick={()=>setShowMonthlyPrintView(true)} className="bg-indigo-600 text-white p-3 w-full rounded font-bold hover:bg-indigo-700">月間の印刷プレビュー</button></div>
          </div>
        </div>

        {/* 提案A：曜日指定でのメンテナンス・休館日一括登録 */}
        <div className="bg-white p-6 rounded-[2rem] border-2 border-red-50 shadow-xl space-y-4 lg:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="font-bold text-lg flex items-center text-red-900"><Ban className="w-5 h-5 mr-2" /> メンテナンス・休館日の登録（曜日指定一括対応）</h3>
            <p className="text-[10px] font-bold text-gray-500">※時間を指定しない場合は「終日休館」となります。</p>
          </div>
          <form onSubmit={addClosedPeriod} className="space-y-4 bg-red-50/50 p-4 rounded-2xl border border-red-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-[10px] font-bold text-red-700">開始日 *</label><input type="date" required value={closedStart} onChange={e=>setClosedStart(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold" /></div>
              <div><label className="text-[10px] font-bold text-red-700">終了日 (期間一括の場合)</label><input type="date" min={closedStart || undefined} value={closedEnd} onChange={e=>setClosedEnd(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold" /></div>
              <div><label className="text-[10px] font-bold text-red-700">開始時間 (空欄で終日)</label><input type="time" value={closedStartTime} onChange={e=>setClosedStartTime(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold" /></div>
              <div><label className="text-[10px] font-bold text-red-700">終了時間 (空欄で終日)</label><input type="time" value={closedEndTime} onChange={e=>setClosedEndTime(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold" /></div>
            </div>

            {/* 曜日フィルター */}
            <div className="space-y-2 pt-2 border-t border-red-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[10px] font-bold text-red-700">対象曜日（期間内の該当曜日のみ登録）</label>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setClosedWeekdays([1, 2, 3, 4, 5])} className="text-[10px] font-bold bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-100">平日のみ (月〜金)</button>
                  <button type="button" onClick={() => setClosedWeekdays([0, 6])} className="text-[10px] font-bold bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-100">土日のみ</button>
                  <button type="button" onClick={() => setClosedWeekdays([0, 1, 2, 3, 4, 5, 6])} className="text-[10px] font-bold bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-100">全曜日</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {WEEKDAY_LABELS.map((label, idx) => {
                  const active = closedWeekdays.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleClosedWeekday(idx)}
                      className={`w-10 h-10 rounded-xl font-black text-xs transition-all border-2 ${active ? 'bg-red-600 text-white border-red-600 shadow-sm' : 'bg-white text-gray-400 border-gray-200 hover:border-red-300'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end">
              <div className="flex-1"><label className="text-[10px] font-bold text-red-700">理由 (任意)</label><input type="text" placeholder="例：グラウジーズ固定枠 / ワックスがけ" value={closedReason} onChange={e=>setClosedReason(e.target.value)} className="w-full border p-2.5 rounded-xl bg-white font-bold" /></div>
              <button type="submit" disabled={isSavingClosed} className="bg-red-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-red-700 shadow-md disabled:bg-gray-300 flex items-center justify-center">
                {isSavingClosed ? <Loader2 className="w-4 h-4 animate-spin" /> : '一括登録'}
              </button>
            </div>
          </form>
          <div className="pt-4 border-t border-red-50">
             {closedDays.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-2 text-[10px] font-bold">
                <button type="button" onClick={() => setSelectedClosedIds(selectedClosedIds.length === closedDays.length ? [] : closedDays.map(cd => cd.id))} className="bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-100">{selectedClosedIds.length === closedDays.length ? '選択解除' : 'すべて選択'}</button>
                {[...new Set(closedDays.map(cd => cd.reason).filter(Boolean))].slice(0, 5).map(reason => (
                  <button key={reason} type="button" onClick={() => setSelectedClosedIds(closedDays.filter(cd => cd.reason === reason).map(cd => cd.id))} className="bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-100">「{reason}」を選択</button>
                ))}
                <button type="button" disabled={selectedClosedIds.length === 0 || isDeletingClosed} onClick={removeSelectedClosedDays} className="ml-auto bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 disabled:bg-gray-300">{isDeletingClosed ? '解除中…' : `選択した${selectedClosedIds.length}件を解除`}</button>
              </div>
             )}
             <div className="max-h-40 overflow-y-auto space-y-2">
              {closedDays.sort((a,b)=>String(a.date || "").localeCompare(String(b.date || ""))).map(cd => (
                <div key={cd.id} className="flex justify-between items-center bg-red-50 p-2 rounded border border-red-100 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={selectedClosedIds.includes(cd.id)} onChange={() => toggleClosedSelect(cd.id)} className="accent-red-600" />
                  <span className="font-bold text-red-800">{cd.date} {cd.startTime ? `(${cd.startTime}~${cd.endTime})` : '(終日)'} {cd.reason}</span></label>
                  <button onClick={()=>removeClosedDay(cd.id)} className="text-red-500 bg-white p-1 rounded border hover:bg-red-100"><X className="w-4 h-4"/></button>
                </div>
              ))}
              {closedDays.length === 0 && <p className="text-xs text-gray-400 font-bold">登録されていません</p>}
            </div>
          </div>
        </div>
      </div>
      
      {/* 未チェックインの未処理一覧 */}
      <section className="mt-12 bg-white p-6 rounded-[2rem] border-2 border-orange-100 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h3 className="font-bold text-lg flex items-center text-orange-900"><AlertTriangle className="w-5 h-5 mr-2 text-orange-500" /> 未チェックインの未処理一覧（{unprocessedNoShows.length}件）</h3>
          <p className="text-[10px] font-bold text-gray-500">対象：{checkinConfig.trackingStartDate || '2027-02-01'} 以降の予約で、終了＋{Number(checkinConfig.autoPenaltyGraceMinutes) || 30}分を過ぎても受付がなく、ペナルティ・免除のどちらも処理されていないもの（総務の予約は除く）</p>
        </div>
        {unprocessedNoShows.length === 0 ? <p className="text-center text-gray-400 py-4 font-bold text-sm">未処理の予約はありません</p> : (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <button type="button" onClick={() => setSelectedNoShowIds(selectedNoShowIds.length === unprocessedNoShows.length ? [] : unprocessedNoShows.map(r => r.id))} className="bg-white border border-orange-200 text-orange-700 px-3 py-1.5 rounded-lg hover:bg-orange-50">{selectedNoShowIds.length === unprocessedNoShows.length ? '選択解除' : 'すべて選択'}</button>
              <span className="text-gray-500">{selectedNoShowIds.length}件 選択中</span>
              <div className="ml-auto flex gap-2">
                <button type="button" disabled={selectedNoShowIds.length === 0 || isProcessingNoShow} onClick={() => processNoShows('exempt', selectedNoShowIds)} className="bg-slate-700 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 disabled:bg-gray-300">選択分を免除</button>
                <button type="button" disabled={selectedNoShowIds.length === 0 || isProcessingNoShow} onClick={() => processNoShows('penalty', selectedNoShowIds)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 disabled:bg-gray-300">選択分にペナルティ付与</button>
              </div>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2">
              {unprocessedNoShows.map(r => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-orange-50/60 p-3 rounded-xl border border-orange-100 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer min-w-0">
                    <input type="checkbox" checked={selectedNoShowIds.includes(r.id)} onChange={() => toggleNoShowSelect(r.id)} className="accent-orange-600" />
                    <span className="font-bold text-gray-800 truncate">{r.date} {r.startTime}-{r.endTime}　{r.name}（ID: {groups.find(g => g.id === r.groupId)?.authId || r.authId || '-'}）　{r.place}</span>
                  </label>
                  <div className="flex gap-1.5 shrink-0">
                    <button type="button" disabled={isProcessingNoShow} onClick={() => processNoShows('checkin', [r.id])} className="bg-white border border-green-300 text-green-700 font-bold px-2.5 py-1 rounded-lg hover:bg-green-50">来館済に修正</button>
                    <button type="button" disabled={isProcessingNoShow} onClick={() => processNoShows('exempt', [r.id])} className="bg-white border border-slate-300 text-slate-700 font-bold px-2.5 py-1 rounded-lg hover:bg-slate-50">免除</button>
                    <button type="button" disabled={isProcessingNoShow} onClick={() => processNoShows('penalty', [r.id])} className="bg-white border border-red-300 text-red-600 font-bold px-2.5 py-1 rounded-lg hover:bg-red-50">ペナルティ</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* 利用実績レポート（月次） */}
      <section className="mt-12 bg-white p-6 rounded-[2rem] border-2 border-emerald-100 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h3 className="font-bold text-lg flex items-center text-emerald-900"><BarChart3 className="w-5 h-5 mr-2 text-emerald-500" /> 利用実績レポート（月次）</h3>
          <div className="flex flex-wrap gap-2 items-center">
            <input type="month" value={reportMonth} onChange={e => e.target.value && setReportMonth(e.target.value)} className="border-2 border-emerald-100 p-2 rounded-xl font-bold text-sm" />
            <button type="button" onClick={exportMonthlyReportCSV} className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-emerald-700 shadow"><Download className="w-4 h-4" />団体別CSV</button>
            <button type="button" onClick={exportMonthlyDetailCSV} className="flex items-center gap-1.5 bg-white border-2 border-emerald-200 text-emerald-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-emerald-50"><Download className="w-4 h-4" />明細CSV</button>
          </div>
        </div>
        {(() => { const t = monthlyReport.total; return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            {[
              ['予約件数', `${t.count}件`],
              ['利用時間', `${(t.minutes / 60).toFixed(1)}h`],
              ['来館率', pct(t.checkedIn, t.pastCount)],
              ['実人数／予約人数', pct(t.actual, t.plannedOfChecked)],
              ['未チェックイン', `${t.noShowPenalized + t.noShowExempted + t.noShowUnprocessed}件`],
              ['当日・無断キャンセル等', `${t.lateCancel}件`],
            ].map(([label, val]) => (
              <div key={label} className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-3"><p className="text-[10px] font-bold text-emerald-700">{label}</p><p className="text-lg font-black text-gray-800">{val}</p></div>
            ))}
          </div>
        ); })()}
        <p className="text-[10px] font-bold text-gray-400">※来館率＝チェックイン済 ÷ 利用日が今日以前の有効な予約。実人数／予約人数はチェックイン済の予約のみで計算。対象は {monthlyReport.rows.length}団体。</p>
      </section>

      {/* 予約の一括取消・削除 */}
      <section className="mt-12 bg-white p-6 rounded-[2rem] border-2 border-rose-100 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h3 className="font-bold text-lg flex items-center text-rose-900"><Trash2 className="w-5 h-5 mr-2 text-rose-500" /> 予約の一括取消・削除（定期予約の整理など）</h3>
          <p className="text-[10px] font-bold text-gray-500">団体・期間・曜日・開始時間で絞り込み、該当する予約をまとめて処理します。</p>
        </div>
        <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div><label className="text-[10px] font-bold text-rose-700">団体 *</label>
              <select value={bulkGroupId} onChange={e => { setBulkGroupId(e.target.value); setBulkStartTime(''); }} className="w-full border p-2 rounded-xl bg-white font-bold text-sm">
                <option value="">-- 団体を選択 --</option>
                {groups.map(g => <option key={g.id} value={g.id}>{g.name}（{g.authId}）</option>)}
              </select></div>
            <div><label className="text-[10px] font-bold text-rose-700">開始日 *</label><input type="date" value={bulkFrom} onChange={e => setBulkFrom(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold text-sm" /></div>
            <div><label className="text-[10px] font-bold text-rose-700">終了日（空欄で開始日のみ）</label><input type="date" min={bulkFrom || undefined} value={bulkTo} onChange={e => setBulkTo(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold text-sm" /></div>
            <div><label className="text-[10px] font-bold text-rose-700">開始時間（空欄ですべて）</label>
              <select value={bulkStartTime} onChange={e => setBulkStartTime(e.target.value)} className="w-full border p-2 rounded-xl bg-white font-bold text-sm">
                <option value="">すべての時間</option>
                {bulkStartTimeOptions.map(t => <option key={t} value={t}>{t}〜</option>)}
              </select></div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-100">
            <span className="text-[10px] font-bold text-rose-700 mr-1">対象曜日</span>
            {WEEKDAY_LABELS.map((label, idx) => (
              <button key={idx} type="button" onClick={() => toggleBulkWeekday(idx)} className={`w-9 h-9 rounded-xl font-black text-xs border-2 transition-all ${bulkWeekdays.includes(idx) ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-gray-400 border-gray-200 hover:border-rose-300'}`}>{label}</button>
            ))}
            <button type="button" onClick={() => setBulkWeekdays([0, 1, 2, 3, 4, 5, 6])} className="text-[10px] font-bold bg-white border border-rose-200 text-rose-700 px-2.5 py-1 rounded-lg hover:bg-rose-100">全曜日</button>
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-rose-800 ml-auto cursor-pointer"><input type="checkbox" checked={bulkOnlyRecurring} onChange={e => setBulkOnlyRecurring(e.target.checked)} className="accent-rose-600" />定期予約・自動予約だけ</label>
          </div>
        </div>
        {!bulkGroupId || !bulkFrom ? (
          <p className="text-center text-gray-400 py-3 font-bold text-sm">団体と開始日を選ぶと、対象の予約が表示されます</p>
        ) : bulkCandidates.length === 0 ? (
          <p className="text-center text-gray-400 py-3 font-bold text-sm">条件に合う予約はありません</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="text-rose-800">対象 {bulkTargets.length}件{bulkExcludeIds.length > 0 ? `（${bulkExcludeIds.length}件を除外中）` : ''}</span>
              <span className="text-[10px] text-gray-400">※チェックを外した予約は対象から除外されます</span>
              <div className="ml-auto flex gap-2">
                <button type="button" disabled={bulkTargets.length === 0 || isBulkProcessing} onClick={() => runBulkAction('cancel')} className="bg-yellow-500 text-white px-3 py-1.5 rounded-lg hover:bg-yellow-600 disabled:bg-gray-300">{isBulkProcessing ? '処理中…' : `${bulkTargets.length}件を取消`}</button>
                <button type="button" disabled={bulkTargets.length === 0 || isBulkProcessing} onClick={() => runBulkAction('delete')} className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 disabled:bg-gray-300">{isBulkProcessing ? '処理中…' : `${bulkTargets.length}件を完全削除`}</button>
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1.5">
              {bulkCandidates.map(r => (
                <label key={r.id} className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-bold cursor-pointer ${bulkExcludeIds.includes(r.id) ? 'bg-gray-50 border-gray-200 text-gray-400' : 'bg-rose-50/60 border-rose-100 text-gray-800'}`}>
                  <input type="checkbox" checked={!bulkExcludeIds.includes(r.id)} onChange={() => toggleBulkExclude(r.id)} className="accent-rose-600" />
                  <span>{r.date}（{WEEKDAY_LABELS[parseLocalDate(r.date).getDay()]}）{r.startTime}-{r.endTime}　{r.place} {Array.isArray(r.courts) ? `(${r.courts.join(', ')})` : ''}</span>
                  {(r.isRecurring || r.autoBooked) && <span className="ml-auto text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">{r.autoBooked ? '自動予約' : '定期'}</span>}
                </label>
              ))}
            </div>
          </>
        )}
      </section>

      {/* 🟡④ 全予約リスト（月別フィルター復元） */}
      <section className="mt-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
          <h3 className="font-bold text-xl text-blue-900 flex items-center"><Calendar className="mr-2 w-6 h-6" /> 全予約リスト（{filteredAndSortedReservations.length}件）</h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-blue-50 p-4 rounded-2xl">
          <select value={resFilterPeriod} onChange={e => setResFilterPeriod(e.target.value)} className="flex-1 p-2.5 rounded-xl font-bold bg-white border border-blue-100">
            {periodOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select value={resFilterGroup} onChange={e => setResFilterGroup(e.target.value)} className="flex-1 p-2.5 rounded-xl font-bold bg-white border border-blue-100">
            <option value="all">すべての団体</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div className="space-y-4">
          {filteredAndSortedReservations.length === 0 ? <p className="text-center text-gray-400 py-8 font-bold">該当する予約はありません</p> : filteredAndSortedReservations.map(res => (
            <div key={res.id} className={`bg-white p-6 rounded-3xl border flex flex-col md:flex-row justify-between gap-4 ${res.status === 'cancelled' ? 'opacity-60 bg-gray-50' : ''}`}>
              <div className="flex-1 space-y-1">
                <div className="font-black text-xl">
                  {res.date} <span className="text-blue-600">({res.startTime}-{res.endTime})</span>{' '}
                  {res.status === 'cancelled' && (
                    <span className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded-full">
                      キャンセル済（{isQuotaConsuming(res) ? '枠消費中' : '枠戻し済'}：{res.cancelReason || '-'}）
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-gray-600">{res.place} {res.courts ? `(${Array.isArray(res.courts) ? res.courts.join(', ') : res.courts})` : ''} | {res.name}</div>
                {res.status !== 'cancelled' && (() => { const ck = getCheckInLabel(res, formatDateStr(new Date()), groups); return (
                  <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-black">
                    <span className={`px-2 py-0.5 rounded ${ck === 'チェックイン済' ? 'bg-green-100 text-green-700 border border-green-200' : ck.startsWith('未チェックイン') ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>{ck}</span>
                    <span className="px-2 py-0.5 rounded bg-gray-50 text-gray-600 border border-gray-200">想定 {res.userCount || '-'}名{res.actualUserCount != null && res.actualUserCount !== '' ? ` ／ 実人数 ${res.actualUserCount}名` : ''}</span>
                  </div>
                ); })()}
              </div>
              <div className="flex gap-2 items-center">
                {res.status === 'cancelled' ? <button onClick={()=>updateReservationStatus(res.id, 'approved')} className="bg-blue-50 text-blue-700 font-bold text-xs px-4 py-2 rounded-xl border border-blue-200">復元</button> : <button onClick={()=>updateReservationStatus(res.id, 'cancelled')} className="bg-yellow-50 text-yellow-700 font-bold text-xs px-4 py-2 rounded-xl border border-yellow-200">取消(枠消費)</button>}
                <button onClick={()=>deleteReservationPermanent(res.id)} className="bg-red-50 text-red-600 font-bold text-xs px-4 py-2 rounded-xl border border-red-200">完全消去</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// --- 7日間印刷ビュー ---
function WeeklyPrintView({ reservations, closedDays, operatingHours, weekStartStr, onBack }) {
  const weekStart = parseLocalDate(weekStartStr) || new Date();
  const displayDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return formatDateStr(d);
  });

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @page { size: A3 landscape; margin: 10mm; }
      @media print {
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { background-color: white !important; }
        table { page-break-inside: auto; }
        tr { page-break-inside: avoid; page-break-after: auto; }
        td, th { padding: 2px !important; font-size: 10px !important; line-height: 1.2 !important; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="flex justify-between items-center print:hidden bg-white p-6 rounded-2xl shadow-xl border-2 border-blue-100">
        <div className="flex items-center space-x-3">
          <Printer className="w-8 h-8 text-blue-600" />
          <div>
            <h3 className="text-xl font-bold">掲示用 7日間予定表 (印刷)</h3>
            <p className="text-xs text-gray-500 font-bold">自動的にA3横向き設定になっています。</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button onClick={onBack} className="px-6 py-2 font-bold text-gray-500 border rounded-xl hover:bg-gray-50">管理画面に戻る</button>
          <button onClick={() => window.print()} className="bg-blue-600 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all">印刷する</button>
        </div>
      </div>

      <div className="bg-white p-4 min-h-[800px] font-sans print:p-0 print:min-h-0 overflow-x-auto">
        <div className="text-center mb-6 print:mb-2">
          <h2 className="text-2xl print:text-lg font-bold border-b-[3px] border-black inline-block px-12 pb-2 tracking-widest">KAITEKIケミカル体育館 利用予定表 (7日間)</h2>
          <p className="text-base print:text-sm font-bold mt-2">{displayDays[0]} 〜 {displayDays[6]}</p>
        </div>

        <div className="border-[3px] border-black bg-white min-w-[900px]">
          <table className="w-full table-fixed border-collapse text-[10px]">
            <thead>
              <tr className="bg-gray-100 border-b-[3px] border-black">
                <th className="border-r-[3px] border-black p-1 w-[8%] font-bold text-gray-800">日付</th>
                <th className="border-r-[3px] border-black p-1 w-[10%] font-bold text-gray-800">施設 / コート</th>
                {TIME_SLOTS.map((t, i) => (
                  <th key={t} className={`p-0.5 font-mono text-[8px] sm:text-[9px] font-bold text-gray-800 border-gray-300 ${i < TIME_SLOTS.length - 1 ? 'border-r' : ''}`}>
                    {t.replace(/^0/, '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayDays.map((d, dayIndex) => {
                const dateObj = parseLocalDate(d) || new Date();
                const dayClosures = closedDays.filter(cd => cd.date === d);
                const isAllClosed = dayClosures.some(cd => !cd.startTime || !cd.endTime);
                const isPartiallyClosed = dayClosures.length > 0 && !isAllClosed;
                const { open, close } = getOperatingHoursForDate(d, operatingHours);

                const dayLabel = `${String(d || "").split('-')[1]}/${String(d || "").split('-')[2]} (${WEEKDAY_LABELS[dateObj.getDay()]})`;
                const isHol = isHoliday(d);
                const dayColor = dateObj.getDay() === 0 || isHol ? 'text-red-600' : dateObj.getDay() === 6 ? 'text-blue-600' : 'text-gray-900';

                return (
                  <React.Fragment key={d}>
                    {RESOURCES.map((res, rIndex) => {
                      const isLastResource = rIndex === RESOURCES.length - 1;
                      return (
                        <tr key={`${d}-${res.id}`} className={`h-7 sm:h-8 ${isLastResource && dayIndex < displayDays.length - 1 ? 'border-b-[3px] border-black' : 'border-b border-gray-300'}`}>
                          {rIndex === 0 && (
                            <td rowSpan={RESOURCES.length} className={`border-r-[3px] border-black p-1 text-center font-bold bg-white ${dayColor} text-sm whitespace-nowrap`}>
                              {dayLabel}
                              {isHol && <span className="text-[10px] text-red-500 ml-1">祝</span>}
                              {isAllClosed && <div className="text-[10px] text-red-500 mt-2 font-black">【休館】</div>}
                              {isPartiallyClosed && <div className="text-[8px] text-orange-500 mt-2 font-black">一部制限あり</div>}
                            </td>
                          )}
                          <td className="border-r-[3px] border-black p-1 font-bold bg-white text-gray-800 whitespace-nowrap text-center text-[10px] print:text-[8px]">
                            {res.id === '多目的室' ? '多目的室' : `コート${res.id} `}
                            {res.id !== '多目的室' && <span className="text-[8px] text-gray-400 print:text-[6px]">({['A', 'B', 'C'].includes(res.id) ? '用具' : '入口'})</span>}
                          </td>

                          {(() => {
                            const cells = [];
                            let cIndex = 0;
                            while (cIndex < TIME_SLOTS.length) {
                              const start = TIME_SLOTS[cIndex];
                              const end = END_TIMES[cIndex];
                              const isLastSlot = cIndex === TIME_SLOTS.length - 1;
                              const isOutside = start < open || end > close;

                              const isClosedSlot = dayClosures.some(cd => {
                                if (!cd.startTime || !cd.endTime) return true;
                                return isTimeOverlapping(start, end, cd.startTime, cd.endTime);
                              });

                              const matchingRes = reservations.find(r => {
                                if (r.date !== d || r.status === 'cancelled') return false;
                                if (!isTimeOverlapping(start, end, r.startTime, r.endTime)) return false;
                                const hasCourt = Array.isArray(r.courts) ? r.courts.includes(res.id) : String(r.courts || "").includes(res.id);
                                if (res.type === '体育館' && String(r.place || "").includes('体育館') && hasCourt) return true;
                                if (res.type === '多目的室' && String(r.place || "").includes('多目的室')) return true;
                                return false;
                              });

                              if (isOutside) {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''} bg-slate-200`}></td>);
                                cIndex++;
                              } else if (isClosedSlot) {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''} bg-[repeating-linear-gradient(45deg,rgba(0,0,0,0.05),rgba(0,0,0,0.05)_4px,rgba(255,0,0,0.2)_4px,rgba(255,0,0,0.2)_8px)]`}></td>);
                                cIndex++;
                              } else if (matchingRes) {
                                let span = 1;
                                let nextIndex = cIndex + 1;
                                while (nextIndex < TIME_SLOTS.length) {
                                  const nextStart = TIME_SLOTS[nextIndex];
                                  const nextEnd = END_TIMES[nextIndex];
                                  const nextOutside = nextStart < open || nextEnd > close;
                                  const nextClosed = dayClosures.some(cd => !cd.startTime || !cd.endTime || isTimeOverlapping(nextStart, nextEnd, cd.startTime, cd.endTime));
                                  if (!nextOutside && !nextClosed && isTimeOverlapping(nextStart, nextEnd, matchingRes.startTime, matchingRes.endTime)) {
                                    span++;
                                    nextIndex++;
                                  } else {
                                    break;
                                  }
                                }

                                const bgColor = matchingRes.userType === 'mcc' ? 'bg-purple-200' : matchingRes.userType === 'employee' ? 'bg-blue-200' : matchingRes.userType === 'soumu' ? 'bg-gray-300' : 'bg-green-200';
                                const isLastSpanSlot = (cIndex + span - 1) === TIME_SLOTS.length - 1;

                                cells.push(
                                  <td key={start} colSpan={span} className={`p-0 relative border-gray-300 ${!isLastSpanSlot ? 'border-r' : ''}`}>
                                    <div className={`absolute inset-0 flex ${bgColor}`}>
                                      {Array.from({ length: span }).map((_, i) => (
                                        <div key={i} className={`flex-1 ${i < span - 1 ? 'border-r border-gray-300/50' : ''}`}></div>
                                      ))}
                                    </div>
                                    <div className="absolute inset-0 border-[2px] border-black pointer-events-none z-10"></div>
                                    <div className="absolute inset-0 flex items-center justify-center p-0.5 overflow-hidden z-20">
                                      <span className="font-bold text-black leading-tight text-center break-words text-[9px] sm:text-[10px] bg-white/60 px-1 rounded shadow-sm">
                                        {matchingRes.name}
                                      </span>
                                    </div>
                                  </td>
                                );
                                cIndex += span;
                              } else {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''}`}></td>);
                                cIndex++;
                              }
                            }
                            return cells;
                          })()}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-between items-end text-[12px] font-bold text-gray-600">
          <div className="flex flex-wrap gap-6">
            <span className="flex items-center"><span className="w-4 h-4 bg-purple-200 border-2 border-black inline-block mr-2"></span>会社の部活</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-blue-200 border-2 border-black inline-block mr-2"></span>従業員</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-green-200 border-2 border-black inline-block mr-2"></span>一般・団体</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-gray-300 border-2 border-black inline-block mr-2"></span>総務</span>
          </div>
          <div>出力日時: {new Date().toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}

// --- 月間印刷ビュー ---
function MonthlyPrintView({ reservations, closedDays, operatingHours, monthStr, onBack }) {
  const [yearStr, mStr] = String(monthStr || "").split('-');
  const year = parseInt(yearStr, 10) || new Date().getFullYear();
  const month = parseInt(mStr, 10) || (new Date().getMonth() + 1);

  const daysInMonth = getDaysInMonth(year, month);
  const displayDays = Array.from({ length: daysInMonth }, (_, i) => {
    return formatDateStr(new Date(year, month - 1, i + 1));
  });

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @page { size: A3 landscape; margin: 10mm; }
      @media print {
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { background-color: white !important; }
        table { page-break-inside: auto; }
        tr { page-break-inside: avoid; page-break-after: auto; }
        td, th { padding: 2px !important; font-size: 10px !important; line-height: 1.2 !important; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="flex justify-between items-center print:hidden bg-white p-6 rounded-2xl shadow-xl border-2 border-indigo-100">
        <div className="flex items-center space-x-3">
          <Printer className="w-8 h-8 text-indigo-600" />
          <div>
            <h3 className="text-xl font-bold">管理者 確認用 予定表 (月間タイムライン)</h3>
            <p className="text-xs text-gray-500 font-bold">自動的にA3横向き設定になっています。</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button onClick={onBack} className="px-6 py-2 font-bold text-gray-500 border rounded-xl hover:bg-gray-50">管理画面に戻る</button>
          <button onClick={() => window.print()} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all">印刷する</button>
        </div>
      </div>

      <div className="bg-white p-4 min-h-[800px] font-sans print:p-0 print:min-h-0 overflow-x-auto">
        <div className="text-center mb-6 print:mb-2">
          <h2 className="text-2xl print:text-lg font-bold border-b-[3px] border-black inline-block px-12 pb-2 tracking-widest">KAITEKIケミカル体育館 月間予定表 ({year}年{month}月)</h2>
        </div>

        <div className="border-[3px] border-black bg-white min-w-[900px]">
          <table className="w-full table-fixed border-collapse text-[10px]">
            <thead>
              <tr className="bg-gray-100 border-b-[3px] border-black">
                <th className="border-r-[3px] border-black p-1 w-[8%] font-bold text-gray-800">日付</th>
                <th className="border-r-[3px] border-black p-1 w-[10%] font-bold text-gray-800">施設 / コート</th>
                {TIME_SLOTS.map((t, i) => (
                  <th key={t} className={`p-0.5 font-mono text-[8px] sm:text-[9px] font-bold text-gray-800 border-gray-300 ${i < TIME_SLOTS.length - 1 ? 'border-r' : ''}`}>
                    {t.replace(/^0/, '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayDays.map((d, dayIndex) => {
                const dateObj = parseLocalDate(d) || new Date();
                const dayClosures = closedDays.filter(cd => cd.date === d);
                const isAllClosed = dayClosures.some(cd => !cd.startTime || !cd.endTime);
                const isPartiallyClosed = dayClosures.length > 0 && !isAllClosed;
                const { open, close } = getOperatingHoursForDate(d, operatingHours);

                const dayLabel = `${String(d || "").split('-')[1]}/${String(d || "").split('-')[2]} (${WEEKDAY_LABELS[dateObj.getDay()]})`;
                const isHol = isHoliday(d);
                const dayColor = dateObj.getDay() === 0 || isHol ? 'text-red-600' : dateObj.getDay() === 6 ? 'text-blue-600' : 'text-gray-900';

                return (
                  <React.Fragment key={d}>
                    {RESOURCES.map((res, rIndex) => {
                      const isLastResource = rIndex === RESOURCES.length - 1;
                      return (
                        <tr key={`${d}-${res.id}`} className={`h-7 sm:h-8 ${isLastResource && dayIndex < displayDays.length - 1 ? 'border-b-[3px] border-black' : 'border-b border-gray-300'}`}>
                          {rIndex === 0 && (
                            <td rowSpan={RESOURCES.length} className={`border-r-[3px] border-black p-1 text-center font-bold bg-white ${dayColor} text-sm whitespace-nowrap`}>
                              {dayLabel}
                              {isHol && <span className="text-[10px] text-red-500 ml-1">祝</span>}
                              {isAllClosed && <div className="text-[10px] text-red-500 mt-2 font-black">【休館】</div>}
                              {isPartiallyClosed && <div className="text-[8px] text-orange-500 mt-2 font-black">一部制限あり</div>}
                            </td>
                          )}
                          <td className="border-r-[3px] border-black p-1 font-bold bg-white text-gray-800 whitespace-nowrap text-center text-[10px] print:text-[8px]">
                            {res.id === '多目的室' ? '多目的室' : `コート${res.id} `}
                            {res.id !== '多目的室' && <span className="text-[8px] text-gray-400 print:text-[6px]">({['A', 'B', 'C'].includes(res.id) ? '用具' : '入口'})</span>}
                          </td>

                          {(() => {
                            const cells = [];
                            let cIndex = 0;
                            while (cIndex < TIME_SLOTS.length) {
                              const start = TIME_SLOTS[cIndex];
                              const end = END_TIMES[cIndex];
                              const isLastSlot = cIndex === TIME_SLOTS.length - 1;
                              const isOutside = start < open || end > close;

                              const isClosedSlot = dayClosures.some(cd => {
                                if (!cd.startTime || !cd.endTime) return true;
                                return isTimeOverlapping(start, end, cd.startTime, cd.endTime);
                              });

                              const matchingRes = reservations.find(r => {
                                if (r.date !== d || r.status === 'cancelled') return false;
                                if (!isTimeOverlapping(start, end, r.startTime, r.endTime)) return false;
                                const hasCourt = Array.isArray(r.courts) ? r.courts.includes(res.id) : String(r.courts || "").includes(res.id);
                                if (res.type === '体育館' && String(r.place || "").includes('体育館') && hasCourt) return true;
                                if (res.type === '多目的室' && String(r.place || "").includes('多目的室')) return true;
                                return false;
                              });

                              if (isOutside) {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''} bg-slate-200`}></td>);
                                cIndex++;
                              } else if (isClosedSlot) {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''} bg-[repeating-linear-gradient(45deg,rgba(0,0,0,0.05),rgba(0,0,0,0.05)_4px,rgba(255,0,0,0.2)_4px,rgba(255,0,0,0.2)_8px)]`}></td>);
                                cIndex++;
                              } else if (matchingRes) {
                                let span = 1;
                                let nextIndex = cIndex + 1;
                                while (nextIndex < TIME_SLOTS.length) {
                                  const nextStart = TIME_SLOTS[nextIndex];
                                  const nextEnd = END_TIMES[nextIndex];
                                  const nextOutside = nextStart < open || nextEnd > close;
                                  const nextClosed = dayClosures.some(cd => !cd.startTime || !cd.endTime || isTimeOverlapping(nextStart, nextEnd, cd.startTime, cd.endTime));
                                  if (!nextOutside && !nextClosed && isTimeOverlapping(nextStart, nextEnd, matchingRes.startTime, matchingRes.endTime)) {
                                    span++;
                                    nextIndex++;
                                  } else {
                                    break;
                                  }
                                }

                                const bgColor = matchingRes.userType === 'mcc' ? 'bg-purple-200' : matchingRes.userType === 'employee' ? 'bg-blue-200' : matchingRes.userType === 'soumu' ? 'bg-gray-300' : 'bg-green-200';
                                const isLastSpanSlot = (cIndex + span - 1) === TIME_SLOTS.length - 1;

                                cells.push(
                                  <td key={start} colSpan={span} className={`p-0 relative border-gray-300 ${!isLastSpanSlot ? 'border-r' : ''}`}>
                                    <div className={`absolute inset-0 flex ${bgColor}`}>
                                      {Array.from({ length: span }).map((_, i) => (
                                        <div key={i} className={`flex-1 ${i < span - 1 ? 'border-r border-gray-300/50' : ''}`}></div>
                                      ))}
                                    </div>
                                    <div className="absolute inset-0 border-[2px] border-black pointer-events-none z-10"></div>
                                    <div className="absolute inset-0 flex items-center justify-center p-0.5 overflow-hidden z-20">
                                      <span className="font-bold text-black leading-tight text-center break-words text-[9px] sm:text-[10px] bg-white/60 px-1 rounded shadow-sm">
                                        {matchingRes.name}
                                      </span>
                                    </div>
                                  </td>
                                );
                                cIndex += span;
                              } else {
                                cells.push(<td key={start} className={`border-gray-300 ${!isLastSlot ? 'border-r' : ''}`}></td>);
                                cIndex++;
                              }
                            }
                            return cells;
                          })()}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-between items-end text-[12px] font-bold text-gray-600">
          <div className="flex flex-wrap gap-6">
            <span className="flex items-center"><span className="w-4 h-4 bg-purple-200 border-2 border-black inline-block mr-2"></span>会社の部活</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-blue-200 border-2 border-black inline-block mr-2"></span>従業員</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-green-200 border-2 border-black inline-block mr-2"></span>一般・団体</span>
            <span className="flex items-center"><span className="w-4 h-4 bg-gray-300 border-2 border-black inline-block mr-2"></span>総務</span>
          </div>
          <div>出力日時: {new Date().toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}

// --- 規約画面（開館時間・ペナルティ日数に連動） ---
function RulesView({ operatingHours, penaltySettings }) {
  // 今日の日付に応じて規約の表示を自動切替（ルール変更日を過ぎると新ルールのみ表示）
  const now = useNow(60000);
  const todayStr = formatDateStr(now);
  const currentRule = getRulesForDate(todayStr);
  const currentHoliday = getHolidayHoursForRule(currentRule, operatingHours);
  const nextRule = getNextRuleChange(todayStr);
  const nextHoliday = nextRule ? getHolidayHoursForRule(nextRule, operatingHours) : null;
  return (
    <div className="max-w-4xl mx-auto bg-white p-10 sm:p-16 rounded-[3.5rem] border shadow-2xl animate-in fade-in zoom-in-95 duration-500">
      <h2 className="text-3xl font-bold mb-12 border-b-8 border-blue-500 pb-6 text-blue-900 flex justify-between items-center tracking-tight">
        体育館 貸出運用ルール <Info className="w-10 h-10 text-blue-100" />
      </h2>
      <div className="grid md:grid-cols-2 gap-16 text-gray-800">
        <div className="space-y-12 font-bold">
          <section>
            <h3 className="flex items-center text-blue-800 text-2xl mb-8 border-l-[10px] border-blue-700 pl-6 tracking-tight font-black">① 利用時間・休館</h3>
            <div className="bg-gray-50 p-8 rounded-[3rem] space-y-8 shadow-inner border-2 border-white leading-relaxed">
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xl"><span>平日</span><span className="bg-gray-900 text-white px-5 py-1.5 rounded-2xl shadow-xl font-mono">{currentRule.open} - {currentRule.close}</span></div>
                <div className="flex justify-between items-center text-xl"><span>土日・祝日</span><span className="bg-gray-900 text-white px-5 py-1.5 rounded-2xl shadow-xl font-mono">{currentHoliday.open} - {currentHoliday.close}</span></div>
              </div>
              <div className="pt-8 border-t-2 border-gray-100 space-y-4">
                <p className="text-base text-blue-600 font-black tracking-tighter leading-none">日曜日もご予約・ご利用いただけます。</p>
                {currentRule.durationLimit && (
                  <p className="text-sm text-gray-700 font-bold leading-relaxed">1日あたりの予約上限：{getDurationLimitText(currentRule)}<br/><span className="text-xs text-gray-500">※上限を超える場合は、総務に相談し許可がおりた場合のみ利用できます。</span></p>
                )}
                {nextRule && (
                  <p className="text-sm text-orange-700 font-bold leading-relaxed">【{formatRuleDateJa(nextRule.effectiveFrom)}の利用分から変更】<br/>開館時間：平日 {nextRule.open} - {nextRule.close}／土日・祝日 {nextHoliday.open} - {nextHoliday.close}{nextRule.durationLimit && <><br/>1日あたりの予約上限：{getDurationLimitText(nextRule)}<br/><span className="text-xs text-gray-500">※上限を超える場合は、総務に相談し許可がおりた場合のみ利用できます。</span></>}</p>
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="flex items-center text-blue-800 text-2xl mb-8 border-l-[10px] border-blue-700 pl-6 tracking-tight font-black">② 予約の開放日と期間</h3>
            <div className="bg-blue-50 p-6 sm:p-8 rounded-[3rem] space-y-6 shadow-inner border-2 border-white">
              <p className="text-base sm:text-lg font-bold text-blue-900 mb-2 text-center bg-white p-3 rounded-2xl shadow-sm border border-blue-100">
                新しい予約枠は、<span className="text-orange-600 font-black text-xl mx-1">毎月1日の昼12:00</span> に自動開放されます。
              </p>
              
              <div className="space-y-3">
                <div className="bg-white p-4 rounded-2xl border-2 border-purple-100 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded font-black whitespace-nowrap">会社の部活</span>
                      <span className="text-sm font-bold text-gray-800">1年分保有（当月〜11ヶ月先まで）</span>
                    </div>
                    <span className="text-xs text-gray-500 font-bold bg-gray-50 px-2 py-1 rounded border border-gray-100">例: 10/1 → 翌年9月分開放</span>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border-2 border-blue-100 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded font-black whitespace-nowrap">従業員</span>
                      <span className="text-sm font-bold text-gray-800">3ヶ月分保有（当月〜2ヶ月先まで）</span>
                    </div>
                    <span className="text-xs text-gray-500 font-bold bg-gray-50 px-2 py-1 rounded border border-gray-100">例: 10/1 → 12月分開放</span>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border-2 border-green-100 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-black whitespace-nowrap">一般・団体</span>
                      <span className="text-sm font-bold text-gray-800">2ヶ月分保有（当月〜1ヶ月先まで）</span>
                    </div>
                    <span className="text-xs text-gray-500 font-bold bg-gray-50 px-2 py-1 rounded border border-gray-100">例: 10/1 → 11月分開放</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
        
        <div className="space-y-12">
          <section>
            <h3 className="flex items-center text-red-800 text-2xl mb-8 border-l-[10px] border-red-700 pl-6 tracking-tight font-black">③ キャンセルルール</h3>
            <div className="bg-red-50 p-8 rounded-[3rem] space-y-6 shadow-inner border-2 border-white">
              <p className="text-sm font-bold text-red-900">
                より多くの方にご利用いただくため、キャンセルには自動ペナルティ（予約停止）が適用されます。
              </p>
              <div className="bg-white p-4 rounded-2xl border border-red-100 text-xs font-bold text-gray-700 space-y-2">
                <div className="text-red-600 font-black mb-1 border-b border-red-100 pb-1">■ ペナルティ対象</div>
                <p>・当日キャンセル・無断キャンセル</p>
                <p>・当日の受付iPadでの未チェックイン（予約終了時刻を過ぎても受付がない場合）</p>
                <p className="text-[10px] text-gray-500 leading-relaxed mt-1">※前日までのキャンセルは対象外です{ENFORCE_MONTHLY_QUOTA ? '（利用枠も戻ります）' : ''}。<br />※予約後1時間以内の取り消しであればペナルティは課されません。</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-red-100 text-xs font-bold text-gray-700 space-y-2">
                <div className="text-red-600 font-black mb-1 border-b border-red-100 pb-1">■ ペナルティ内容</div>
                <div className="grid grid-cols-2 gap-2 text-center mt-2">
                  <div className="bg-gray-100 p-3 rounded-xl border border-gray-200"><p className="text-[10px] text-gray-500 mb-1">初回</p><p className="text-base font-black text-gray-800">注意</p></div>
                  <div className="bg-red-100 p-3 rounded-xl border border-red-200"><p className="text-[10px] text-red-600 mb-1">2回目以降</p><p className="text-base font-black text-red-800">{penaltySettings?.secondPenaltyDays || 30}日間の予約停止</p></div>
                </div>
              </div>
              <p className="text-[10px] font-black text-red-700"><AlertTriangle className="inline w-3 h-3 mr-1" />災害・大雪などの場合は免除されます。管理者に申告してください。</p>
            </div>
          </section>

          <section>
            <h3 className="flex items-center text-red-800 text-2xl mb-8 border-l-[10px] border-red-700 pl-6 tracking-tight font-black">④ 利用ルール違反について</h3>
            <div className="bg-white p-8 rounded-[3rem] space-y-4 shadow-inner border-2 border-red-100">
              <p className="text-sm font-bold text-red-900 mb-4">次のような状況が発覚した場合は、一定期間利用をお断りすることがございます。</p>
              <ul className="space-y-3 font-bold text-gray-700 text-sm">
                <li className="flex items-start"><span className="text-red-500 mr-2">・</span>社員枠で申し込みされたにも関わらず社員不在での利用</li>
                <li className="flex items-start"><span className="text-red-500 mr-2">・</span>申請名簿以外の方の利用、名義貸し</li>
                <li className="flex items-start"><span className="text-red-500 mr-2">・</span>備品破損などの報告怠慢、ルール違反</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="flex items-center text-blue-800 text-2xl mb-8 border-l-[10px] border-blue-700 pl-6 tracking-tight font-black">⑤ 遵守事項</h3>
            <ul className="space-y-4 font-bold text-gray-700">
              <li className="flex items-start bg-gray-50/80 p-4 rounded-[2rem] border border-gray-100">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] mr-4 flex-shrink-0 font-black">1</span><p className="text-sm">飲食場所：指定場所にてお願いします。</p>
              </li>
              <li className="flex items-start bg-gray-50/80 p-4 rounded-[2rem] border border-gray-100">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] mr-4 flex-shrink-0 font-black">2</span><p className="text-sm">終了後は必ずモップ掛け。ゴミは各自持ち帰り。</p>
              </li>
              <li className="flex items-start bg-gray-50/80 p-4 rounded-[2rem] border border-gray-100">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] mr-4 flex-shrink-0 font-black">3</span><p className="text-sm">駐車場は指定場所のみ。構内は時速20km制限を遵守。</p>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
