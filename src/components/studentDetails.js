export function generateStudentDetails(studentData) {
    console.log(studentData)
    return `
<div class="modal-overlay">
    <div class="modal-card">
        <div class="modal-card__header">
            <h3>Детальная информация</h3>
              <button class="btn close-modal-btn">&times;</button> 
        </div>
         <div class="modal-card__body">
        <p>Name: <strong>${studentData.name}</strong></p>
        <p class="badge-lessons">Level: <strong>${studentData.level}</strong></p>
    </div>
    </div>
</div>
    `
}
