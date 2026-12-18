import { supabase } from '../supabase.js';

export function renderStudentDashboard(userData) {
    setTimeout(() => initScheduleStudentLogic(userData), 0);
    return `
        <div class="container">
            <h4 class="dashboard__section-title">Мои занятия</h4>
            <section class="student-schedule"></section>
        </div>
    `;
}

async function initScheduleStudentLogic(userData) {
    const studentSchedule = document.querySelector('.student-schedule');
    if (!studentSchedule) return;

    try {
        const [lessonsRes, studentRes, teacherRes] = await Promise.all([
            supabase
                .from('lessons')
                .select('*')
                .or(`studentId.eq.${userData.id},studentId.eq.all`)
                .eq('status', 'scheduled'),
            supabase
                .from('users')
                .select('*')
                .eq('id', userData.id)
                .single(),
            supabase
                .from('users')
                .select('*')
                .eq('role', 'teacher')
        ]);

        if (lessonsRes.error) throw lessonsRes.error;
        if (studentRes.error) throw studentRes.error;
        if (teacherRes.error) throw teacherRes.error;

        const less = lessonsRes.data || [];
        const student = studentRes.data;
        const teacher = teacherRes.data || [];

        const timeLesson = less.filter(timeLess => {
            const ms = Date.parse(timeLess.startDate);
            const lessonEndTime = ms + (60 * 60 * 1000);
            const currentTime = new Date();
            return lessonEndTime > currentTime;
        });

        const sortedLesson = timeLesson.sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

        function formatLessonDate(isoString) {
            const date = new Date(isoString);

            return {
                date: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' }),
                time: date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
            };
        }

        const nextLesson = sortedLesson[0];
        const otherLesson = sortedLesson.slice(1);
        const foundTeacher = teacher.find(t => String(t.id) === String(nextLesson?.teacherId));
        const nameTeacher = foundTeacher ? foundTeacher.name : 'Учитель';
        const nextFormatted = nextLesson ? formatLessonDate(nextLesson.startDate) : null;

        const balance = Number(student.remainderLessons) || 0;
        const isDebt = balance < 0;

        const balanceHtml = `
    <div class="balance-banner" data-low-balance="${balance <= 1}" data-debt="${isDebt}">
        <div class="balance-banner__info">
            <span class="balance-banner__label">${isDebt ? 'Задолженность (уроков)' : 'Осталось занятий'}</span>
            <strong class="balance-banner__count" id="student-balance">${isDebt ? Math.abs(balance) : balance}</strong>
        </div>
        <span class="balance-banner__hint">
            ${isDebt ? 'Занятия проведены в долг • Пополните баланс через администратора' : 'Пополнение через администратора'}
        </span>
    </div>`;


        const nextLessonHtml = nextLesson ? `
            <div class="next-lesson-card">
                <div class="next-lesson-card__badge">Ближайший урок</div>
                <h2 class="next-lesson-card__time">${nextFormatted.date}, ${nextFormatted.time}</h2>
                <div class="lesson-teacher">
                <p class="lesson-teacher__label">Учитель:</p><p class="lesson-teacher__name">${nameTeacher}</p></div>
                ${nextLesson.meetingLink
            ? `<a href="${nextLesson.meetingLink}" target="_blank" class="btn btn--primary">Подключиться к уроку</a>`
            : `<button class="btn btn--primary btn--disabled" disabled>Ссылка появится перед уроком</button>`
        }
            </div>
        ` : `<div class="empty-schedule">У вас пока нет запланированных занятий</div>`;

        const otherLessonHtml = otherLesson.length > 0 ? `
            <h3 class="section-subtitle">Следующие занятия</h3>
            <div class="lessons-list" id="student-lessons-list">
                ${otherLesson.map(lesson => {
            const formatted = formatLessonDate(lesson.startDate);
            const itemTeacher = teacher.find(t => String(t.id) === String(lesson.teacherId));
            const itemTeacherName = itemTeacher ? itemTeacher.name : 'Учитель';
            return `
                        <article class="lesson-item">
                            <div class="lesson-item__date">
                                <span class="lesson-item__day">${formatted.date}</span>
                                <span class="lesson-item__hours">${formatted.time}</span>
                            </div>
                            <div class="lesson-item__details">
                                <span>Учитель: 
                                    <span class="lesson-item__teacher">${itemTeacherName}</span>
                                </span>
                                <span class="lesson-item__format">${lesson.studentId === 'all' ? 'Speaking Club • 60 мин' : 'Индивидуальный • 60 мин'}</span>
                            </div>
                        </article>
                    `;
        }).join('')}
            </div>` : '';

        studentSchedule.innerHTML = balanceHtml + nextLessonHtml + otherLessonHtml;

    } catch (err) {
        console.error('Ошибка загрузки кабинета студента:', err);
    }
}
