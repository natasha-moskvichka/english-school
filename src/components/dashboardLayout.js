import { TABS_CONFIG } from "./tabsConfig.js";

export function renderDashboardLayout (userData) {
   const roleTabs = TABS_CONFIG[userData.role] || [];

   const tabsHTML = roleTabs.map((tab, index) => `
   <a href="#" 
   class="nav-item ${index === 0 ? 'active' : ''}"
   data-module="${tab.id}">${tab.label}</a>
   `).join('');

   let subTitleText = '';
   let level = '';
   if (userData.role === 'student') {
       subTitleText = 'student';
       level = userData.level;
   } else if (userData.role === 'teacher') {
       subTitleText = 'teacher'
   } else if (userData.role === 'admin') {
       subTitleText = 'admin'
   }

    return `
        <div class="app-container" style="border: 2px solid darkmagenta">
        <aside class="sidebar">
            <div class="dashboard__user">
                <div class="dashboard__avatar" style="background-color: var(--color-green);">
                    ${userData.name.charAt(0).toUpperCase()}
                </div>
                <div class="dashboard__welcome">
                    <span>Welcome back,</span>
                    <h3>${userData.name}</h3>
                </div>
               <p class="student-level">Role: ${subTitleText}  ${level}</p>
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
