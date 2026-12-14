export function renderAllTeachers () {
    setTimeout(() => initTeacherLogic(), 0);
    return `
<div class="container">
    <div class="dashboard__section-header">
        <h4 class="dashboard__section-title">Все Учителя</h4>
        <button type="button" id="openTeacherModalBtn" class="btn btn--primary btn__add-yellow btn--fab">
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
            <input type="text" name="name" placeholder="Имя преподавателя" required>
            <input type="email" name="email" placeholder="Email">
            <input type="text" name="password" placeholder="Пароль">
            <button type="button" id="closeTeacherModalBtn" class="btn btn--logout">Отменить</button>
            <button type="submit" class="btn btn--primary btn__add-yellow">Сохранить преподавателя</button>
        </form>
    </dialog>
    <dialog id="deleteTeacherModal">
        <form id="form-delete-teacher" novalidate>
            <input type="text" name="name" required readonly>
            <span class="data-table__name">Вы точно хотите удалить преподавателя?</span>
            <div class="modal__actions">
                <button type="button" id="closeDeleteModalBtn" class="btn btn--secondary">Отменить</button>
                <button type="button" class="btn btn--danger">Да</button>
            </div>
        </form>
    </dialog>
</div>
    `
}

async function initTeacherLogic () {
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

    const responseUsers = await fetch('http://localhost:3000/users');
    const responseJson = await responseUsers.json();

    let teachers = responseJson.filter(user => user.role === 'teacher');
    const students = responseJson.filter(user => user.role === 'student');

    renderTeacherRow(teachers, students);

    teachersTableBody.addEventListener('click', async (evt) => {
        const editTeacherBtn = evt.target.closest('.js-btn__edit');
        if (editTeacherBtn) {
                const teacherId = editTeacherBtn.dataset.id;
                const teacherToEdit = teachers.find(teacher => teacher.id === teacherId);
                if (!teacherToEdit) return;

                editingTeacherId = teacherId;
                formAddTeacher.elements.name.value = teacherToEdit.name || '';
                formAddTeacher.elements.email.value = teacherToEdit.email || '';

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

    formDeleteTeacher.addEventListener('submit', async (evt) => {
        evt.preventDefault();
        if (!deletingTeacherId) return;

        try {
            const response = await fetch (`http://localhost:3000/users/${deletingTeacherId}`, {
                method: 'DELETE'});
            if (!response.ok) throw new Error('Не удалось удалить');

            const teacherStudents = students.filter(student => student.teacherId === deletingTeacherId);

            await Promise.all(teacherStudents.map(std => fetch(`http://localhost:3000/users/${std.id}`, {
                method: 'PATCH',
                headers:  { 'Content-Type': 'application/json' },
                body: JSON.stringify({teacherId: null})
            })))

            teachers = teachers.filter(tchr => tchr.id !== deletingTeacherId);
            renderTeacherRow(teachers, students);
            deletingTeacherId = null;
            formDeleteTeacher.reset();
            deleteTeacherModal.close();
        } catch (err) {
            console.log('Ошибка: ' + err);
        }
    });

    formAddTeacher.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddTeacher);
        const teacherData = Object.fromEntries(formData.entries());

        if (!teacherData.name.trim()) return;

        try {
            if (editingTeacherId) {
                // Редактируем существующего
                const response = await fetch(`http://localhost:3000/users/${editingTeacherId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(teacherData)
                });
                const updatedTeacher = await response.json();
                teachers = teachers.map(t => (t.id === editingTeacherId ? updatedTeacher : t));
            } else {
                // Создаём нового
                teacherData.role = 'teacher';
                const response = await fetch('http://localhost:3000/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(teacherData)
                });
                const createdTeacher = await response.json();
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

function renderTeacherRow (teachersList, studentsList) {
    const teachersTableBody = document.getElementById('teachersTableBody');

    const rowsHtml = teachersList.map(teacher => {
        const myStudents = studentsList.filter(student => student.teacherId === teacher.id);
        const studentCount = myStudents.length + ' ученик';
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
