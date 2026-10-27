import {getRemainderLessons} from "./schedule.js";

export function createBalanceTemplate(studentData) {
    return `
<div class="app-container">
    <!-- Боковая панель (Sidebar) -->
    
    <!-- Главная рабочая область -->
    <!--<main class="main-content">
        <header class="main-header">
            <h2>My Dashboard</h2>
            <div class="lessons-balance">
                Lessons left: <strong></strong>
            </div>
        </header>
        
        &lt;!&ndash; Сетка с основными модулями ученика &ndash;&gt;
        <section class="student-dashboard-grid">
            
            &lt;!&ndash; Модуль 1: Следующий урок &ndash;&gt;
            <div class="student-card next-lesson-card">
                <h3>Next Lesson</h3>
                <div class="card-content">
                    <div class="lesson-date">lesson</div>
                    <div class="lesson-teacher">Teacher: </div>
                </div>
            </div>

            &lt;!&ndash; Модуль 2: Домашнее задание &ndash;&gt;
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
    </main>-->

    <div id="modal-container"></div>
</div> 
    `;
}


