import { generateStudentDetails } from "./studentDetails.js";
import { generateHomeworkModal, initHomeworkModalEvents } from "./homeworkModal.js";
import { supabase } from "../supabase.js";
import { renderLoader } from "./util.js";

let currentStudents = [];
let currentHomeworks = [];
let currentUser = null;

export function teacherStudents(userData) {
    currentUser = userData;

    setTimeout(() => {
        const grid = document.querySelector('.students-grid');
        initStudentLogic();
        if (grid) bindGridEvents(grid);
    }, 0);

    return `
    <div class="container">
        <h4 class="dashboard__section-title">Мои студенты</h4>
        <div class="students-grid"></div>
    </div>
    `;
}

async function initStudentLogic() {
    const studentsGrid = document.querySelector('.students-grid');
    if (!studentsGrid) return;
    studentsGrid.innerHTML = renderLoader('Загружаем ваших учеников...');

    try {
        const [studentsRes, homeworksRes] = await Promise.all([
            supabase
                .from('users')
                .select('*')
                .eq('teacherId', currentUser.id)
                .eq('role', 'student'),
            supabase
                .from('homeworks')
                .select('*')
                .eq('teacherId', currentUser.id)
        ]);

        if (studentsRes.error) throw studentsRes.error;
        if (homeworksRes.error) throw homeworksRes.error;

        currentStudents = studentsRes.data || [];
        currentHomeworks = homeworksRes.data || [];

        studentsGrid.innerHTML = currentStudents.map(student => {
            const remainder = student.remainderLessons || 0;
            const passedLessons = student.countLessons || 0;

            const studentHomework = currentHomeworks.filter(homework => String(homework.studentId) === String(student.id));
            const submittedCount = studentHomework.filter(hm => hm.status === 'submitted').length;
            const hasAssigned = studentHomework.some(hm => hm.status === 'assigned' || hm.status === 'revision');

            let homeworkBtnText = 'Задать домашнее задание';
            let homeworkBtnClass = 'badge-status--hw-empty';

            if (submittedCount > 0) {
                homeworkBtnText = `Проверить домашнее задание: <span class="hw-badge">${submittedCount}</span>`;
                homeworkBtnClass = 'badge-status--hw-in-progress';
            } else if (hasAssigned) {
                homeworkBtnText = 'ДЗ в работе';
                homeworkBtnClass = 'badge-status--hw-in-progress';
            }

            return `
                <div class="student-card">
                    <div class="student-card__header">
                        <div class="student-card__user-info">
                            <span class="student-avatar">${student.name.substring(0, 2).toUpperCase()}</span>
                            <div class="student-card__meta">
                                <h3>${student.name}</h3>
                                <p class="student-card__level">Level: <br> ${student.level || 'A1'}</p>
                            </div>
                        </div>
                        <button type="button" class="btn details-btn" data-id="${student.id}" aria-label="Подробнее об ученике">
                            <svg width="22" height="20"><use href="./fonts/sprite.svg#eye"></use></svg>
                        </button>
                        <div class="student-controls">
                            <span class="badge-lessons student-card__status badge-success">Прошло уроков: ${passedLessons}</span>
                            <span class="badge-lessons">${student.defaultLessonTypeId || 'General'}</span>
                        </div>
                    </div>
                    <div class="student-card__body">
                        <span class="badge-status badge-status--lessons">Осталось уроков: ${student.remainderLessons || 0}</span>
                        <button type="button" class="btn badge-status ${homeworkBtnClass} js-hw-btn" data-student-id="${student.id}">${homeworkBtnText}</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Ошибка загрузки студентов учителя:', err);
    }
}

function bindCloseModal(modalContainer) {
    const modalOverlay = document.querySelector('.modal-overlay');

    modalOverlay?.addEventListener('click', (evt) => {
        if (evt.target === modalOverlay || evt.target.closest('.close-modal-btn')) {
            modalContainer.innerHTML = '';
        }
    });
}

function bindGridEvents(studentsGrid) {
    studentsGrid.addEventListener('click', (event) => {
        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) return;

        // Клик по глазику (детали ученика)
        const detailsBtn = event.target.closest('.details-btn');
        if (detailsBtn) {
            const studentId = detailsBtn.dataset.id;
            const currentStudentData = currentStudents.find(s => String(s.id) === String(studentId));
            if (currentStudentData) {
                modalContainer.innerHTML = generateStudentDetails(currentStudentData);
                bindCloseModal(modalContainer);
            }
            return;
        }

        const hwBtn = event.target.closest('.js-hw-btn');
        if (hwBtn) {
            const studentId = hwBtn.dataset.studentId;
            const studentHws = currentHomeworks.filter(hw => String(hw.studentId) === String(studentId));
            const currentStudent = currentStudents.find(s => String(s.id) === String(studentId));

            if (!currentStudent) return;
            modalContainer.innerHTML = generateHomeworkModal(currentStudent, studentHws, currentUser.id);
            bindCloseModal(modalContainer);
            initHomeworkModalEvents(modalContainer, () => initStudentLogic());
        }
    });
}
