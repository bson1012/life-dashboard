// 다크 모드 설정: 사용자가 고른 값(light / dark)을 브라우저에 기억합니다.
// 고른 적이 없으면 시스템 설정을 따릅니다 (data-theme 없음).
const KEY = 'lifehub-theme';

export function storedTheme() {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null; // 저장소를 쓸 수 없으면 시스템 설정을 따릅니다
  }
}

export function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// 지금 화면에 실제로 적용된 테마
export function currentTheme() {
  return storedTheme() ?? systemTheme();
}

export function setTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // 저장이 안 되어도 이번 화면에서는 바뀝니다
  }
  document.documentElement.dataset.theme = theme;
}
