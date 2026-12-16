import { generateLessonModal, initModalEvents, openLessonDetails } from './lessonModal.js';
import { renderIcon, renderLoader } from './util.js';
import { supabase } from '../supabase.js';

// Вспомогательная функция: получаем понедельник текущей (или смещенной) недели
function getStartOfWeek(offsetWeeks = 0) {
    const now = new Date();
    const day = now.getDay(); // 0 (Вс) - 6 (Сб)
    const diff = now.getDate() - day + (day === 0 ? -6 : 1) + (offsetWeeks * 7);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
}

export function renderSchedule(userData) {
    setTimeout(() => initScheduleLogic(userData), 0);

    const adminControls = userData.role === 'admin' ? `
        <select id="teacherFilter" class="schedule__select" aria-label="Фильтр по учителям">
            <option value="all">Все учителя</option>
        </select>
        
        <select id="studentFilter" class="schedule__select" aria-label="Фильтр по студентам">
            <option value="all">Все студенты</option>
        </select>
    ` : '';

    const mobileAddBtn = userData.role === 'admin' ? `
        <button type="button" id="mobileAddLessonBtn" class="btn btn--primary btn--fab fab-btn--mobile-only" aria-label="Добавить урок">
            ${renderIcon('add', 20)}
        </button>
    ` : '';

    return `
    <div class="container">
        <div class="schedule__header">
            <h4 class="dashboard__section-title">Расписание на неделю</h4>
            
            <div class="schedule__controls">
                ${adminControls}
                <div class="schedule__nav">
                    <button type="button" id="prevWeekBtn" class="schedule__nav-btn" aria-label="Переключить на предыдущую неделю"> 
                        ${renderIcon('arrow-left', 24)}
                    </button>
                    <span id="weekRangeLabel" class="schedule__week-label">Загрузка...</span>
                    <button type="button" id="nextWeekBtn" class="schedule__nav-btn" aria-label="Переключить на следующую неделю">
                        ${renderIcon('arrow-right', 24)}
                    </button>
                </div>
            </div>
        </div>

        <!-- Сетка календаря -->
        <div class="calendar-wrapper">
            <div class="calendar-grid" id="calendarGrid"></div>
        </div>
        <div class="mobile-schedule" id="mobileSchedule"></div>
    </div>

    ${mobileAddBtn}
    ${generateLessonModal()}
    `;
}

async function initScheduleLogic(userData) {
    const mobileContainer = document.getElementById('mobileSchedule');
    if (mobileContainer) mobileContainer.innerHTML = renderLoader('Загружаем расписание...');

    const grid = document.getElementById('calendarGrid');
    const weekLabel = document.getElementById('weekRangeLabel');
    const teacherFilter = document.getElementById('teacherFilter');
    const studentFilter = document.getElementById('studentFilter');
    grid.innerHTML = renderLoader('Загружаем расписание...');

    if (!grid) return;

    const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
    let selectedDayIndex = todayIdx;

    let weekOffset = 0; // 0 = текущая неделя, -1 = прошлая, 1 = следующая
    let allLessons = [];

    // 1. Загружаем уроки (и пользователей параллельно, если зашел админ)
    try {

        if (userData.role === 'admin' && teacherFilter) {
            const [lessonsRes, usersRes] = await Promise.all([
                supabase.from('lessons').select('*'),
                supabase.from('users').select('*')
            ]);

            if (lessonsRes.error) throw lessonsRes.error;
            if (usersRes.error) throw usersRes.error;

            allLessons = lessonsRes.data || [];
            const users = usersRes.data || [];

            const teachers = users.filter(user => user.role === 'teacher');
            const students = users.filter(user => user.role === 'student');

            teachers.forEach(teacher => {
                const opt = document.createElement('option');
                opt.value = teacher.id;
                opt.textContent = teacher.name || `Учитель #${teacher.id}`;
                teacherFilter.appendChild(opt);
            });

            teacherFilter.addEventListener('change', renderGrid);

            initModalEvents(
                students,
                teachers,
                (newLesson) => { allLessons.push(newLesson); renderGrid(); },
                (deletedId) => {
                    allLessons = allLessons.filter(lesson => String(lesson.id) !== String(deletedId));
                    renderGrid();
                },
                () => renderGrid()
            );

            students.forEach(student => {
                const option = document.createElement('option');
                option.value = student.id;
                option.textContent = student.name || `Студент #${student.id}`;
                studentFilter.appendChild(option);
            });

            studentFilter.addEventListener('change', renderGrid);
        } else {
            const { data, error } = await supabase.from('lessons').select('*');
            if (error) throw error;
            allLessons = data || [];
        }
    } catch (err) {
        console.error('Ошибка загрузки расписания:', err);
        grid.innerHTML = `
        <div class="error-state">
            <p class="error-state__text">Не удалось загрузить уроки</p>
            <span class="error-state__hint">Проверьте интернет-соединение и обновите страницу</span>
        </div>
    `;
        return;
    }

    // 2. Кнопки переключения недель
    document.getElementById('prevWeekBtn')?.addEventListener('click', () => {
        weekOffset--;
        renderGrid();
    });
    document.getElementById('nextWeekBtn')?.addEventListener('click', () => {
        weekOffset++;
        renderGrid();
    });

    // 3. Главная функция отрисовки сетки
    function renderGrid() {
        grid.innerHTML = '';
        const startOfWeek = getStartOfWeek(weekOffset);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        // Обновляем заголовок с датами недели (например: "16 нояб. — 22 нояб.")
        const fmt = { day: 'numeric', month: 'short' };
        weekLabel.textContent = `${startOfWeek.toLocaleDateString('ru-RU', fmt)} — ${endOfWeek.toLocaleDateString('ru-RU', fmt)}`;

        // Фильтруем уроки по роли и выбранной неделе
        let visibleLessons = allLessons.filter(lesson => {
            const lessonDate = new Date(lesson.startDate);
            const inWeek = lessonDate >= startOfWeek && lessonDate <= endOfWeek;
            if (!inWeek) return false;

            if (userData.role === 'admin') {
                const selectedTeacher = teacherFilter ? teacherFilter.value : 'all';
                const selectedStudent = studentFilter ? studentFilter.value : 'all';

                const matchTeacher = selectedTeacher === 'all' || String(lesson.teacherId) === String(selectedTeacher);
                const matchStudent = selectedStudent === 'all' || String(lesson.studentId) === String(selectedStudent) || lesson.studentId === 'all';
                return matchTeacher && matchStudent;
            }
            if (userData.role === 'teacher') {
                return String(lesson.teacherId) === String(userData.id);
            }
            if (userData.role === 'student') {
                return String(lesson.studentId) === String(userData.id) || lesson.studentId === 'all';
            }
            return false;
        });

        // Шапка таблицы (Пустой угол + 7 дней недели)
        const daysNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        grid.innerHTML += `<div class="calendar-corner">Время</div>`;

        for (let i = 0; i < 7; i++) {
            const dayDate = new Date(startOfWeek);
            dayDate.setDate(startOfWeek.getDate() + i);
            const isToday = new Date().toDateString() === dayDate.toDateString();

            grid.innerHTML += `
                <div class="calendar-day-header ${isToday ? 'calendar-day-header--today' : ''}">
                    <span>${daysNames[i]}</span>
                    <strong>${dayDate.getDate()}</strong>
                </div>
            `;
        }

        function renderMobileView(startOfWeek, visibleLessons) {
            const mobileContainer = document.getElementById('mobileSchedule');
            if (!mobileContainer) return;

            const daysNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

            // 1. Полоска из 7 дней недели
            let stripHtml = '<div class="week-strip">';
            for (let i = 0; i < 7; i++) {
                const d = new Date(startOfWeek);
                d.setDate(startOfWeek.getDate() + i);

                const hasLessons = visibleLessons.some(l => {
                    const ld = new Date(l.startDate);
                    const lDay = ld.getDay() === 0 ? 6 : ld.getDay() - 1;
                    return lDay === i;
                });

                const isActive = i === selectedDayIndex;
                stripHtml += `
                    <button type="button" class="week-strip__day ${isActive ? 'is-active' : ''}" data-day="${i}">
                        <span class="week-strip__name">${daysNames[i]}</span>
                        <strong class="week-strip__num">${d.getDate()}</strong>
                        <span class="week-strip__dot ${hasLessons ? 'has-lessons' : ''}"></span>
                    </button>
                `;
            }
            stripHtml += '</div>';

            // 2. Уроки только для выбранного дня
            const dayLessons = visibleLessons
                .filter(l => {
                    const ld = new Date(l.startDate);
                    const lDay = ld.getDay() === 0 ? 6 : ld.getDay() - 1;
                    return lDay === selectedDayIndex;
                })
                .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

            let listHtml = '<div class="mobile-lessons">';
            if (dayLessons.length === 0) {
                listHtml += '<div class="mobile-lessons__empty">На этот день занятий нет</div>';
            } else {
                listHtml += dayLessons.map(lesson => {
                    const start = new Date(lesson.startDate);
                    const timeStr = start.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
                    return `
                        <div class="mobile-lesson-row">
                            <div class="mobile-lesson-row__time">${timeStr}</div>
                            <div class="lesson-card lesson-card--${lesson.type || 'general'} mobile-lesson-row__card" data-id="${lesson.id}">
                                <div class="lesson-card__title">${lesson.title}</div>
                                <div class="lesson-card__meta">${lesson.type || 'General'}</div>
                                ${lesson.meetingLink ? `<a href="${lesson.meetingLink}" target="_blank" class="lesson-card__link">Войти →</a>` : ''}
                            </div>
                        </div>
                    `;
                }).join('');
            }
            listHtml += '</div>';

            mobileContainer.innerHTML = stripHtml + listHtml;

            // Клики по дням недели
            mobileContainer.querySelectorAll('.week-strip__day').forEach(btn => {
                btn.addEventListener('click', () => {
                    selectedDayIndex = Number(btn.dataset.day);
                    renderMobileView(startOfWeek, visibleLessons);
                });
            });

            // Клик по карточке урока для открытия деталей (для админа)
            mobileContainer.querySelectorAll('.lesson-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (e.target.closest('.lesson-card__link')) return;
                    const clicked = allLessons.find(l => String(l.id) === String(card.dataset.id));
                    if (clicked && userData.role === 'admin') openLessonDetails(clicked);
                });
            });
        }

        // Строка часов (с 09:00 до 21:00)
        for (let hour = 9; hour <= 21; hour++) {
            const timeString = `${String(hour).padStart(2, '0')}:00`;
            grid.innerHTML += `<div class="calendar-time">${timeString}</div>`;

            for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
                const cellDate = new Date(startOfWeek);
                cellDate.setDate(startOfWeek.getDate() + dayIndex);
                cellDate.setHours(hour, 0, 0, 0);
                const isoSlot = cellDate.toISOString();

                const slotLessons = visibleLessons.filter(l => {
                    const d = new Date(l.startDate);
                    const lDay = d.getDay() === 0 ? 6 : d.getDay() - 1;
                    return lDay === dayIndex && d.getHours() === hour;
                });

                const cardsHtml = slotLessons.map(lesson => `
                    <div class="lesson-card lesson-card--${lesson.type || 'general'}" title="${lesson.title}" data-id="${lesson.id}">
                        <div class="lesson-card__title">${lesson.title}</div>
                        <div class="lesson-card__meta">${lesson.type || 'General'}</div>
                        ${lesson.meetingLink ? `<a href="${lesson.meetingLink}" target="_blank" class="lesson-card__link">Войти →</a>` : ''}
                    </div>
                `).join('');

                grid.innerHTML += `
                    <div class="calendar-cell" data-slot="${isoSlot}">
                        ${cardsHtml}
                    </div>
                `;
            }
        }

        renderMobileView(startOfWeek, visibleLessons);
    }

    // 4. Клик по пустой ячейке для админа (быстрое создание урока)
    const mobileAddBtn = document.getElementById('mobileAddLessonBtn');

    if (userData.role === 'admin') {
        const addLesson = document.getElementById('lesson');
        const lessonTitle = document.querySelector('.lesson-title');

        if (mobileAddBtn) {
            mobileAddBtn.addEventListener('click', () => {
                const startOfWeek = getStartOfWeek(weekOffset);
                const targetDate = new Date(startOfWeek);
                targetDate.setDate(startOfWeek.getDate() + selectedDayIndex);
                targetDate.setHours(10, 0, 0, 0);
                openCreateLessonModal(targetDate);

                const startLessonInput = document.querySelector('input[name="startDate"]');
                if (startLessonInput) {
                    startLessonInput.value = targetDate.toISOString();
                }

                if (lessonTitle) {
                    lessonTitle.textContent = targetDate.toLocaleString('ru-RU', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                }

                addLesson.showModal();
            });
        }

        grid.addEventListener('click', (e) => {
            if (e.target.closest('.lesson-card__link')) return;
            const lessonCard = e.target.closest('.lesson-card');
            if (lessonCard) {
                const lessonId = lessonCard.dataset.id;
                const clickedLesson = allLessons.find(lesson => String(lesson.id) === String(lessonId));
                if (clickedLesson) {
                    openLessonDetails(clickedLesson);
                }
                return;
            }

            const startLesson = document.querySelector('input[name="startDate"]');

            const cell = e.target.closest('.calendar-cell');
            if (!cell) return;
            startLesson.value = cell.dataset.slot;
            openCreateLessonModal(new Date(cell.dataset.slot));

            const slotDate = new Date(cell.dataset.slot);

            lessonTitle.textContent = slotDate.toLocaleString('ru-RU', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                hour: '2-digit',
                minute: '2-digit'
            });

            addLesson.showModal();
        });
    }

    // Первый запуск отрисовки
    renderGrid();
}

function openCreateLessonModal(targetDate) {
    const addLesson = document.getElementById('lesson');
    const lessonTitle = document.querySelector('.lesson-title');
    const dateInput = document.getElementById('lessonDateInput');
    const timeSelect = document.getElementById('lessonTimeSelect');

    // Форматируем дату в YYYY-MM-DD для input[type="date"]
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    if (dateInput) dateInput.value = `${year}-${month}-${day}`;

    // Форматируем час в HH:00 для select
    const hours = String(targetDate.getHours()).padStart(2, '0');
    if (timeSelect) timeSelect.value = `${hours}:00`;

    if (lessonTitle) {
        lessonTitle.textContent = 'Новый урок';
    }

    addLesson.showModal();
}
