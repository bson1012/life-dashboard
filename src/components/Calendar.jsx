// 달력: 한 달 격자에 할 일(마감일)과 일정을 함께 보여 줍니다. 날짜를 누르면 그날의 내용과 일정 추가가 나옵니다.
// 구글 캘린더 연동은 아직 없고, 일정은 이 앱 안에만 저장됩니다.
import { useState } from 'react';
import { useCollection } from '../data/useCollection';
import { PAGES } from '../config/pages';
import { formatMonthLabel, monthStr, shiftMonth, todayStr } from '../utils/format';
import { WEEKDAY_LABELS, agendaItems, monthGrid, weekdayOf } from '../utils/calendar';
import { holidaysAround } from '../utils/holidays';
import './Calendar.css';

export default function Calendar({ onNavigate }) {
  const todos = useCollection('todos');
  const events = useCollection('events');
  const today = todayStr();
  const [ym, setYm] = useState(monthStr());
  const [selected, setSelected] = useState(today);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');

  const agenda = agendaItems(todos.rows, events.rows);
  const byDate = {};
  for (const it of agenda) {
    if (!byDate[it.date]) byDate[it.date] = [];
    byDate[it.date].push(it);
  }
  const cells = monthGrid(ym);
  // 공휴일·토요일·일요일은 쉬는 날로 연한 분홍색 타일을 씁니다.
  const holidays = holidaysAround(Number(ym.slice(0, 4)));
  const dayItems = byDate[selected] ?? [];

  function pickDate(d) {
    setSelected(d);
    if (d.slice(0, 7) !== ym) setYm(d.slice(0, 7));
  }

  async function addEvent(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      await events.add({ title: title.trim(), date: selected, time, memo: memo.trim() });
      setTitle('');
      setTime('');
      setMemo('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeEvent(id) {
    if (!window.confirm('이 일정을 삭제할까요?')) return;
    setError('');
    try {
      await events.remove(id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h2>{PAGES.calendar.label}</h2>
        <div className="month-nav">
          <button className="icon-btn" onClick={() => setYm(shiftMonth(ym, -1))} aria-label="이전 달">‹</button>
          <strong>{formatMonthLabel(ym)}</strong>
          <button className="icon-btn" onClick={() => setYm(shiftMonth(ym, 1))} aria-label="다음 달">›</button>
          <button className="chip" onClick={() => pickDate(today)}>오늘</button>
        </div>
      </div>

      <div className="cal-layout">
        <section className="card">
          <div className="cal-grid cal-head">
            {WEEKDAY_LABELS.map((w) => <span key={w}>{w}</span>)}
          </div>
          <div className="cal-grid">
            {cells.map((d) => {
              const items = byDate[d] ?? [];
              const cls = [
                'cal-cell',
                d.slice(0, 7) !== ym && 'outside',
                d === today && 'today',
                d === selected && 'selected',
                (holidays[d] || ['토', '일'].includes(weekdayOf(d))) && 'rest',
              ].filter(Boolean).join(' ');
              return (
                <button key={d} type="button" className={cls} title={holidays[d]} onClick={() => pickDate(d)}>
                  <span className="cal-num">{Number(d.slice(8))}</span>
                  <span className="cal-items">
                    {items.slice(0, 3).map((it) => (
                      <i key={it.key} className={`cal-chip cal-${it.kind}`}>{it.title}</i>
                    ))}
                    {items.length > 3 && <small className="cal-more">+{items.length - 3}</small>}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="cal-legend muted">
            <i className="cal-chip cal-todo" /> 할 일
            <i className="cal-chip cal-event" /> 일정
          </p>
        </section>

        <section className="card cal-day">
          <h3>
            {selected} ({weekdayOf(selected)})
            {holidays[selected] && <small className="cal-holiday"> {holidays[selected]}</small>}
          </h3>
          {dayItems.length === 0 ? (
            <p className="muted">이 날은 아직 아무 일정이 없어요.</p>
          ) : (
            <ul className="cal-day-list">
              {dayItems.map((it) => (
                <li key={it.key}>
                  <div className="cal-day-main">
                    <span className={`cal-tag cal-${it.kind}`}>{it.kind === 'todo' ? '할 일' : '일정'}</span>
                    <b>{it.title}</b>
                    {it.time && <small className="muted">{it.time}</small>}
                    {it.memo && <small className="muted cal-memo">{it.memo}</small>}
                  </div>
                  {it.kind === 'todo' ? (
                    <button className="link-btn" onClick={() => onNavigate('todos')}>보기</button>
                  ) : (
                    <button className="link-btn" onClick={() => removeEvent(it.id)}>삭제</button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <form className="cal-form" onSubmit={addEvent}>
            <h4>{selected} 일정 추가</h4>
            <input
              className="title-input"
              placeholder="일정 제목"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="cal-form-row">
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="시간 (선택)" />
              <input placeholder="메모 (선택)" value={memo} onChange={(e) => setMemo(e.target.value)} />
            </div>
            <div className="btn-group">
              <button className="btn-dark" type="submit" disabled={!title.trim()}>추가하기</button>
            </div>
            {error && <small style={{ color: 'var(--danger)' }}>{error}</small>}
          </form>
        </section>
      </div>
    </div>
  );
}
