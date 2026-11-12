import "./mock.js"
import {mockDatabase, mockLessons} from "./mock.js";
export function renderSchedule () {
    setTimeout(() => initScheduleLogic(mockDatabase, mockLessons), 0);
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
       <!-- <section class="dashboard__card recordings">
            <h4 class="dashboard__section-title">Lesson Video Recordings</h4>
            <div class="recordings__list">
                &lt;!&ndash; Запись 1 &ndash;&gt;
                <div class="recordings__item">
                    <div class="recordings__icon">🎬</div>
                    <div class="recordings__info">
                        <p class="recordings__title">Lesson 12: Job Interview & Resume B1</p>
                        <span class="recordings__date">Oct 12, 2026 • 62 mins</span>
                    </div>
                    <a href="#" class="recordings__watch-link">Watch video</a>
                </div>

                &lt;!&ndash; Запись 2 &ndash;&gt;
                <div class="recordings__item">
                    <div class="recordings__icon">🎬</div>
                    <div class="recordings__info">
                        <p class="recordings__title">Lesson 11: Transport problems & Slang</p>
                        <span class="recordings__date">Oct 08, 2026 • 58 mins</span>
                    </div>
                    <a href="#" class="recordings__watch-link">Watch video</a>
                </div>
            </div>
        </section>-->
    </div>
    `;
}

export function initScheduleLogic (userData, mockLessons) {

    let filterLesson = [];

    if (userData.id === 'student') {
        filterLesson = mockLessons.filter(lesson => lesson.studentId === userData.id || lesson.type === 'speaking-club');
    } else if (userData.id === 'teacher') {
        filterLesson = mockLessons.filter(lesson => lesson.teacherId === userData.id);
    }

    const pastLessonsContainer = document.getElementById('pastLessonsContainer');
    const upcomingLessonsContainer = document.getElementById('upcomingLessonsContainer');

    if (!pastLessonsContainer || !upcomingLessonsContainer) return;
    pastLessonsContainer.innerHTML = '';
    upcomingLessonsContainer.innerHTML = '';

    const currentTime = new Date().getTime();

    mockLessons.forEach(lesson => {
        const lessonDate = new Date(lesson.startDate);
        const startTime = lesson.startDate;
        const startTimeMs = new Date(startTime).getTime();
        const durationMs = lesson.durationMinutes * 60 * 1000;

        const endTimeMs = startTimeMs + durationMs;

        const card = document.createElement('div');
        card.classList.add('schedule__item');

        if (lesson.type === 'ielts') {
            card.classList.add('schedule__item--ielts');
        }
         else if (lesson.type === 'general') {
            card.classList.add('schedule__item--general');
        }  else if (lesson.type === 'speaking-club') {
            card.classList.add('schedule__item--speaking-club');
        }

        const cardDateInfo = document.createElement('div');
        cardDateInfo.classList.add('schedule__date');

        const cardInfo = document.createElement('div');
        cardInfo.classList.add('schedule__info');

        const cardDate = document.createElement('div');
        cardDate.classList.add('schedule__day');

        const cardMonth = document.createElement('div');
        cardMonth.classList.add('schedule__month');
        cardMonth.textContent = lessonDate.toLocaleString('en-US', {month: 'short'});

        const cardDay = document.createElement('div');
        cardDay.classList.add('schedule__day');
        cardDay.textContent = lessonDate.getDate();

        const text = document.createElement('p');
        text.classList.add('schedule__subject');
        text.textContent = lesson.subject;

        cardDateInfo.appendChild(cardDay);
        cardDateInfo.appendChild(cardMonth);
        card.appendChild(cardDateInfo);
        cardInfo.appendChild(text);
        card.appendChild(cardInfo);

        if (currentTime < endTimeMs) {
            card.classList.add('schedule__item--next');
            upcomingLessonsContainer.appendChild(card);

            if (currentTime >= startTimeMs) {
                const button = document.createElement('a');
                button.classList.add('schedule__action-btn', 'schedule__action-btn--yellow');
                button.textContent = 'Join';
                button.href = 'https://natasha-moskvichka.github.io/english-school/';
                button.target = '_blank';
                card.appendChild(button);
            }

            else {
                const button = document.createElement('button');
                button.classList.add('schedule__action-btn', 'schedule__action-btn--blue');
                button.textContent = 'Soon';
                button.disabled = true;
                card.appendChild(button);
            }
        }
        else if (currentTime >= endTimeMs) {
            const button = document.createElement('button');
            button.classList.add('schedule__action-btn');
            card.classList.add('schedule__item--past');
            button.classList.add('schedule__action-btn--disabled');
            button.textContent = 'Done';
            button.disabled = true;
            card.appendChild(button);
            pastLessonsContainer.appendChild(card);
        }
    })
    // return studentData.myStudents.map(lesson => {
    //     let pastLessonsCount = 0;
    //     const lessonDate = new Date(lesson.startDate);
    //     const startTime = lesson.startDate;
    //     const startTimeMs = new Date(startTime).getTime();
    //     const durationMs = lesson.durationMinutes * 60 * 1000;
    //     const endTimeMs = startTimeMs + durationMs;
    //
    //     if (currentTime >= endTimeMs) {
    //         pastLessonsCount += 1;
    //     }
       // const remainderLessons = lesson.countLessons - pastLessonsCount;

        // return {
        //     ...lesson,
        //     remainderLessons: remainderLessons
        // }
  //  })
}


