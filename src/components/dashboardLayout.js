import { TABS_CONFIG } from "./tabsConfig.js";

export function renderDashboardLayout (userData) {
   const roleTabs = TABS_CONFIG[userData.role] || [];

   const tabsHTML = roleTabs.map((tab, index) => `
   <a href="#" 
   class="nav-item ${index === 0 ? 'active' : ''}"
   data-module="${tab.id}">${tab.label}</a>
   `).join('');

    return `
        <div class="app-container"  style="border: 2px dashed blue;">
        <aside class="sidebar">
            <div class="dashboard__user">
                <div class="dashboard__avatar" style="background-color: var(--color-green);">
                    ${userData.name.charAt(0).toUpperCase()}
                </div>
                <div class="dashboard__welcome">
                    <span>Welcome back,</span>
                    <h3>${userData.name}</h3>
                </div>
                <p class="student-level">${userData.role === 'student' ? `Level: ${userData.level}` : 'Role: teacher'}</p>
            </div>
            
            <nav class="sidebar__nav">${tabsHTML}</nav>
            
            <button class="logout-btn">Выйти</button>
        </aside>
        <main class="main-content"></main>
        <div id="modal-container"></div>
</div>
</div>

    `
}
