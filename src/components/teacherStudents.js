import {generateStudentDetails} from "./studentDetails.js";

export function teacherStudents(userData) {
    setTimeout(() => initStudentLogic(userData), 0);
    console.log(userData.id);

    return `
    <h4 class="dashboard__section-title">My students</h4>
    <div class="students-grid"></div>
    `
}

async function initStudentLogic(userData) {
    const studentsGrid = document.querySelector('.students-grid');

    const response = await fetch(`http://localhost:3000/users?teacherId=${userData.id}`)
    const myStudentsList = await response.json();
    studentsGrid.innerHTML = myStudentsList.map(student => {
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
                               <svg width="24" height="24" ><use href="./fonts/sprite.svg#eye"></use></svg>
                            </button>
                            <div class="student-controls">
                                <span class="badge-lessons student-card__status badge-success">Прошло уроков: ${student.countLessons || 0}</span>
                                <span class="badge-lessons">${student.homeworkStatus || 0}</span>
                            </div>
                        </div>
                        <div class="student-card__body">
                            <span class="badge-status badge-status--lessons">Осталось уроков: ${student.remainderLessons || 0}</span>
                            <span class="badge-status badge-status--hw-in-progress"> ${student.homeworkStatus || 0}</span>
                        </div>
                        <div class="student-card__footer">
                            <div class="student-card__progress">
                                <div class="progress-bar" style="width: 75%;"></div>
                            </div>
                        </div>
                    </div>
                `
    }).join('')


    studentsGrid?.addEventListener('click', (event) => {
        const clickedBtn = event.target.closest('.details-btn');
        if (!clickedBtn) return;

        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) {
            console.error("Ошибка: Элемент #modal-container не найден на странице.");
            return;
        }

        const studentId = clickedBtn.dataset.id;
        const currentStudentData = myStudentsList.find(student => student.id === studentId);

        if (currentStudentData) {
            modalContainer.innerHTML = generateStudentDetails(currentStudentData);

            const closeModalBtn = document.querySelector('.close-modal-btn');
            closeModalBtn?.addEventListener('click', () => {
                modalContainer.innerHTML = '';
            })
        }
    })
}
