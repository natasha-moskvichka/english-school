export function generateStudentDetails (studentData) {
    return `
<div class="modal-overlay">
    <div class="student-details-card">
     <h3>Детальная информация</h3>
      <button class="close-modal-btn">&times;</button> 
    <span>Name: ${studentData.name}</span>
    <span class="badge-lessons">Status: ${studentData.homework}</span>
</div>
</div>
    `
}
