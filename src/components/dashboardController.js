import { studentHW } from "./studentHW.js";
import { teacherStudents } from "./teacherStudents.js";
import { renderSchedule } from "./schedule.js";
import { renderChat } from "./renderChat.js";
import { TABS_CONFIG } from "./tabsConfig.js";
import { startAdminSession } from "./startAdminSession.js";
import { generateTeacherDetails } from "./generateTeacherDetails.js";
import { renderAllStudents } from "./renderAllStudents.js";
import { renderAllTeachers } from "./renderAllTeachers.js";
import { renderAdminFinance } from "./adminFinance.js";
import { renderStudentDashboard } from "./studentDashboard.js";
import { supabase } from "../supabase.js";

const SCREEN_MAP = {
    /*'student-home': renderStudentHome,*/
    'student--hw': studentHW,
    'teacher-students': teacherStudents,
    'schedule': renderSchedule,
    'chat': renderChat,
    'admin': startAdminSession,
    'allTeachers': renderAllTeachers,
    /* 'allTeachers': generateTeacherDetails,*/
    'allStudents': renderAllStudents,
    'finance': renderAdminFinance,
    'schedule-student': renderStudentDashboard
};

export function dashboardController(userData) {
    const mainContent = document.querySelector('.main-content');
    const navContainer = document.querySelector('.sidebar__nav');
    if (!navContainer || !mainContent) return;

    const unReadMsg = navContainer.querySelector('[data-module="chat"]');

    async function checkUnreadMessages(currentUser) {
        if (!unReadMsg) return;

        try {
            const { data: unreadMessages, error } = await supabase
                .from('messages')
                .select('id')
                .eq('isRead', false)
                .or(`studentId.eq.${currentUser.id},teacherId.eq.${currentUser.id}`)
                .neq('senderId', currentUser.id);

            if (error) throw error;

            if (unreadMessages && unreadMessages.length > 0) {
                unReadMsg.classList.add('has-unread');
            }
        } catch (err) {
            console.error('Ошибка проверки непрочитанных сообщений:', err);
        }
    }

    checkUnreadMessages(userData);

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
        const renderFn = SCREEN_MAP[moduleId];
        if (renderFn) {
            navContainer.querySelectorAll('.nav-item').forEach(tab => tab.classList.remove('active'));
            clickedTab.classList.add('active');

            mainContent.innerHTML = renderFn(userData);
        }
    });
}
