// 달력과 홈 요약이 함께 쓰는 날짜·일정 도우미.
// 할 일(마감일이 있는 것)과 일정(events 컬렉션)을 같은 모양의 항목으로 맞춥니다.
import { pad, toDateStr } from './format';

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

// 시간은 실제로 정한 경우만 보입니다. 날짜만 고른 할 일(00:00)에는 시간을 붙이지 않습니다.
export function timeOf(dateTime) {
  const hm = dateTime && dateTime.length > 10 ? dateTime.slice(11, 16) : '';
  return hm && hm !== '00:00' ? hm : '';
}

// 'YYYY-MM' 달의 격자: 일요일로 시작하는 6주(42칸). 앞뒤 달 날짜도 함께 담습니다.
export function monthGrid(ym) {
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const start = new Date(y, m - 1, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return toDateStr(d);
  });
}

// 날짜 문자열('YYYY-MM-DD')의 요일 글자
export function weekdayOf(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return WEEKDAY_LABELS[new Date(y, m - 1, d).getDay()];
}

// 날짜 문자열 'YYYY-MM-DD' 에 일수를 더합니다.
export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

// 미완료 할 일과 일정을 날짜·시간 순으로 한 목록에 합칩니다.
// kind: 'todo' | 'event'. 할 일은 마감일(dueAt)을, 일정은 date 를 씁니다.
export function agendaItems(todos, events) {
  const items = [];
  for (const t of todos) {
    if (t.done || !t.dueAt) continue;
    items.push({ key: `todo-${t.id}`, kind: 'todo', id: t.id, title: t.title, date: t.dueAt.slice(0, 10), time: timeOf(t.dueAt) });
  }
  for (const e of events) {
    if (!e.date) continue;
    items.push({ key: `event-${e.id}`, kind: 'event', id: e.id, title: e.title, date: e.date, time: e.time || '', memo: e.memo || '' });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '~').localeCompare(b.time || '~'));
}
