import {generateStudentDetails} from "./studentDetails.js";
import {generateHomeworkModal, initHomeworkModalEvents} from "./homeworkModal.js";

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
        <h4 class="dashboard__section-title">My students</h4>
        <div class="students-grid"></div>
    </div>
    `
}

async function initStudentLogic() {
    const studentsGrid = document.querySelector('.students-grid');

    if (!studentsGrid) return;

    /*const response = await fetch(`http://localhost:3000/users?teacherId=${currentUser.id}`)
    const myStudentsList = await response.json();*/

    const [responseStudent, responseHomework] = await Promise.all([fetch(`http://localhost:3000/users?teacherId=${currentUser.id}`), fetch(`http://localhost:3000/homeworks?teacherId=${currentUser.id}`)])
    currentStudents = await responseStudent.json();
    currentHomeworks = await responseHomework.json();
    console.log('Когда учитель нажимает на эту кнопку, этот файл «звонит» во второй файл (homeworkModal.js) и говорит: Открой окно для вот этого ученика, вот его старые домашки')

    studentsGrid.innerHTML = currentStudents.map(student => {
        const studentHomework = currentHomeworks.filter(homework => homework.studentId === student.id);
        const submittedCount =  studentHomework.filter(hm => hm.status === 'submitted').length;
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
                                    <p class="student-card__level">Level: </br> ${student.level}</p>
                                </div>
                            </div>
                            <button type="button" class="details-btn" data-id="${student.id}">
                               <svg width="20" height="20" ><use href="./fonts/sprite.svg#eye"></use></svg>
                            </button>
                            <div class="student-controls">
                                <span class="badge-lessons student-card__status badge-success">Прошло уроков: ${student.countLessons || 0}</span>
                                <span class="badge-lessons">${student.defaultLessonTypeId || 'General'}</span>
                            </div>
                        </div>
                        <div class="student-card__body">
                            <span class="badge-status badge-status--lessons">Осталось уроков: ${student.remainderLessons || 0}</span>
                            <button type="button" class="btn badge-status ${homeworkBtnClass} js-hw-btn" data-student-id="${student.id}"> ${homeworkBtnText}</button>
                        </div>
                        <div class="student-card__footer">
                            <div class="student-card__progress">
                                <div class="progress-bar" style="width: 75%;"></div>
                            </div>
                        </div>
                    </div>
                `
    }).join('')
}

function bindCloseModal(modalContainer) {
    const modalOverlay = document.querySelector('.modal-overlay');

    modalOverlay?.addEventListener('click', (evt) => {
        if (evt.target === modalOverlay || evt.target.closest('.close-modal-btn')) {
            modalContainer.innerHTML = '';
        }
    });
}

function bindGridEvents (studentsGrid) {
    studentsGrid.addEventListener('click', (event) => {
        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) return;

        // Клик по глазику (детали ученика)
        const detailsBtn = event.target.closest('.details-btn');
        if (detailsBtn) {
            const studentId = detailsBtn.dataset.id;
            const currentStudentData = currentStudents.find(s => s.id === studentId);
            if (currentStudentData) {
                modalContainer.innerHTML = generateStudentDetails(currentStudentData);
                bindCloseModal(modalContainer);
            }
            return;
        }

        const hwBtn = event.target.closest('.js-hw-btn');
            if (hwBtn) {
                const studentId = hwBtn.dataset.studentId;
                const studentHws = currentHomeworks.filter(hw => hw.studentId === studentId);
                const currentStudent = currentStudents.find(s => s.id === studentId);

                console.log('Открываем ДЗ для:', currentStudent.name, studentHws);
                modalContainer.innerHTML = generateHomeworkModal(currentStudent, studentHws, currentUser.id);
                bindCloseModal(modalContainer);
                initHomeworkModalEvents(modalContainer, () => initStudentLogic());
            }
    });
}
