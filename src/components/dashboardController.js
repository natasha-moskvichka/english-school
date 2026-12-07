import { studentHW } from "./studentHW.js";
import { teacherStudents } from "./teacherStudents.js";
import {renderSchedule} from "./schedule.js";
import { renderChat } from "./renderChat.js";
import { TABS_CONFIG } from "./tabsConfig.js";
import { startAdminSession } from "./startAdminSession.js";
import {generateTeacherDetails} from "./generateTeacherDetails.js";
import {renderAllStudents} from "./renderAllStudents.js";
import {renderAllTeachers} from "./renderAllTeachers.js";
import {renderAdminFinance} from "./adminFinance.js";
import {renderStudentDashboard} from "./studentDashboard.js";

const SCREEN_MAP = {
    /*'student-home': renderStudentHome,*/
    'student--hw': studentHW,
    'teacher-students': teacherStudents,
    'schedule': renderSchedule,
    'chat': renderChat,
    'admin': startAdminSession,
    'allTeachers': renderAllTeachers,
  /*  'allTeachers': generateTeacherDetails,*/
    'allStudents': renderAllStudents,
    'finance': renderAdminFinance,
    'schedule-student': renderStudentDashboard
}

export function dashboardController (userData) {
    const mainContent = document.querySelector('.main-content');
    const navContainer = document.querySelector('.sidebar__nav');
    const unReadMsg = navContainer.querySelector('[data-module="chat"]');

    async function checkUnreadMessages(userData) {
        const response = await fetch('http://localhost:3000/messages');
        const messageText = await response.json();
        const filteredMessage = messageText.filter(text => text.isRead === false && (text.studentId === userData.id || text.teacherId === userData.id));
        const otherMsg = filteredMessage.filter(msg => msg.senderId !== userData.id);

        if (otherMsg.length > 0) {
            unReadMsg.classList.add('has-unread');
        }
    }

    checkUnreadMessages(userData);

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
        const renderFn = SCREEN_MAP[moduleId]; // Достали функцию из карты
        if (renderFn) {
            navContainer.querySelectorAll('.nav-item').forEach(tab => tab.classList.remove('active'));
            clickedTab.classList.add('active');

            mainContent.innerHTML = renderFn(userData);
        }
    })
}
