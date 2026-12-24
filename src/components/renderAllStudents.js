import { supabase } from '../supabase.js';
import { renderLoader } from './util.js';

export function renderAllStudents() {
    setTimeout(() => initStudentLogic(), 0);
    return `
    <div class="container">
        <div class="dashboard__section-header">
            <h4 class="dashboard__section-title">Все студенты</h4>
            <button type="button" id="openStudentModalBtn" class="btn btn--primary btn__add-yellow btn--fab" aria-label="Добавить студента">
                <svg width="20" height="20" aria-hidden="true">
                    <use href="./fonts/sprite.svg#add"></use>
                </svg>
            </button>
        </div>
        <div class="data-table">
            <div class="data-table__header">
                <div>Студенты</div>
                <div>Учителя</div>
                <div>Формат</div>
                <div>Баланс занятий</div>
                <div>Действия</div>
            </div>
    
            <div id="studentsTableBody" class="data-table__content"></div>
        </div>

        <dialog id="addStudentModal">
            <form id="form-add-student" novalidate>
                <input type="text" name="name" placeholder="Имя студента" required>
                <input type="email" name="email" placeholder="Email">
                <input type="text" name="password" placeholder="Пароль">
                
                <select name="level" id="level-select">
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                    <option value="C2">C2</option>
                </select>
        
                <select name="teacherId" id="teacher-select" required>
                    <option value="">Выберите учителя...</option>
                </select>
                
                <select name="defaultLessonTypeId" id="lesson-type-select">
                    <option value="General">General</option>
                    <option value="Ielts">IELTS</option>
                    <option value="Speaking Club">Speaking Club</option>
                </select>
                
                <input type="number" name="remainderLessons" value="8" placeholder="Кол-во уроков">
                <button type="button" id="closeStudentModalBtn" class="btn btn--logout">Отменить</button>
                <button type="submit" class="btn btn--primary btn__add-yellow">Сохранить студента</button>
            </form>
        </dialog>

        <dialog id="deleteStudentModal">
            <form id="form-delete-student" novalidate>
                <input type="text" name="name" required readonly>
                <span class="data-table__name">Вы точно хотите удалить студента?</span>
                <div class="modal__actions">
                    <button type="button" id="closeDeleteModalBtn" class="btn btn--secondary">Отменить</button>
                    <button type="submit" class="btn btn--danger">Да</button>
                </div>
            </form>
        </dialog>
    </div>
    `;
}

async function initStudentLogic() {
    const studentTableBody = document.getElementById('studentsTableBody');
    const btnOpenNewStudent = document.getElementById('openStudentModalBtn');
    const btnCloseNewStudent = document.getElementById('closeStudentModalBtn');
    const addStudentModal = document.getElementById('addStudentModal');
    const formAddStudent = document.getElementById('form-add-student');

    const deleteStudentModal = document.getElementById('deleteStudentModal');
    const formDeleteStudent = document.getElementById('form-delete-student');
    const btnCloseDeleteModal = document.getElementById('closeDeleteModalBtn');

    let editingStudentId = null;
    let deletingStudentId = null;

    studentTableBody.innerHTML = renderLoader('Загружаем список студентов...');

    // 1. Загружаем всех пользователей из Supabase
    const { data: allUsers, error } = await supabase
        .from('users')
        .select('*');

    if (error) {
        console.error('Ошибка загрузки пользователей:', error);
        return;
    }

    let students = allUsers.filter(student => student.role === 'student');
    const teachers = allUsers.filter(teacher => teacher.role === 'teacher');

    const teacherSelect = document.getElementById('teacher-select');

    teachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.id;
        option.textContent = teacher.name;

        teacherSelect.appendChild(option);
    });

    // 2. Клики по кнопкам в таблице (Редактировать / Удалить)
    studentTableBody.addEventListener('click', (evt) => {
        const editStudentBtn = evt.target.closest('.js-btn__edit');
        if (editStudentBtn) {
            const studentId = editStudentBtn.dataset.id;
            const studentToEdit = students.find(student => student.id === studentId);
            if (!studentToEdit) return;

            editingStudentId = studentId;

            formAddStudent.elements.name.value = studentToEdit.name || '';
            formAddStudent.elements.email.value = studentToEdit.email || '';
            formAddStudent.elements.password.value = '';
            formAddStudent.elements.level.value = studentToEdit.level || 'A1';
            formAddStudent.elements.teacherId.value = studentToEdit.teacherId || '';
            formAddStudent.elements.defaultLessonTypeId.value = studentToEdit.defaultLessonTypeId || 'General';
            formAddStudent.elements.remainderLessons.value = studentToEdit.remainderLessons ?? 0;

            addStudentModal.showModal();
            return;
        }

        const deleteStudentBtn = evt.target.closest('.js-btn__delete');
        if (deleteStudentBtn) {
            const studentIdDelete = deleteStudentBtn.dataset.id;
            const studentToDelete = students.find(student => student.id === studentIdDelete);
            if (!studentToDelete) return;

            deletingStudentId = studentIdDelete;
            formDeleteStudent.elements.name.value = studentToDelete.name;
            deleteStudentModal.showModal();
        }
    });

    // 3. Подтверждение удаления студента и его будущих уроков
    formDeleteStudent.addEventListener('submit', async (evt) => {
        evt.preventDefault();
        if (!deletingStudentId) return;

        try {
            // Удаляем студента
            const { error: deleteUserError } = await supabase
                .from('users')
                .delete()
                .eq('id', deletingStudentId);

            if (deleteUserError) throw deleteUserError;

            // Удаляем его будущие (scheduled) уроки одним запросом
            const { error: deleteLessonsError } = await supabase
                .from('lessons')
                .delete()
                .eq('studentId', deletingStudentId)
                .eq('status', 'scheduled');

            if (deleteLessonsError) throw deleteLessonsError;

            students = students.filter(std => std.id !== deletingStudentId);
            renderRows(students, teachers);

            deletingStudentId = null;
            formDeleteStudent.reset();
            deleteStudentModal.close();
        } catch (err) {
            console.error('Ошибка при удалении:', err);
        }
    });

    renderRows(students, teachers);

    // 4. Управление модалками
    btnOpenNewStudent.addEventListener('click', () => {
        editingStudentId = null;
        formAddStudent.reset();
        addStudentModal.showModal();
    });

    btnCloseNewStudent.addEventListener('click', () => {
        editingStudentId = null;
        formAddStudent.reset();
        addStudentModal.close();
    });

    btnCloseDeleteModal.addEventListener('click', () => {
        deletingStudentId = null;
        formDeleteStudent.reset();
        deleteStudentModal.close();
    });

    // 5. Добавление / редактирование студента
    formAddStudent.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddStudent);
        const studentData = Object.fromEntries(formData.entries());

        if (!studentData.name.trim()) return;
        studentData.name = studentData.name.trim();

        // Приводим типы полей под схему БД
        studentData.remainderLessons = Number(studentData.remainderLessons) || 0;
        studentData.teacherId = studentData.teacherId || null;

        if (editingStudentId === null) {
            studentData.role = 'student';
            studentData.countLessons = 0;
            studentData.homeworkStatus = 'Нет заданий';

            try {
                const { data: createdStudent, error: insertError } = await supabase
                    .from('users')
                    .insert([studentData])
                    .select('*')
                    .single();

                if (insertError) throw insertError;

                students.push(createdStudent);
                renderRows(students, teachers);

                formAddStudent.reset();
                addStudentModal.close();
            } catch (err) {
                console.error('Ошибка добавления:', err);
            }
        } else {
            try {
                if (!studentData.password) {
                    delete studentData.password;
                }

                const { data: updatedStudent, error: updateError } = await supabase
                    .from('users')
                    .update(studentData)
                    .eq('id', editingStudentId)
                    .select('*')
                    .single();

                if (updateError) throw updateError;

                students = students.map(student => (student.id === editingStudentId ? updatedStudent : student));
                renderRows(students, teachers);
                editingStudentId = null;
                formAddStudent.reset();
                addStudentModal.close();
            } catch (err) {
                console.error('Ошибка обновления:', err);
            }
        }
    });
}

function renderRows (studentsList, teacherList) {
    const studentTableBody = document.getElementById('studentsTableBody');

    const currentStudents = studentsList.map(currentStudent => {
        let keyTeacherId = currentStudent.teacherId;
        const currentTeacher = teacherList.find(teacher => teacher.id === keyTeacherId);

        const teacherName = currentTeacher ? currentTeacher.name : 'Учитель не назначен';
        const balance = Number(currentStudent.remainderLessons) || 0;
        const balanceText = `${balance}`;
        const badgeClass = balance <= 1 ? 'badge--danger' : 'badge--success';

        return `
    <div class="data-table__row data-table__row--student">
        <div class="data-table__cell-main">
            <div class="data-table__name">${currentStudent.name}</div>
            <div class="data-table__subtext">
                ${currentStudent.level || '—'} <span class="mobile-only-inline">• ${currentStudent.defaultLessonTypeId}</span>
            </div>
        </div>
    
        <div class="data-table__cell-teacher" data-label="Учитель">
            <span  class="data-table__subtext">Учитель:</span> 
            <span class="badge badge--neutral">${teacherName}</span>
        </div>
    
        <div class="data-table__cell-format" data-label="Формат">${currentStudent.defaultLessonTypeId}</div>
    
        <div class="data-table__cell-balance" data-label="Баланс">
            <span class="data-table__subtext">Количество уроков: </span>
            <span class="badge ${badgeClass}">${balanceText}</span>
        </div>

        <div class="data-table__actions">
            <button type="button" class="btn data-table__actions btn--secondary js-btn__edit" data-id="${currentStudent.id}" aria-label="Редактировать">
                <svg width="20" height="20"><use href="./fonts/sprite.svg#edit"></use></svg>
            </button>   
            <button type="button" class="btn data-table__actions btn--danger__outline js-btn__delete" data-id="${currentStudent.id}" aria-label="Удалить">
                <svg width="20" height="20"><use href="./fonts/sprite.svg#trash"></use></svg>
            </button> 
        </div>
    </div>
`

    }).join('');

    studentTableBody.innerHTML = currentStudents;
}
