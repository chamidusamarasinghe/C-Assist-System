export const applyTheme = (theme) => {
  const selected = theme === 'dark' ? 'dark' : 'light';
  localStorage.setItem('theme', selected);
  document.body.classList.remove('theme-dark', 'theme-light');
  document.body.classList.add(`theme-${selected}`);
};

export const getInitialTheme = () => {
  return localStorage.getItem('theme') || 'light';
};
