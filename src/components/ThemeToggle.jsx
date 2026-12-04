import { useState } from 'react';
import { currentTheme, setTheme } from '../utils/theme';

// 다크 / 라이트 모드를 바꾸는 버튼. 고른 값은 브라우저에 기억됩니다.
export default function ThemeToggle() {
  const [theme, setCurrent] = useState(currentTheme);
  const dark = theme === 'dark';

  function toggle() {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    setCurrent(next);
  }

  return (
    <button type="button" className="btn-light theme-toggle" onClick={toggle} aria-pressed={dark}>
      {dark ? '☀️ 라이트 모드' : '🌙 다크 모드'}
    </button>
  );
}
