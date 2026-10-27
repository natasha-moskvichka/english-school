import { renderStudentHome } from "./renderStudentHome.js";
import { studentHW } from "./studentHW.js";
import { teacherStudents } from "./teacherStudents.js";
import { getRemainderLessons } from "./schedule.js";
import { renderChat } from "./renderChat.js";
import { TABS_CONFIG } from "./tabsConfig.js";

const SCREEN_MAP = {
    'student-home': renderStudentHome,
    'student--hw': studentHW,
    'teacher-students': teacherStudents,
    'schedule': getRemainderLessons,
    'chat': renderChat,
}

export function dashboardController (userData) {
    const mainContent = document.querySelector('.main-content');
    const navContainer = document.querySelector('.sidebar__nav');

    if (!navContainer || !mainContent) return;

    const roleTabs = TABS_CONFIG[userData.role] || [];
    const firstTabId = roleTabs[0]?.id;

    if (firstTabId && SCREEN_MAP[firstTabId]) {
        mainContent.innerHTML = SCREEN_MAP[firstTabId](userData);
    }

    navContainer.addEventListener('click', (event) => {
        const clickedTab = event.target.closest('.nav-item');
        if (!clickedTab) return;
        event.preventDefault();

        const moduleId = clickedTab.dataset.module;
        console.log(moduleId)
        const renderFn = SCREEN_MAP[moduleId];
        if (renderFn) {
            navContainer.querySelectorAll('.nav-item').forEach(tab => tab.classList.remove('active'));
            clickedTab.classList.add('active');

            mainContent.innerHTML = renderFn(userData);
        }
    })
}
