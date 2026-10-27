export function renderTeacherDashboard(teacherData) {
    console.log(teacherData)
//     return `
// <div class="app-container">
//     <main class="main-content">
//         <header class="main-header">
//           <h2>My students</h2>
//         </header>
//         <div class="students-grid">
//             ${teacherData.myStudents.map(student => {
//                 return `
//                     <div class="student-card">
//                         <div class="student-card__header">
//                             <div class="student-card__user-info">
//                                 <span class="student-avatar">${student.name.substring(0, 2).toUpperCase()}</span>
//                                 <div class="student-card__meta">
//                                     <h3>${student.name}</h3>
//                                     <p class="student-card__level">Level: </br> ${student.level}</p>
//                                 </div>
//                             </div>
//                             <button type="button" class="details-btn" data-id="${student.id}">
//                                <svg width="24" height="24" ><use href="./fonts/sprite.svg#eye"></use></svg>
//                             </button>
//                             <div class="student-controls">
//                                 <span class="badge-lessons student-card__status badge-success">Прошло уроков: ${student.countLessons}</span>
//                                 <span class="badge-lessons">${student.homeworkStatus}</span>
//                             </div>
//                         </div>
//                         <div class="student-card__body">
//                             <span class="badge-status badge-status--lessons">Осталось уроков: ${student.countLessons}</span>
//                             <span class="badge-status badge-status--hw-in-progress"> ${student.homeworkStatus}</span>
//                         </div>
//                         <div class="student-card__footer">
//                             <div class="student-card__progress">
//                                 <div class="progress-bar" style="width: 75%;"></div>
//                             </div>
//                         </div>
//                     </div>
//                 `}).join('')}
//             </div>
//     </main>
// </div>
// <div id="modal-container"></div>
//     `
}
