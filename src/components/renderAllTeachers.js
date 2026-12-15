import { supabase } from '../supabase.js';
import { renderLoader } from './util.js';

export function renderAllTeachers() {
    setTimeout(() => initTeacherLogic(), 0);
    return `
<div class="container">
    <div class="dashboard__section-header">
        <h4 class="dashboard__section-title">Все Учителя</h4>
        <button type="button" id="openTeacherModalBtn" class="btn btn--primary btn__add-yellow btn--fab" aria-label="Добавить учителя">
            <svg width="20" height="20" aria-hidden="true">
                <use href="./fonts/sprite.svg#add"></use>
            </svg>
        </button>
    </div>
    <div class="data-table">
        <div class="data-table__header">
            <div>Студенты</div>
            <div>Учителя</div>
            <div>Действия</div>
        </div>
        <div id="teachersTableBody" class="data-table__content"></div>
    </div>
    <dialog id="addTeacherModal">
        <form id="form-add-teacher" novalidate>
            <input type="text" name="name" placeholder="Имя учителя" required>
            <input type="email" name="email" placeholder="Email">
            <input type="text" name="password" placeholder="Пароль">
            <button type="button" id="closeTeacherModalBtn" class="btn btn--logout">Отменить</button>
            <button type="submit" class="btn btn--primary btn__add-yellow">Сохранить учителя</button>
        </form>
    </dialog>
    <dialog id="deleteTeacherModal">
        <form id="form-delete-teacher" novalidate>
            <input type="text" name="name" required readonly>
            <span class="data-table__name">Вы точно хотите удалить учителя?</span>
            <div class="modal__actions">
                <button type="button" id="closeDeleteModalBtn" class="btn btn--secondary">Отменить</button>
                <button type="submit" class="btn btn--danger">Да</button>
            </div>
        </form>
    </dialog>
</div>
    `;
}

async function initTeacherLogic() {
    const teachersTableBody = document.getElementById('teachersTableBody');
    const addTeacherModal = document.getElementById('addTeacherModal');
    const deleteTeacherModal = document.getElementById('deleteTeacherModal');

    const formAddTeacher = document.getElementById('form-add-teacher');
    const formDeleteTeacher = document.getElementById('form-delete-teacher');

    const btnOpenNewTeacher = document.getElementById('openTeacherModalBtn');
    const btnCloseNewTeacher = document.getElementById('closeTeacherModalBtn');
    const btnCloseDeleteModal = document.getElementById('closeDeleteModalBtn');
    let editingTeacherId = null;
    let deletingTeacherId = null;
    teachersTableBody.innerHTML = renderLoader('Загружаем преподавателей...');

    // 1. Загружаем всех пользователей из Supabase
    const { data: responseJson, error } = await supabase
        .from('users')
        .select('*');

    if (error) {
        console.error('Ошибка загрузки пользователей:', error);
        return;
    }

    let teachers = responseJson.filter(user => user.role === 'teacher');
    let students = responseJson.filter(user => user.role === 'student');

    renderTeacherRow(teachers, students);

    // 2. Клики по кнопкам в таблице
    teachersTableBody.addEventListener('click', (evt) => {
        const editTeacherBtn = evt.target.closest('.js-btn__edit');
        if (editTeacherBtn) {
            const teacherId = editTeacherBtn.dataset.id;
            const teacherToEdit = teachers.find(teacher => teacher.id === teacherId);
            if (!teacherToEdit) return;

            editingTeacherId = teacherId;
            formAddTeacher.elements.name.value = teacherToEdit.name || '';
            formAddTeacher.elements.email.value = teacherToEdit.email || '';
            formAddTeacher.elements.password.value = '';

            addTeacherModal.showModal();
            return;
        }

        const deleteTeacherBtn = evt.target.closest('.js-btn__delete');
        if (deleteTeacherBtn) {
            const teacherIdDelete = deleteTeacherBtn.dataset.id;
            const teacherToDelete = teachers.find(teacher => teacher.id === teacherIdDelete);
            if (!teacherToDelete) return;

            deletingTeacherId = teacherIdDelete;
            formDeleteTeacher.elements.name.value = teacherToDelete.name;
            deleteTeacherModal.showModal();
        }
    });

    // 3. Подтверждение удаления преподавателя
    formDeleteTeacher.addEventListener('submit', async (evt) => {
        evt.preventDefault();
        if (!deletingTeacherId) return;

        try {
            // Удаляем преподавателя
            const { error: deleteError } = await supabase
                .from('users')
                .delete()
                .eq('id', deletingTeacherId);

            if (deleteError) throw deleteError;

            // Отвязываем всех его студентов одним запросом
            const { error: updateError } = await supabase
                .from('users')
                .update({ teacherId: null })
                .eq('teacherId', deletingTeacherId);

            if (updateError) throw updateError;

            students = students.map(std =>
                std.teacherId === deletingTeacherId ? { ...std, teacherId: null } : std
            );
            teachers = teachers.filter(tchr => tchr.id !== deletingTeacherId);

            renderTeacherRow(teachers, students);
            deletingTeacherId = null;
            formDeleteTeacher.reset();
            deleteTeacherModal.close();
        } catch (err) {
            console.error('Ошибка при удалении:', err);
        }
    });

    // 4. Добавление / редактирование преподавателя
    formAddTeacher.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddTeacher);
        const teacherData = Object.fromEntries(formData.entries());

        if (!teacherData.name.trim()) return;

        try {
            if (editingTeacherId) {
                if (!teacherData.password) {
                    delete teacherData.password;
                }

                const { data: updatedTeacher, error: updateError } = await supabase
                    .from('users')
                    .update(teacherData)
                    .eq('id', editingTeacherId)
                    .select()
                    .single();

                if (updateError) throw updateError;

                teachers = teachers.map(t => (t.id === editingTeacherId ? updatedTeacher : t));
            } else {
                teacherData.role = 'teacher';

                const { data: createdTeacher, error: insertError } = await supabase
                    .from('users')
                    .insert([teacherData])
                    .select()
                    .single();

                if (insertError) throw insertError;

                teachers.push(createdTeacher);
            }

            renderTeacherRow(teachers, students);
            editingTeacherId = null;
            formAddTeacher.reset();
            addTeacherModal.close();
        } catch (err) {
            console.error('Ошибка сохранения:', err);
        }
    });

    // 5. Управление модалками
    btnOpenNewTeacher.addEventListener('click', () => {
        editingTeacherId = null;
        formAddTeacher.reset();
        addTeacherModal.showModal();
    });

    btnCloseNewTeacher.addEventListener('click', () => {
        editingTeacherId = null;
        formAddTeacher.reset();
        addTeacherModal.close();
    });

    btnCloseDeleteModal?.addEventListener('click', () => {
        deletingTeacherId = null;
        formDeleteTeacher.reset();
        deleteTeacherModal.close();
    });
}

function renderTeacherRow(teachersList, studentsList) {
    const teachersTableBody = document.getElementById('teachersTableBody');

    const rowsHtml = teachersList.map(teacher => {
        const myStudents = studentsList.filter(student => student.teacherId === teacher.id);
        const studentsLabel = formatStudentsCount(myStudents.length);
        const initials = getInitials(teacher.name);

        return `
            <div class="data-table__row data-table__row--teacher">
                <div class="data-table__teacher-main">
                    <div class="data-table__avatar">${initials}</div>
                    <div class="data-table__teacher-info">
                        <div class="data-table__name">${teacher.name}</div>
                        <div class="data-table__subtext">${studentsLabel}</div>
                    </div>
                </div>

                <div class="data-table__count-desktop">${studentsLabel}</div>

                <div class="data-table__actions">
                    <button type="button" data-id="${teacher.id}" class="btn btn--secondary js-btn__edit" title="Редактировать">
                        <svg width="20" height="20"><use href="./fonts/sprite.svg#edit"></use></svg>
                    </button>
                    <button type="button" data-id="${teacher.id}" class="btn btn--danger__outline js-btn__delete" title="Удалить">
                        <svg width="20" height="20"><use href="./fonts/sprite.svg#trash"></use></svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    teachersTableBody.innerHTML = rowsHtml;
}

function getInitials(name = '') {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() || '')
        .join('');
}

function formatStudentsCount(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} ученик`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} ученика`;
    return `${count} учеников`;
}
