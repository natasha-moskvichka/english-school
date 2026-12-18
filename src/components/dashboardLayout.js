import { TABS_CONFIG } from "./tabsConfig.js";
import {toggleTheme} from "./theme.js";

export function renderDashboardLayout(userData) {
    setTimeout(() => initLayoutEvents(), 0);
    const roleTabs = TABS_CONFIG[userData.role] || [];

    const tabsHTML = roleTabs.map((tab, index) => `
        <a href="#" 
            class="nav-item ${index === 0 ? 'active' : ''}" 
            data-module="${tab.id}">
            ${tab.icon ? `
                <span class="nav-item__icon">
                    <svg width="20" height="20" aria-hidden="true">
                        <use href="./fonts/sprite.svg#${tab.icon}"></use>
                    </svg>
                </span>` : ''}
           <span class="nav-item__label">${tab.label}</span>
        </a>
    `).join('');

    const roleLabels = {
        student: `Студент • ${userData.level || 'A1'}`,
        teacher: 'Учитель',
        admin: 'Администратор'
    };

    return `
    <div class="app-container">
        <aside class="sidebar">
            <!-- Блок профиля сверху -->
            <div class="sidebar__header">
                <div class="user-card">
                    <div class="user-card__avatar">
                        ${userData.name.charAt(0).toUpperCase()}
                    </div>
                    <div class="user-card__info">
                        <h3 class="user-card__name" title="${userData.name}">${userData.name}</h3>
                        <span class="user-card__badge">${roleLabels[userData.role] || ''}</span>
                    </div>
                </div>
                ${userData.role === 'student' && userData.teacherName ? `
                    <div class="teacher-pill">
                        <span class="teacher-pill__label">Учитель:</span>
                        <span class="teacher-pill__name">${userData.teacherName}</span>
                    </div>
                ` : ''}
            </div>
            
            <!-- Навигация -->
            <nav class="sidebar__nav">
                <span class="sidebar__section-title">Меню</span>
                ${tabsHTML}
            </nav>
            
            <!-- Нижняя панель действий -->
            <div class="sidebar__footer">
                <button class="btn btn--transparent theme-toggle-btn" id="themeToggle" type="button" aria-label="Переключить тему">
                    <svg width="20" height="20" aria-hidden="true">
                        <use href="./fonts/sprite.svg#theme-dark"></use>
                    </svg>
                    <span class="theme-toggle-btn__text">Тёмная тема</span>
                </button>

                <div class="theme-switcher" role="group" aria-label="Выбор темы оформления">
                    <button 
                        type="button" 
                        class="theme-switcher__btn" 
                        data-theme-value="system" 
                        title="Солнечный жёлтый"
                        style="--swatch-bg: #fbfaf7; --swatch-accent: #f9dc4a;"
                    ></button>
                    <button 
                        type="button" 
                        class="theme-switcher__btn" 
                        data-theme-value="light-indigo" 
                        title="Классический светлый"
                        style="--swatch-bg: #f8fafc; --swatch-accent: #4f46e5;"
                    ></button>
                    <button 
                        type="button" 
                        class="theme-switcher__btn" 
                        data-theme-value="dark" 
                        title="Тёмный"
                        style="--swatch-bg: #181a19; --swatch-accent: #f9dc4a;"
                    ></button>
                    <button 
                        type="button" 
                        class="theme-switcher__btn" 
                        data-theme-value="midnight" 
                        title="Полночный синий"
                        style="--swatch-bg: #0f1117; --swatch-accent: #38bdf8;"
                    ></button>
                    <button 
                        type="button" 
                        class="theme-switcher__btn" 
                        data-theme-value="latte" 
                        title="Тёплый латте"
                        style="--swatch-bg: #faf6f1; --swatch-accent: #c85a32;"
                    ></button>
                    <button 
        type="button" 
        class="theme-switcher__btn" 
        data-theme-value="sage" 
        title="Шалфейный"
        style="--swatch-bg: #f4f7f5; --swatch-accent: #15803d;"
    ></button>
                </div>

                <button class="btn btn--logout logout-btn" type="button" aria-label="Выйти из аккаунта">
                    <svg width="20" height="20" aria-hidden="true">
                        <use href="./fonts/sprite.svg#logout"></use>
                    </svg>
                    <span class="theme-toggle-btn__text">Выйти из профиля</span>
                </button>
            </div>
        </aside>
        
        <main class="main-content"></main>
        <div id="modal-container"></div>
    </div>
    `;
}

async function initLayoutEvents () {
    const themeToggle = document.getElementById('themeToggle');

    themeToggle.addEventListener('click', () => toggleTheme());
}

