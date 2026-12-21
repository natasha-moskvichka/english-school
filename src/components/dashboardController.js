import { TABS_CONFIG } from "./tabsConfig.js";
import { supabase } from "../supabase.js";
import { renderLoader } from "./util.js";

const SCREEN_LOADERS = {
    'student--hw': () => import('./studentHW.js').then(m => m.studentHW),
    'teacher-students': () => import('./teacherStudents.js').then(m => m.teacherStudents),
    'schedule': () => import('./schedule.js').then(m => m.renderSchedule),
    'allTeachers': () => import('./renderAllTeachers.js').then(m => m.renderAllTeachers),
    'allStudents': () => import('./renderAllStudents.js').then(m => m.renderAllStudents),
    'finance': () => import('./adminFinance.js').then(m => m.renderAdminFinance),
    'schedule-student': () => import('./studentDashboard.js').then(m => m.renderStudentDashboard)
};

let hwRealtimeChannel = null;

export function dashboardController(userData) {
    const mainContent = document.querySelector('.main-content');
    const navContainer = document.querySelector('.sidebar__nav');
    if (!navContainer || !mainContent) return;

    const unReadMsg = navContainer.querySelector('[data-module="chat"]');

    async function checkUnreadMessages(currentUser) {
        if (!unReadMsg || currentUser.role === 'admin') return;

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

    async function updateHomeworkBadge(currentUser) {
        if (currentUser.role === 'admin') return;

        const targetModule = currentUser.role === 'student' ? 'student--hw' : 'teacher-students';
        const hwTab = navContainer.querySelector(`[data-module="${targetModule}"]`);
        if (!hwTab) return;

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
                return;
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

        if (hwRealtimeChannel) {
            supabase.removeChannel(hwRealtimeChannel);
        }

        hwRealtimeChannel = supabase
            .channel(`hw-changes-${currentUser.id}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'homeworks'
                },
                () => {
                    updateHomeworkBadge(currentUser);
                }
            )
            .subscribe();
    }

    // Запускаем фоновые проверки только для студента и преподавателя
    if (userData.role !== 'admin') {
        checkUnreadMessages(userData);
        updateHomeworkBadge(userData);
        subscribeHomeworkRealtime(userData);
    }

    async function openScreen(moduleId) {
        const loader = SCREEN_LOADERS[moduleId];
        if (!loader) return;

        mainContent.innerHTML = renderLoader('Загрузка раздела...');
        try {
            const renderFn = await loader();
            mainContent.innerHTML = renderFn(userData);
        } catch (err) {
            console.error(`Ошибка загрузки модуля ${moduleId}:`, err);
        }
    }

    const roleTabs = TABS_CONFIG[userData.role] || [];
    const firstTabId = roleTabs[0]?.id;
    if (firstTabId) {
        openScreen(firstTabId);
    }

    navContainer.addEventListener('click', (event) => {
        const clickedTab = event.target.closest('.nav-item');
        if (!clickedTab) return;
        event.preventDefault();

        const moduleId = clickedTab.dataset.module;
        if (SCREEN_LOADERS[moduleId]) {
            navContainer.querySelectorAll('.nav-item').forEach(tab => tab.classList.remove('active'));
            clickedTab.classList.add('active');
            openScreen(moduleId);
        }
    });
}
