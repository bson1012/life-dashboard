// 홈 맨 위: 오늘 · 내일 · 이번 주의 할 일과 일정을 부드럽게 브리핑합니다. 카드를 누르면 달력 페이지로 갑니다.
import { weekdayOf } from '../utils/calendar';
import './TodaySummary.css';

export default function TodaySummary({ today, tomorrow, weekEnd, agenda, onOpen }) {
  // 오늘 칸: 오늘 일정과 지난 할 일(밀린 것). 지난 일정은 보여 주지 않습니다.
  const todayItems = agenda.filter((i) => i.date === today || (i.kind === 'todo' && i.date < today));
  const tomorrowItems = agenda.filter((i) => i.date === tomorrow);
  const weekItems = agenda.filter((i) => i.date > tomorrow && i.date <= weekEnd);

  const groups = [
    { key: 'today', label: '오늘', items: todayItems, empty: '오늘은 여유로운 하루예요' },
    { key: 'tomorrow', label: '내일', items: tomorrowItems, empty: '내일은 비어 있어요' },
    { key: 'week', label: '이번 주', items: weekItems, empty: '이번 주는 여유가 있어요', showDay: true },
  ];

  const total = todayItems.length + tomorrowItems.length + weekItems.length;
  const overdue = todayItems.filter((i) => i.kind === 'todo' && i.date < today).length;

  // 이번 주(오늘부터 일요일까지) 일정 한 줄 브리핑
  const weekEvents = agenda.filter((i) => i.kind === 'event' && i.date >= today && i.date <= weekEnd);
  const briefLine = weekEvents
    .slice(0, 3)
    .map((i) => `${i.date === today ? '오늘' : weekdayOf(i.date)} ${i.time ? `${i.time} ` : ''}${i.title}`)
    .join(' · ');
  const moreEvents = weekEvents.length > 3 ? ` 외 ${weekEvents.length - 3}개` : '';

  return (
    <section className="glass summary clickable" onClick={onOpen}>
      <div className="summary-head">
        <div>
          <p className="tile-label">오늘과 이번 주</p>
          <b className="summary-title">
            {total === 0 ? '오늘은 가볍게 쉬어가도 좋은 날이에요 ☁️' : `해야 할 일과 일정 ${total}개가 기다리고 있어요`}
          </b>
        </div>
        {overdue > 0 && <small className="summary-overdue">지난 할 일 {overdue}개도 있어요. 천천히 살펴봐요 🍃</small>}
      </div>

      {weekEvents.length > 0 && (
        <p className="summary-brief">
          📅 이번 주 일정 {weekEvents.length}개: {briefLine}{moreEvents}
        </p>
      )}

      <div className="summary-groups">
        {groups.map((g) => (
          <div key={g.key} className={`summary-group summary-${g.key}`}>
            <h4>{g.label} <span>{g.items.length}</span></h4>
            {g.items.length === 0 ? (
              <small className="muted">{g.empty}</small>
            ) : (
              <ul>
                {g.items.slice(0, 4).map((i) => (
                  <li key={i.key}>
                    <span>
                      {i.kind === 'event' && <em className="summary-kind">일정</em>}
                      {i.title}
                    </span>
                    {g.showDay ? (
                      <small>{weekdayOf(i.date)}{i.time ? ` ${i.time}` : ''}</small>
                    ) : (
                      i.time && <small>{i.time}</small>
                    )}
                  </li>
                ))}
                {g.items.length > 4 && <li className="summary-more">외 {g.items.length - 4}개</li>}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
