export function renderTeacherDashboard(teacherData) {
    return `
<div class="app-container">
    <aside class="sidebar">
        <div class="sidebar__logo">
            <h2>EngSchool</h2>
        </div>
        <!-- Модульное меню (для JS переключений) -->
        <nav class="sidebar__nav">
            <a href="#" class="nav-item active" data-module="students">Students</a>
            <a href="#" class="nav-item" data-module="dashboard">Dashboard</a>
            <a href="#" class="nav-item" data-module="schedule">Schedule</a>
        </nav>
        <div class="sidebar__profile">
            <span class="teacher-avatar">
                <svg width="24" height="24"><use href="./fonts/sprite.svg#user"></use></svg>
            </span>
            <div class="profile-info">
                <span class="profile-name">${teacherData.name}</span>
                <span class="profile-role">Teacher</span>
            </div>
            <button class="logout-btn" aria-label="Выйти">
                <svg width="24" height="24" ><use href="./fonts/sprite.svg#logout"></use></svg>
            </button>
        </div>
    </aside>
    <main class="main-content">
        <header class="main-header">
          <h2>My students</h2>
        </header>
        <div class="students-grid">
            ${teacherData.myStudents.map(student => {
                return `
                    <div class="student-card">
                        <div class="student-card__header">
                             <span class="student-avatar">MI</span>
                             <div>
                                <h3>${student.name}</h3>
                                <p style="margin: 0; font-size: 11px; color: var(--text-secondary)">Level: ${student.level}</p>
                             </div>
                             <div class="student-controls">
                                <span class="badge-lessons student-card__status badge-success">Уроков: ${student.countLessons}</span>
                                <span class="badge-lessons">${student.homeworkStatus}</span>
                                <button type="button" class="student-action-btn" data-id="${student.id}">Посмотреть</button>
                            </div>
                        </div>
                        <div class="student-card__progress">
                            <div class="progress-bar" style="width: 75%;"></div>
                        </div>
                    </div>
                `}).join('')}
            </div>
    </main>
</div>
<div id="modal-container"></div>
    `
}
