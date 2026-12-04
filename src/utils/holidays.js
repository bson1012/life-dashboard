// 대한민국 법정 공휴일 (달력의 쉬는 날 표시용).
// - 양력 고정 공휴일은 규칙으로 계산합니다. 토·일이면 다음 월요일을 대체공휴일로 봅니다.
// - 음력 공휴일(설날, 부처님오신날, 추석)과 그 대체공휴일은 연도별 표에 적습니다.
//   표에 없는 해의 음력 공휴일은 아직 나오지 않으니, 해가 바뀌면 여기에 추가해 주세요.
// [날짜, 이름, 대체공휴일 적용 여부] (신정과 현충일은 대체공휴일이 없습니다)
const FIXED = [
  ['01-01', '신정', false],
  ['03-01', '삼일절', true],
  ['05-05', '어린이날', true],
  ['06-06', '현충일', false],
  ['08-15', '광복절', true],
  ['10-03', '개천절', true],
  ['10-09', '한글날', true],
  ['12-25', '성탄절', true],
];

const LUNAR = {
  2026: {
    '02-16': '설날 연휴',
    '02-17': '설날',
    '02-18': '설날 연휴',
    '05-24': '부처님오신날',
    '05-25': '부처님오신날 대체공휴일',
    '09-24': '추석 연휴',
    '09-25': '추석',
    '09-26': '추석 연휴',
  },
};

const pad = (n) => String(n).padStart(2, '0');
const addDays = (y, m, d, n) => {
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
};

// 해당 연도의 공휴일: { 'YYYY-MM-DD': '이름' }
export function holidaysOf(year) {
  const out = {};
  for (const [md, name, substitute] of FIXED) {
    const [m, d] = md.split('-').map(Number);
    const dow = new Date(year, m - 1, d).getDay();
    out[`${year}-${md}`] = name;
    // 토요일이면 +2일, 일요일이면 +1일(월요일)을 대체공휴일로 둡니다.
    if (substitute && (dow === 6 || dow === 0)) {
      const sub = addDays(year, m, d, dow === 6 ? 2 : 1);
      if (!out[sub]) out[sub] = `${name} 대체공휴일`;
    }
  }
  for (const [md, name] of Object.entries(LUNAR[year] ?? {})) {
    out[`${year}-${md}`] = name;
  }
  return out;
}

// 여러 해를 한 번에 합친 표 (달력 격자가 연도를 넘을 때 씁니다)
export function holidaysAround(year) {
  return { ...holidaysOf(year - 1), ...holidaysOf(year), ...holidaysOf(year + 1) };
}
