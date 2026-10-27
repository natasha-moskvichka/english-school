    export function renderStudentDashboard(studentData) {
        return `

    <!-- 5. РАСПИСАНИЕ И ЗАПИСИ ПРОШЕДШИХ УРОКОВ -->
    <div class="dashboard__row">
        <!-- Расписание будущих уроков -->
        <section class="dashboard__card schedule">
            <h4 class="dashboard__section-title">Schedule</h4>
            <!-- Контейнер для будущих уроков -->
            <div class="schedule-section">
                <h5 class="schedule__title">Upcoming Lessons</h5>
                <div class="schedule__list" id="upcomingLessonsContainer">
                    <!-- Сюда JS будет вставлять карточки с кнопкой "Join" или "Soon" -->
                </div>
            </div>

            <!-- Контейнер для прошедших уроков -->
            <div class="schedule-section schedule-section--past">
                <h5 class="schedule__title">Past Lessons</h5>
                <div class="schedule__list" id="pastLessonsContainer">
                    <!-- Карточки с кнопками -->
                </div>
            </div>

        </section>

        <!-- Записи прошедших уроков -->
        <section class="dashboard__card recordings">
            <h4 class="dashboard__section-title">Lesson Video Recordings</h4>
            <div class="recordings__list">
                <!-- Запись 1 -->
                <div class="recordings__item">
                    <div class="recordings__icon">🎬</div>
                    <div class="recordings__info">
                        <p class="recordings__title">Lesson 12: Job Interview & Resume B1</p>
                        <span class="recordings__date">Oct 12, 2026 • 62 mins</span>
                    </div>
                    <a href="#" class="recordings__watch-link">Watch video</a>
                </div>

                <!-- Запись 2 -->
                <div class="recordings__item">
                    <div class="recordings__icon">🎬</div>
                    <div class="recordings__info">
                        <p class="recordings__title">Lesson 11: Transport problems & Slang</p>
                        <span class="recordings__date">Oct 08, 2026 • 58 mins</span>
                    </div>
                    <a href="#" class="recordings__watch-link">Watch video</a>
                </div>
            </div>
        </section>
    </div>
    `;
}
