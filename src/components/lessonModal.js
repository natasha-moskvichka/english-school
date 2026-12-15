import { supabase } from '../supabase.js';

export function generateLessonModal() {
    return `
    <dialog id="lesson">
        <form id="form-add-lesson">
            <p class="lesson-title"></p>
            <p class="lesson-subtitle">Новый урок</p>
            <select name="studentId" class="student__select" id="modalStudentSelect">
                <option value="">Выберите ученика...</option>
                <option value="all">Все ученики</option>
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
                <button type="button" class="btn btn--transparent close-modal-btn" id="closeDetailsModalBtn" aria-label="Закрыть окно">✕</button>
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
    `;
}

let currentSelectedLesson = null;

export function initModalEvents(students, teachers, onLessonSaved, onLessonDeleted, onLessonCompleted) {
    const formAddLesson = document.getElementById('form-add-lesson');
    const modalStudentSelect = document.getElementById('modalStudentSelect');
    const assignedTeacherInfo = document.getElementById('assignedTeacherInfo');
    const teacherIdValue = document.getElementById('teacherIdValue');
    const lessonModal = document.getElementById('lesson');
    const detailsModal = document.getElementById('lessonDetailsModal');
    const closeDetailsModalBtn = document.getElementById('closeDetailsModalBtn');
    const deleteLessonBtn = document.getElementById('deleteLessonBtn');
    const btnCloseNewStudent = document.getElementById('closeStudentModalBtn');
    const completeLessonBtn = document.getElementById('completeLessonBtn');

    btnCloseNewStudent.addEventListener('click', () => {
        lessonModal.close();
        formAddLesson.reset();
        assignedTeacherInfo.textContent = '';
    });

    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = student.name;
        modalStudentSelect.appendChild(option);
    });

    modalStudentSelect.addEventListener('change', (evt) => {
        const currentStudentTarget = evt.target.value;

        if (currentStudentTarget === 'all' || !currentStudentTarget) {
            assignedTeacherInfo.textContent = currentStudentTarget === 'all' ? 'Групповое занятие' : '';
            teacherIdValue.value = '';
            return;
        }

        const foundStudent = students.find(student => String(student.id) === String(currentStudentTarget));
        if (!foundStudent) return;

        const assignedTeacherId = foundStudent.teacherId;
        const foundTeacher = teachers.find(teacher => String(teacher.id) === String(assignedTeacherId));

        assignedTeacherInfo.textContent = `Учитель: ${foundTeacher ? foundTeacher.name : 'не назначен'}`;
        teacherIdValue.value = assignedTeacherId || '';
    });

    formAddLesson.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddLesson);
        const lessonData = Object.fromEntries(formData.entries());

        if (!lessonData.studentId) return;

        if (lessonData.studentId === 'all') {
            lessonData.title = 'Speaking Club';
        } else {
            const currentStudent = students.find(student => String(student.id) === String(lessonData.studentId));
            lessonData.title = currentStudent ? currentStudent.name : 'Урок';
        }

        lessonData.id = `les_${Date.now()}`;
        lessonData.status = 'scheduled';
        lessonData.priceStudent = '1500';
        lessonData.teacherRate = '900';
        lessonData.teacherId = lessonData.teacherId || null;

        try {
            const { data: createdLesson, error } = await supabase
                .from('lessons')
                .insert([lessonData])
                .select()
                .single();

            if (error) throw error;

            if (onLessonSaved) {
                onLessonSaved(createdLesson);
                lessonModal.close();
                formAddLesson.reset();
                assignedTeacherInfo.textContent = '';
            }
        } catch (err) {
            console.error('Ошибка создания урока:', err);
        }
    });

    closeDetailsModalBtn.addEventListener('click', () => detailsModal.close());

    deleteLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson) return;

        try {
            const { error } = await supabase
                .from('lessons')
                .delete()
                .eq('id', currentSelectedLesson.id);

            if (error) throw error;

            if (onLessonDeleted) {
                onLessonDeleted(currentSelectedLesson.id);
                detailsModal.close();
            }
        } catch (err) {
            console.error('Ошибка удаления урока:', err);
        }
    });

    completeLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson) return;

        try {
            const { error: lessonError } = await supabase
                .from('lessons')
                .update({ status: 'completed' })
                .eq('id', currentSelectedLesson.id);

            if (lessonError) throw lessonError;

            if (currentSelectedLesson.studentId !== 'all') {
                const student = students.find(stdn => String(stdn.id) === String(currentSelectedLesson.studentId));
                if (student) {
                    const newRemainder = Math.max(0, (Number(student.remainderLessons) || 0) - 1);
                    const newCount = (Number(student.countLessons) || 0) + 1;

                    const { error: userError } = await supabase
                        .from('users')
                        .update({ remainderLessons: newRemainder, countLessons: newCount })
                        .eq('id', student.id);

                    if (userError) throw userError;

                    student.remainderLessons = newRemainder;
                    student.countLessons = newCount;
                }
            }

            currentSelectedLesson.status = 'completed';
            if (onLessonCompleted) {
                onLessonCompleted();
                detailsModal.close();
            }
        } catch (err) {
            console.error('Ошибка завершения урока:', err);
        }
    });
}

export function openLessonDetails(lesson) {
    const dateStr = new Date(lesson.startDate).toLocaleString('ru-RU', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('detailLessonMeta').textContent = `${dateStr} • ${lesson.type || 'General'}`;
    document.getElementById('detailLessonTitle').textContent = 'Студент: ' + lesson.title;

    const completeLessonBtn = document.getElementById('completeLessonBtn');
    if (completeLessonBtn) {
        completeLessonBtn.style.display = lesson.status === 'completed' ? 'none' : 'inline-flex';
    }

    const detailsModal = document.getElementById('lessonDetailsModal');
    currentSelectedLesson = lesson;

    detailsModal.showModal();
}
