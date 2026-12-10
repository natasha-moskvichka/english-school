export function generateLessonModal () {
    return `
    <dialog id="lesson">
        <form id="form-add-lesson">
        <p class="lesson-title"></p>
        <p class="lesson-subtitle">Новый урок</p>
        <select name="studentId" class="student__select" id="modalStudentSelect">
            <option value="">Выберите ученика...</option>
            <option value="all">Все ученики </option>
        </select>
        <select name="type" class="type__select" id="modalTypeSelect">
            <option value="general">General</option>
            <option value="ielts">IELTS</option>
            <option value="speakingClub">Speaking Club</option>
        </select>
        <input type="text" name="meetingLink" placeholder="Ссылка на Zoom / Телемост">
        <input type="hidden" name="startDate">
        <input type="hidden" name="teacherId" id="teacherIdValue">
        <p class="assigned-teacher__info" id="assignedTeacherInfo"></p>
        <button type="submit" class="btn btn--primary add-lesson">Сохранить урок</button>
        <button type="button" id="closeStudentModalBtn" class="btn btn--logout">Отменить</button>
    </form>
    </dialog>
    
    <dialog id="lessonDetailsModal" class="lesson-details-modal">
      <div class="lesson-details">
        <div class="lesson-details__header">
          <h4 class="lesson-details__title" id="detailLessonTitle"></h4>
          <button type="button" class="btn btn--transparent close-modal-btn" id="closeDetailsModalBtn" aria-label="Закрыть">✕</button>
        </div>
    
        <div class="lesson-details__body">
          <p class="lesson-details__meta" id="detailLessonMeta"></p>
        </div>
    
        <div class="lesson-details__footer">
          <button type="button" class="btn btn--transparent" id="deleteLessonBtn">Удалить урок</button>
          <button type="button" class="btn btn--success" id="completeLessonBtn">Отметить проведённым</button>
        </div>
      </div>
</dialog>

    `
}

let currentSelectedLesson = null;

export function initModalEvents (students, teachers, onLessonSaved, onLessonDeleted, onLessonCompleted) {
    const formAddLesson = document.getElementById('form-add-lesson');
    const modalStudentSelect = document.getElementById('modalStudentSelect');
    const assignedTeacherInfo = document.getElementById('assignedTeacherInfo');
    const teacherIdValue = document.getElementById('teacherIdValue');
    const lessonModal = document.getElementById('lesson');
    const detailsModal = document.getElementById('lessonDetailsModal');
    const closeDetailsModalBtn = document.getElementById('closeDetailsModalBtn');
    const deleteLessonBtn = document.getElementById('deleteLessonBtn');
    const btnCloseNewStudent = document.getElementById('closeStudentModalBtn');

    btnCloseNewStudent.addEventListener('click', () => {
        lessonModal.close();
        formAddLesson.reset();
        })

    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = student.name;
        modalStudentSelect.appendChild(option);
    })

    modalStudentSelect.addEventListener('change', (evt) => {
        const currentStudentTarget = evt.target.value;
        const foundStudent = students.find(student => student.id === currentStudentTarget);
        if (!foundStudent) return;

        const assignedTeacherId = foundStudent.teacherId;

        const foundTeacher = teachers.find(teacher => teacher.id  === assignedTeacherId);
        assignedTeacherInfo.textContent = `Учитель:  ${foundTeacher ? foundTeacher.name : 'не назначен'}`;

        teacherIdValue.value = assignedTeacherId;
    })

    formAddLesson.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddLesson);
        const lessonData = Object.fromEntries(formData.entries());

        if (!lessonData.studentId) return;

        if (lessonData.studentId === 'all' ) {
            lessonData.title = 'Speaking Club'
        } else {
            const currentStudent = students.find(student => student.id === lessonData.studentId);
            const currentTitleStudent = currentStudent.name;
            lessonData.title = currentTitleStudent
        }

        lessonData.id = `les_${Date.now()}`;
        lessonData.status = 'scheduled';
        lessonData.priceStudent = '1500';
        lessonData.teacherRate = '900';


        if (!lessonData) return;

        try {
            const response = await fetch('http://localhost:3000/lessons', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(lessonData)
            })
            const createdLesson = await response.json();
            if (onLessonSaved) {
                onLessonSaved(createdLesson);
                lessonModal.close();
                formAddLesson.reset();
            }

        } catch (err) {
            console.log(err)
        }
    })

    closeDetailsModalBtn.addEventListener('click', () => detailsModal.close());

    deleteLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson) return;

        const response = await fetch (`http://localhost:3000/lessons/${currentSelectedLesson.id}`, {
            method: 'DELETE',
        })

        if (response.ok) {
            if (onLessonDeleted) {
                onLessonDeleted(currentSelectedLesson.id);
                detailsModal.close();
            }
        }
    });

    const completeLessonBtn = document.getElementById('completeLessonBtn');
    completeLessonBtn.style.display = lesson.status === 'completed' ? 'none' : 'inline-flex';

    completeLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson) return;

        const response = await fetch (`http://localhost:3000/lessons/${currentSelectedLesson.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'completed' })
        })

        if (response.ok ) {
            if (currentSelectedLesson.studentId !== 'all') {
                const student = students.find(stdn => String(stdn.id) ===String(currentSelectedLesson.studentId));
                if (student) {
                    const newRemainder = Math.max(0, (Number(student.remainderLessons) || 0) - 1);
                    const newCount = (Number(student.countLessons) || 0) +1;

                    const response = await fetch(`http://localhost:3000/users/${student.id}`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ remainderLessons: newRemainder, countLessons: newCount })
                    });

                    student.remainderLessons = newRemainder;
                    student.countLessons = newCount;
                }
            }
            currentSelectedLesson.status = 'completed';
            if(onLessonCompleted) {
                onLessonCompleted();
                detailsModal.close();
            }
        }
    })
}

export function openLessonDetails (lesson) {
    const dateStr = new Date(lesson.startDate).toLocaleString('ru-RU', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('detailLessonMeta').textContent = `${dateStr} • ${lesson.type || 'General'}`;

    document.getElementById('detailLessonTitle').textContent = 'Студент: ' + lesson.title;
    const detailsModal = document.getElementById('lessonDetailsModal');
    currentSelectedLesson = lesson;

    detailsModal.showModal();
}
