    export function renderStudentDashboard(studentData) {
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
         <a href="#" class="nav-item active" data-module="student-hw">Homework</a>
            <a href="#" class="nav-item" data-module="student-home">My Progress</a>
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
                    <div class="lesson-teacher">Teacher: ${studentData.teacherName}</div>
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
                    <button type="button" class="student-action-btn hw-action-btn"">
                        Open Homework
                    </button>
                </div>
            </div>

            <!-- Модуль 3: Последние пройденные темы (список) -->
            <div class="student-card history-card">
                <h3>Recent Topics</h3>
                <ul class="student-list history-list">
                   
                </ul>
            </div>
            
             <section class="dashboard__card current-lesson">
            <span class="current-lesson__badge">Next Lesson</span>
            <h2 class="current-lesson__title">B1 Intermediate: Travel & Cultures</h2>
            <p class="current-lesson__time">Today, 19:00 (MSK)</p>
            <button class="current-lesson__btn" aria-label="Join virtual classroom">Join Classroom</button>
        </section>

        </section>
    </main>

    <div id="modal-container"></div>
</div> 


   <!-- 2. БЛОК ТЕКУЩЕГО УРОКА И ЧАТ С ПРЕПОДАВАТЕЛЕМ -->
    <div class="dashboard__row">
        <!-- Текущий урок -->
        <section class="dashboard__card current-lesson">
            <span class="current-lesson__badge">Next Lesson</span>
            <h2 class="current-lesson__title">B1 Intermediate: Travel & Cultures</h2>
            <p class="current-lesson__time">Today, 19:00 (MSK)</p>
            <button class="current-lesson__btn" aria-label="Join virtual classroom">Join Classroom</button>
        </section>

        <!-- Чат с преподавателем -->
        <section class="dashboard__card teacher-chat">
            <h4 class="dashboard__section-title">Chat with Teacher</h4>
            <div class="teacher-chat__window">
                <div class="teacher-chat__msg teacher-chat__msg--teacher">
                    <p class="teacher-chat__text">Hi Natalia! Don't forget to listen to the podcast in your homework
                        before our lesson tonight. See you!</p>
                    <span class="teacher-chat__time">11:30 AM</span>
                </div>
                <div class="teacher-chat__msg teacher-chat__msg--student">
                    <p class="teacher-chat__text">Hello! Sure, I'm doing it right now. I have a question about Past
                        Continuous, I'll ask you at 19:00.</p>
                    <span class="teacher-chat__time">12:05 PM</span>
                </div>
            </div>
            <div class="teacher-chat__input-zone">
                <input type="text" class="teacher-chat__input" placeholder="Type a message...">
                <button class="teacher-chat__send-btn">Send</button>
            </div>
        </section>
    </div>

    <!-- 3. ТРЕНАЖЕР И АРХИВ СЛОВАРЯ -->
    <section class="dashboard__card vocabulary-section">
        <h4 class="dashboard__section-title">Vocabulary Practice</h4>
        <div class="vocabulary-container">
            <!-- Интерактивная карточка (Тренажер) -->
            <div class="vocab-trainer">
                <p class="vocab-trainer__subtitle">
                    <span class="vocab-trainer__count"></span>
                </p>
                <div class="flip-card">
                    <div class="flip-card__inner">
                        <div class="flip-card__front">
                            <span></span>
                        </div>
                        <div class="flip-card__back">
                            <p></p>
                        </div>
                    </div>
                </div>
                <p class="dashboard__hint">💡 Click the card to flip and see translation</p>
                <div class="vocab-trainer__nav">
                    <button class="vocab-trainer__nav-btn disabled" id="vocabPrev">← Prev</button>
                    <button class="vocab-trainer__nav-btn disabled" id="vocabNext">Next →</button>
                </div>
            </div>

            <!-- Архив личного словаря ученика -->
            <div class="vocab-archive">
                <h5 class="vocab-archive__title">Your Dictionary (B1 Words)</h5>
                <div class="vocab-archive__list">
                    <div class="vocab-archive__item">
                        <strong class="vocab-archive__word">Anxiety</strong>
                        <span class="vocab-archive__translation">— тревога, беспокойство</span>
                    </div>
                    <div class="vocab-archive__item">
                        <strong class="vocab-archive__word">To delayed</strong>
                        <span class="vocab-archive__translation">— задерживать (рейс)</span>
                    </div>
                    <div class="vocab-archive__item">
                        <strong class="vocab-archive__word">In advance</strong>
                        <span class="vocab-archive__translation">— заранее, заблаговременно</span>
                    </div>
                    <div class="vocab-archive__item">
                        <strong class="vocab-archive__word">Reasonable</strong>
                        <span class="vocab-archive__translation">— разумный, приемлемый</span>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- 4. БЛОК ИНТЕРАКТИВНЫХ ДОМАШНИХ ЗАДАНИЙ -->
    <section class="dashboard__card homework">
        <h4 class="dashboard__section-title">Current Homework Assignment</h4>

        <div class="homework__container">
            <!-- Задание 1: Аудирование + Тест -->
            <div class="homework__task-block">
                <div class="homework__task-meta">
                    <span class="homework__task-tag">Listening & Grammar</span>
                    <span class="homework__task-status homework__task-status--new">New</span>
                </div>
                <h5 class="homework__task-title">Audio: "My Ideal Vacation"</h5>
                <p class="homework__task-desc">Listen to the speaker talking about their recent road trip and choose the
                    correct answer below.</p>

                <audio class="homework__audio" controls src="public/audio/b1-travel-story.mp3"></audio>

                <div class="homework__quiz">
                    <p class="homework__question">1. What was the highlight of the speaker's road trip?</p>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="towns"> Exploring historical towns and tasting local food.
                    </label>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="camping"> Camping near a beautiful lake without Wi-Fi.
                    </label>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="spain"> Visiting Spain to practice the language.
                    </label>
                </div>

            </div>

            <!-- Задание 2: Письменная работа (Вместо PDF) -->
            <div class="homework__task-block">
                <div class="homework__task-meta">
                    <span class="homework__task-tag">Writing Practice</span>
                </div>
                <h5 class="homework__task-title">Your Story: "An Unexpected Travel Experience"</h5>
                <p class="homework__task-desc">Write a short paragraph (80–120 words) about a time you had a problem
                    while travelling. Use past tenses (Past Simple / Past Continuous).</p>

                <textarea class="homework__textarea" placeholder="Last year, while I was travelling to..."></textarea>
            </div>

            <button class="homework__submit-btn" id="submitHomeworkBtn">Submit Homework to Teacher</button>
        </div>
    </section>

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
