function toggleTheme() {
    if (document.documentElement.getAttribute('data-theme') === 'system') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'system');
    }
}

export {toggleTheme};

const THEMES = ['system', 'light-indigo', 'dark', 'midnight-slate', 'midnight', 'latte', 'sage'];

const savedTheme = localStorage.getItem('app-theme') || 'system';
document.documentElement.setAttribute('data-theme', savedTheme);

export function setTheme(themeName) {
    if (!THEMES.includes(themeName)) return;

    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('app-theme', themeName);
    syncThemeButtons(themeName);
}

// Подсвечиваем активный кружочек
export function syncThemeButtons(activeTheme = localStorage.getItem('app-theme') || 'system') {
    document.querySelectorAll('.theme-switcher__btn').forEach((btn) => {
        const isCurrent = btn.dataset.themeValue === activeTheme;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent);
    });
}

// 2. Слушаем клики по кружочкам в любом месте страницы
document.addEventListener('click', (evt) => {
    const swatchBtn = evt.target.closest('.theme-switcher__btn');
    if (!swatchBtn) return;

    setTheme(swatchBtn.dataset.themeValue);
});
