import { generateLessonModal, initModalEvents, openLessonDetails } from './lessonModal.js';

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
        <select id="teacherFilter" class="schedule__select">
            <option value="all">Все преподаватели</option>
        </select>
        
         <select id="studentFilter" class="schedule__select">
            <option value="all">Все студенты</option>
        </select>
    ` : '';

    return `
    <div class="container">
            <div class="schedule__header">
                <h4 class="dashboard__section-title">Расписание на неделю</h4>
                
                <div class="schedule__controls">
                    ${adminControls}
                    <div class="schedule__nav">
                        <button type="button" id="prevWeekBtn" class="schedule__nav-btn">
                         <svg width="24" height="24"><use href="./fonts/sprite.svg#arrow-left"></use></svg>
</button>
                        <span id="weekRangeLabel" class="schedule__week-label">Загрузка...</span>
                        <button type="button" id="nextWeekBtn" class="schedule__nav-btn"> <svg width="24" height="24"><use href="./fonts/sprite.svg#arrow-right"></use></svg></button>
                    </div>
                </div>
            </div>

            <!-- Сетка календаря -->
            <div class="calendar-wrapper">
                <div class="calendar-grid" id="calendarGrid"></div>
            </div>
    </div>
    ${generateLessonModal()}
    `;
}

async function initScheduleLogic(userData) {
    const grid = document.getElementById('calendarGrid');
    const weekLabel = document.getElementById('weekRangeLabel');
    const teacherFilter = document.getElementById('teacherFilter');
    const studentFilter = document.getElementById('studentFilter');
    if (!grid) return;

    let weekOffset = 0; // 0 = текущая неделя, -1 = прошлая, 1 = следующая
    let allLessons = [];

    // 1. Загружаем уроки (и учителей, если зашел админ)
    try {
        const res = await fetch('http://localhost:3000/lessons');
        allLessons = await res.json();

        if (userData.role === 'admin' && teacherFilter) {
            // Собираем уникальных учителей из уроков или подгружаем с /users?role=teacher
            const usersRes = await fetch('http://localhost:3000/users');
            const users = await usersRes.json();
            const teachers = users.filter(user => user.role === 'teacher');

            teachers.forEach(teacher => {
                const opt = document.createElement('option');
                opt.value = teacher.id;
                opt.textContent = teacher.name || `Учитель #${teacher.id}`;
                teacherFilter.appendChild(opt);
            });

            teacherFilter.addEventListener('change', renderGrid);

            const students = users.filter(user => user.role === 'student');
            initModalEvents(
                students,
                teachers,
                (newLesson) => { allLessons.push(newLesson);renderGrid() },
                (deletedId) => { allLessons = allLessons.filter(lesson => String(lesson.id) !== String(deletedId));
                        renderGrid();
                    },
                () => renderGrid()
                );

            students.forEach(student => {
                const option = document.createElement('option');
                option.value = student.id;
                option.textContent = student.name || `Студент #${student.id}`;
                studentFilter.appendChild(option);
            })

            studentFilter.addEventListener('change', renderGrid);
        }
    } catch (err) {
        console.error('Ошибка загрузки расписания:', err);
        grid.innerHTML = '<p>Не удалось загрузить уроки</p>';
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
                return selectedTeacher === 'all' || String(lesson.teacherId) === String(selectedTeacher);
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

        // Строка часов (с 09:00 до 21:00)
        for (let hour = 9; hour <= 21; hour++) {
            // Колонка времени
            const timeString = `${String(hour).padStart(2, '0')}:00`;
            grid.innerHTML += `<div class="calendar-time">${timeString}</div>`;

            // 7 ячеек на каждый день недели
            for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
                const cellDate = new Date(startOfWeek);
                cellDate.setDate(startOfWeek.getDate() + dayIndex);
                cellDate.setHours(hour, 0, 0, 0);
                const isoSlot = cellDate.toISOString();

                // Уроки в этот день и час
                const slotLessons = visibleLessons.filter(l => {
                    const d = new Date(l.startDate);
                    //  день недели в формат 0 (Пн) - 6 (Вс)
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
    }

    // 4. Клик по пустой ячейке для админа (быстрое создание урока)
    if (userData.role === 'admin') {
        const addLesson = document.getElementById('lesson');
        const lessonTitle = document.querySelector('.lesson-title');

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

            const slotDate = new Date(cell.dataset.slot);
            //alert(`Создать урок на ${slotDate.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}`);

            lessonTitle.textContent = slotDate;
            addLesson.showModal();
        });
    }

    // Первый запуск отрисовки
    renderGrid();
}
