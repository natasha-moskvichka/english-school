import { supabase } from '../supabase.js';
import { renderIcon } from "./util.js";

const CHARGED_STATUSES = new Set(['completed', 'no_show']);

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
            <div class="modal__datetime-row">
                <div class="date-field">
                    <input type="date" id="lessonDateInput" class="modal__input date-field__input" required>
                    <svg class="date-field__icon" width="18" height="18" aria-hidden="true">
                        <use href="./fonts/sprite.svg#schedule"></use>
                    </svg>
                </div>

                <select id="lessonTimeSelect" class="modal__input" aria-label="Время урока" required>
                    <option value="09:00">09:00</option>
                    <option value="09:30">09:30</option>
                    <option value="10:00" selected>10:00</option>
                    <option value="10:30">10:30</option>
                    <option value="11:00">11:00</option>
                    <option value="11:30">11:30</option>
                    <option value="12:00">12:00</option>
                    <option value="12:30">12:30</option>
                    <option value="13:00">13:00</option>
                    <option value="13:30">13:30</option>
                    <option value="14:00">14:00</option>
                    <option value="14:30">14:30</option>
                    <option value="15:00">15:00</option>
                    <option value="15:30">15:30</option>
                    <option value="16:00">16:00</option>
                    <option value="16:30">16:30</option>
                    <option value="17:00">17:00</option>
                    <option value="17:30">17:30</option>
                    <option value="18:00">18:00</option>
                    <option value="18:30">18:30</option>
                    <option value="19:00">19:00</option>
                    <option value="19:30">19:30</option>
                    <option value="20:00">20:00</option>
                    <option value="20:30">20:30</option>
                    <option value="21:00">21:00</option>
                    <option value="21:30">21:30</option>
                </select>
            </div>
            <input type="hidden" name="startDate">
            <input type="hidden" name="teacherId" id="teacherIdValue">
            <p class="assigned-teacher__info" id="assignedTeacherInfo"></p>
            <p class="lesson-balance-warning" id="balanceWarning" hidden></p>

            <button type="submit" class="btn btn--primary add-lesson">Сохранить урок</button>
            <button type="button" id="closeStudentModalBtn" class="btn btn--logout">Отменить</button>
        </form>
    </dialog>

    <dialog id="lessonDetailsModal" class="lesson-details-modal">
        <div class="lesson-details">
            <div class="lesson-details__header">
                <h4 class="lesson-details__title" id="detailLessonTitle"></h4>
                <button type="button" class="btn btn--transparent close-modal-btn" id="closeDetailsModalBtn" aria-label="Закрыть окно">
                    <svg width="18" height="18">
                        <use href="./fonts/sprite.svg#close"></use>
                    </svg>
                </button>
            </div>

            <div class="lesson-details__body">
                <p class="lesson-details__meta" id="detailLessonMeta"></p>
                <label class="lesson-details__status-label" for="detailLessonStatus">Статус урока</label>
                <select name="status" id="detailLessonStatus" class="modal__input lesson-details__status-select">
                    <option value="scheduled">Запланирован</option>
                    <option value="completed">Проведён</option>
                    <option value="cancelled">Отменён вовремя</option>
                    <option value="no_show">Прогул / Сгорел</option>
                </select>
            </div>

            <div class="lesson-details__footer">
                <button type="button" class="btn btn--transparent" id="deleteLessonBtn">Удалить урок</button>
                <button type="button" class="btn btn--primary" id="completeLessonBtn" disabled>Сохранить</button>
            </div>
        </div>
    </dialog>
    `;
}

let currentSelectedLesson = null;

function getBalanceDelta(prevStatus, nextStatus) {
    const prevWeight = CHARGED_STATUSES.has(prevStatus) ? 1 : 0;
    const nextWeight = CHARGED_STATUSES.has(nextStatus) ? 1 : 0;
    return nextWeight - prevWeight;
}

function getCompletedDelta(prevStatus, nextStatus) {
    const prevCompleted = prevStatus === 'completed' ? 1 : 0;
    const nextCompleted = nextStatus === 'completed' ? 1 : 0;
    return nextCompleted - prevCompleted;
}

async function adjustStudentBalance(studentId, balanceDelta, completedDelta, localStudents) {
    const { data: freshStudent, error: fetchError } = await supabase
        .from('users')
        .select('remainderLessons, countLessons')
        .eq('id', studentId)
        .single();

    if (fetchError) throw fetchError;

    const newRemainder = (Number(freshStudent.remainderLessons) || 0) - balanceDelta;
    const newCount = Math.max(0, (Number(freshStudent.countLessons) || 0) + completedDelta);

    const { error: updateError } = await supabase
        .from('users')
        .update({ remainderLessons: newRemainder, countLessons: newCount })
        .eq('id', studentId);

    if (updateError) throw updateError;

    const localStudent = localStudents.find(stdn => String(stdn.id) === String(studentId));
    if (localStudent) {
        localStudent.remainderLessons = newRemainder;
        localStudent.countLessons = newCount;
    }
}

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
    const statusSelect = document.getElementById('detailLessonStatus');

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
        const balanceWarning = document.getElementById('balanceWarning');

        if (currentStudentTarget === 'all' || !currentStudentTarget) {
            assignedTeacherInfo.textContent = currentStudentTarget === 'all' ? 'Групповое занятие' : '';
            teacherIdValue.value = '';
            if (balanceWarning) balanceWarning.hidden = true;
            return;
        }

        const foundStudent = students.find(student => String(student.id) === String(currentStudentTarget));
        if (!foundStudent) return;

        const assignedTeacherId = foundStudent.teacherId;
        const foundTeacher = teachers.find(teacher => String(teacher.id) === String(assignedTeacherId));

        assignedTeacherInfo.textContent = `Учитель: ${foundTeacher ? foundTeacher.name : 'не назначен'}`;
        teacherIdValue.value = assignedTeacherId || '';

        const balance = Number(foundStudent.remainderLessons) || 0;

        if (balanceWarning) {
            if (balance <= 0) {
                balanceWarning.innerHTML = `
            ${renderIcon('warning', 18)}
            <span>Внимание: баланс ученика ${balance} ур. Занятие будет проведено в долг!</span>
        `;
                balanceWarning.hidden = false;
            } else {
                balanceWarning.hidden = true;
            }
        }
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

        const dateVal = document.getElementById('lessonDateInput')?.value;
        const timeVal = document.getElementById('lessonTimeSelect')?.value || '10:00';

        if (dateVal) {
            const [year, month, day] = dateVal.split('-').map(Number);
            const [hours, minutes] = timeVal.split(':').map(Number);
            const combinedDate = new Date(year, month - 1, day, hours, minutes, 0, 0);
            lessonData.startDate = combinedDate.toISOString();
        }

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

    statusSelect?.addEventListener('change', () => {
        if (!currentSelectedLesson) return;
        const currentStatus = currentSelectedLesson.status || 'scheduled';
        completeLessonBtn.disabled = statusSelect.value === currentStatus;
    });

    deleteLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson) return;

        deleteLessonBtn.disabled = true;

        try {
            const prevStatus = currentSelectedLesson.status || 'scheduled';
            const balanceRefund = CHARGED_STATUSES.has(prevStatus) ? 1 : 0;
            const completedRefund = prevStatus === 'completed' ? 1 : 0;

            if (currentSelectedLesson.studentId !== 'all' && (balanceRefund !== 0 || completedRefund !== 0)) {
                await adjustStudentBalance(
                    currentSelectedLesson.studentId,
                    -balanceRefund,
                    -completedRefund,
                    students
                );
            }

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
        } finally {
            deleteLessonBtn.disabled = false;
        }
    });

    completeLessonBtn.addEventListener('click', async () => {
        if (!currentSelectedLesson || !statusSelect) return;

        const prevStatus = currentSelectedLesson.status || 'scheduled';
        const nextStatus = statusSelect.value;
        if (nextStatus === prevStatus) return;

        const balanceDelta = getBalanceDelta(prevStatus, nextStatus);
        const completedDelta = getCompletedDelta(prevStatus, nextStatus);

        completeLessonBtn.disabled = true;

        try {
            const { error: lessonError } = await supabase
                .from('lessons')
                .update({ status: nextStatus })
                .eq('id', currentSelectedLesson.id);

            if (lessonError) throw lessonError;

            if (currentSelectedLesson.studentId !== 'all' && (balanceDelta !== 0 || completedDelta !== 0)) {
                await adjustStudentBalance(
                    currentSelectedLesson.studentId,
                    balanceDelta,
                    completedDelta,
                    students
                );
            }

            currentSelectedLesson.status = nextStatus;

            if (onLessonCompleted) {
                onLessonCompleted();
                detailsModal.close();
            }
        } catch (err) {
            console.error('Ошибка обновления статуса урока:', err);
            completeLessonBtn.disabled = statusSelect.value === (currentSelectedLesson.status || 'scheduled');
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

    const currentStatus = lesson.status || 'scheduled';
    const statusSelect = document.getElementById('detailLessonStatus');
    const completeLessonBtn = document.getElementById('completeLessonBtn');

    if (statusSelect) {
        statusSelect.value = currentStatus;
    }
    if (completeLessonBtn) {
        completeLessonBtn.disabled = true;
    }

    const detailsModal = document.getElementById('lessonDetailsModal');
    currentSelectedLesson = lesson;

    detailsModal.showModal();
}
