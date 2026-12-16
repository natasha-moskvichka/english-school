import { studentHW } from "./studentHW.js";
import { teacherStudents } from "./teacherStudents.js";
import { renderSchedule } from "./schedule.js";
import { TABS_CONFIG } from "./tabsConfig.js";
import { renderAllStudents } from "./renderAllStudents.js";
import { renderAllTeachers } from "./renderAllTeachers.js";
import { renderAdminFinance } from "./adminFinance.js";
import { renderStudentDashboard } from "./studentDashboard.js";
import { supabase } from "../supabase.js";

const SCREEN_MAP = {
    'student--hw': studentHW,
    'teacher-students': teacherStudents,
    'schedule': renderSchedule,
    'allTeachers': renderAllTeachers,
    'allStudents': renderAllStudents,
    'finance': renderAdminFinance,
    'schedule-student': renderStudentDashboard
};

let hwRealtimeChannel = null;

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

    async function updateHomeworkBadge(currentUser) {
        // Ищем таб в зависимости от роли
        const targetModule = currentUser.role === 'student' ? 'student--hw' : 'teacher-students';
        const hwTab = navContainer.querySelector(`[data-module="${targetModule}"]`);
        if (!hwTab) return;

        // Создаем элемент бейджа один раз, если его еще нет в DOM
        let badge = hwTab.querySelector('.nav-item__badge');
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'nav-item__badge';
            badge.hidden = true;
            hwTab.appendChild(badge);
        }

        try {
            let query = supabase.from('homeworks').select('id', { count: 'exact', head: true });

            if (currentUser.role === 'student') {
                query = query
                    .eq('studentId', currentUser.id)
                    .in('status', ['assigned', 'revision']);
            } else if (currentUser.role === 'teacher') {
                query = query
                    .eq('teacherId', currentUser.id)
                    .eq('status', 'submitted');
            } else {
                return; // Для админа счетчик не нужен
            }

            const { count, error } = await query;
            if (error) throw error;

            if (count > 0) {
                badge.textContent = count > 99 ? '99+' : count;
                badge.hidden = false;
            } else {
                badge.hidden = true;
            }
        } catch (err) {
            console.error('Ошибка проверки домашних заданий:', err);
        }
    }

    function subscribeHomeworkRealtime(currentUser) {
        if (currentUser.role === 'admin') return;

        // Сбрасываем старую подписку при перезаходе в аккаунт
        if (hwRealtimeChannel) {
            supabase.removeChannel(hwRealtimeChannel);
        }

        hwRealtimeChannel = supabase
            .channel(`hw-changes-${currentUser.id}`)
            .on(
                'postgres_changes',
                {
                    event: '*', // Слушаем добавление, обновление и удаление строк
                    schema: 'public',
                    table: 'homeworks'
                },
                () => {
                    updateHomeworkBadge(currentUser);
                }
            )
            .subscribe();
    }

    checkUnreadMessages(userData);
    updateHomeworkBadge(userData);
    subscribeHomeworkRealtime(userData);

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
