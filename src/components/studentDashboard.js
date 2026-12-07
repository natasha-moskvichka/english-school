export function renderStudentDashboard(userData) {
    setTimeout(() => initScheduleStudentLogic(userData), 0);
    console.log(userData);
    return `
        <div class="container">
            <h4 class="dashboard__section-title">Мои занятия</h4>
            <section class="student-schedule"></section>
        </div>
        `
}

async function initScheduleStudentLogic(userData) {
    const studentSchedule = document.querySelector('.student-schedule');
    if (!studentSchedule) return;
    const studentBalance = document.getElementById('student-balance');

    try {
        const [lessonsRes, studentRes, teacherRes] = await Promise.all([
            fetch(`http://localhost:3000/lessons?studentId=${userData.id}&status=scheduled`),
            fetch(`http://localhost:3000/users/${userData.id}`),
            fetch(`http://localhost:3000/users?role=teacher`)
        ]);

        const less = await lessonsRes.json();
        const student = await studentRes.json();
        const teacher = await teacherRes.json();
        const timeLesson = less.filter(timeLess => {
            const ms = Date.parse(timeLess.startDate);
            const lessonEndTime = ms + (60 * 60 * 1000);
            const currentTime = new Date();
            return lessonEndTime > currentTime;
        })

        const sortedLesson = timeLesson.sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));

        function formatLessonDate(isoString) {
            const date = new Date(isoString);

            return {
                date: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' }),
                time: date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
            };
        }

        const nextLesson = sortedLesson[0];
        const otherLesson = sortedLesson.slice(1);
        const foundTeacher = teacher.find(t => t.id === nextLesson?.teacherId);
        const nameTeacher = foundTeacher ? foundTeacher.name : 'Преподаватель';
        const nextFormatted = nextLesson ? formatLessonDate(nextLesson.startDate) : null;

        const balanceHtml = `
            <div class="balance-banner" data-low-balance="${Number(student.remainderLessons) <= 1}">
                <div class="balance-banner__info">
                    <span class="balance-banner__label">Осталось занятий</span>
                    <strong class="balance-banner__count" id="student-balance">${student.remainderLessons}</strong>
                </div>
                <span class="balance-banner__hint">Пополнение через администратора</span>
            </div>`;
        const nextLessonHtml = nextLesson ? `
            <div class="next-lesson-card">
                <div class="next-lesson-card__badge">Ближайший урок</div>
                <h2 class="next-lesson-card__time">${nextFormatted.date}, ${nextFormatted.time}</h2>
                <p class="next-lesson-card__teacher">Преподаватель: ${nameTeacher}</p>
                ${nextLesson.meetingLink
                    ? `<a href="${nextLesson.meetingLink}" target="_blank" class="btn btn--primary">Подключиться к уроку</a>`
                    : `<button class="btn btn--primary btn--disabled" disabled>Ссылка появится перед уроком</button>`
                }
            </div>
        ` : `У вас пока нет запланированных занятий`;

        const otherLessonHtml = otherLesson.length > 0 ? `
         <h3 class="section-subtitle">Следующие занятия</h3>
          <div class="lessons-list" id="student-lessons-list">
              ${otherLesson.map(lesson => {
                  const formatted = formatLessonDate(lesson.startDate);
                  const itemTeacherName = teacher.find(teacher => teacher.id === lesson.teacher)?.name || 'Преподаватель';
                      return `
                          <article class="lesson-item">
                              <div class="lesson-item__date">
                                  <span class="lesson-item__day">${formatted.date}</span>
                                  <span class="lesson-item__hours">${formatted.time}</span>
                              </div>
                              <div class="lesson-item__details">
                                  <span>Преподаватель: 
                                        <span class="lesson-item__teacher">${nameTeacher}</span>
                                        </span>
                                  <span class="lesson-item__format">Индивидуальный • 60 мин</span>
                              </div>
                          </article>
                      `
                  }).join('')
              }
          </div> ` : '';

        studentSchedule.innerHTML = balanceHtml + nextLessonHtml + otherLessonHtml;

    } catch (err) {
        console.log(err)
    }
}
