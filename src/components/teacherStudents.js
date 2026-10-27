import { generateStudentDetails } from "./studentDetails.js";

export function teacherStudents (studentData) {
    setTimeout(() => initStudentLogic(studentData), 0);

    const studentList = studentData.myStudents || [];

    return `
    <div class="students-grid">
            ${studentData.myStudents.map(student => {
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
                                <span class="badge-lessons student-card__status badge-success">Прошло уроков: ${student.countLessons}</span>
                                <span class="badge-lessons">${student.homeworkStatus}</span>
                            </div>
                        </div>
                        <div class="student-card__body">
                            <span class="badge-status badge-status--lessons">Осталось уроков: ${student.remainderLessons}</span>
                            <span class="badge-status badge-status--hw-in-progress"> ${student.homeworkStatus}</span>
                        </div>
                        <div class="student-card__footer">
                            <div class="student-card__progress">
                                <div class="progress-bar" style="width: 75%;"></div>
                            </div>
                        </div>
                    </div>
                `}).join('')}
            </div>
    `
}

function initStudentLogic (studentData) {
    const studentsGrid = document.querySelector('.students-grid');
    const currentStudent = document.querySelector('.details-btn');

    const myStudents = studentData.myStudents || [];
    console.log(studentsGrid)

    studentsGrid?.addEventListener('click', (event) => {
        const clickedBtn = event.target.closest('.details-btn');
        if (!clickedBtn) return;

        const modalContainer = document.getElementById('modal-container');
        if (!modalContainer) {
            console.error("Ошибка: Элемент #modal-container не найден на странице.");
            return;
        }

        const studentId = clickedBtn.dataset.id;
        const currentStudentData = myStudents.find(student => student.id === studentId);

        if (currentStudentData) {
            modalContainer.innerHTML = generateStudentDetails(currentStudentData);

            const closeModalBtn = document.querySelector('.close-modal-btn');
            closeModalBtn?.addEventListener('click', () => {
                modalContainer.innerHTML = '';
            })
        }
    })
}
