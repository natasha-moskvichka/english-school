import {getRemainderLessons} from "./schedule.js";

export function createBalanceTemplate(studentData) {
    // return `
    // <header class="dashboard__header student-panel">
    //     <div class="dashboard__user">
    //         <div class="dashboard__avatar">N</div>
    //         <div class="dashboard__welcome">
    //             <span>Welcome back,</span>
    //             <h3>${studentData.name}</h3>
    //                <button type="button" class="logout-btn">Выйти</button>
    //         </div>
    //     </div>
    //     <div class="dashboard__balance">
    //         <span class="dashboard__balance-text">Осталось занятий:</span>
    //         <span class="dashboard__balance-count">${getRemainderLessons(studentData)}</span>
    //     </div>
    // </header>
    // `
    return `
<div class="app-container">
    <!-- Боковая панель (Sidebar) -->
    <aside class="sidebar">
        <div class="dashboard__user">
            <!-- Первая буква имени для аватара -->
            <div class="dashboard__avatar" style="background-color: var(--color-green);">
                ${studentData.name.charAt(0).toUpperCase()}
            </div>
            <div class="dashboard__welcome">
                <span>Welcome back,</span>
                <h3>${studentData.name}</h3>
            </div>
            <p class="student-level">Level: ${studentData.level}</p>
        </div>
        
        <nav class="sidebar__nav">
            <a href="#" class="nav-item active" data-module="student-home">My Progress</a>
            <a href="#" class="nav-item" data-module="student-hw">Homework</a>
            <a href="#" class="nav-item" data-module="student-billing">Payments</a>
        </nav>
        
        <button class="logout-btn">Выйти</button>
    </aside>
    
    <!-- Главная рабочая область -->
    <main class="main-content">
        <header class="main-header">
            <h2>My Dashboard</h2>
            <div class="lessons-balance">
                Lessons left: <strong></strong>
            </div>
        </header>
        
        <!-- Сетка с основными модулями ученика -->
        <section class="student-dashboard-grid">
            
            <!-- Модуль 1: Следующий урок -->
            <div class="student-card next-lesson-card">
                <h3>Next Lesson</h3>
                <div class="card-content">
                    <div class="lesson-date">lesson</div>
                    <div class="lesson-teacher">Teacher: </div>
                </div>
            </div>

            <!-- Модуль 2: Домашнее задание -->
            <div class="student-card homework-card">
                <h3>Current Homework</h3>
                <div class="card-content">
                    <p class="hw-title">homework</p>
                    <div class="hw-meta">
                        <span class="hw-deadline">Deadline: </span>
                        <span class="badge-lessons ">
                            status
                        </span>
                    </div>
                    <button type="button" class="student-action-btn hw-action-btn">
                        Open Homework
                    </button>
                </div>
            </div>
        </section>
    </main>

    <div id="modal-container"></div>
</div> 
    `;
}


