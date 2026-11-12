export function startAdminSession (userData, mock) {
    console.log(userData, mock)
    const teacherList = mock.filter(teacher => teacher.role === 'teacher');
    console.log(teacherList)

//     return `
//     <div class="teacher-grid" style="border: 2px solid darkslateblue">
//     ${teacherList.map(teacher => {
//         return `
//         <div class="teacher-card" style="border: 1px solid greenyellow">
//         <div class="teacher-card__header">
//                             <div class="teacher-card__user-info">
//                                 <span class="teacher-avatar">${teacher.name.substring(0, 2).toUpperCase()}</span>
//                                 <div class="teacher-card__meta">
//                                     <h3>${teacher.name}</h3>
//                                 </div>
//                             </div>
//                             <button type="button" class="details-btn" data-id="${teacher.id}">
//                                <svg width="24" height="24" ><use href="./fonts/sprite.svg#eye"></use></svg>
//                             </button>
//                             <div class="teacher-controls">
//                                 <span class="badge-lessons teacher-card__status badge-success">Прошло уроков: ${teacher.countLessons}</span>
//                             </div>
//                         </div>
//                         <div class="teacher-card__body">
//                             <span class="badge-status badge-status--lessons">Осталось уроков:</span>
//                             <span class="badge-status badge-status--hw-in-progress"> ${teacher.homeworkStatus}</span>
//                         </div>
// </div>
//         `
//     }).join('')}
// </div>
//     `
}
