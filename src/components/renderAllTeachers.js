export function renderAllTeachers () {
    setTimeout(() => initTeacherLogic(), 0);
    return `
<div class="container">
    <div class="dashboard__section-header">
        <h4 class="dashboard__section-title">Все преподаватели</h4>
        <button type="button" id="openTeacherModalBtn" class="btn btn__primary btn__add-yellow">Добавить преподавателя</button>
    </div>
    <div class="data-table">
        <div class="data-table__header">
        <div>Студенты</div>
        <div>Преподаватели</div>
        <div>Действия</div>
    </div>
        <div id="teachersTableBody"></div>
    </div>
    <dialog id="addTeacherModal">
    <form id="form-add-teacher" novalidate>
        <input type="text" name="name" placeholder="Имя преподавателя" required>
        <input type="email" name="email" placeholder="Email">
        <input type="text" name="password" placeholder="Пароль">
        <button type="button" id="closeTeacherModalBtn" class="btn btn--logout">Отменить</button>
        <button type="submit" class="btn btn__primary btn__add-yellow">Сохранить преподавателя</button>
    </form>
</dialog>
</div>
    `
}

async function initTeacherLogic () {
    const teachersTableBody = document.getElementById('teachersTableBody');

    const responseUsers = await fetch('http://localhost:3000/users');
    const responseJson = await responseUsers.json();

    let teachers = responseJson.filter(user => user.role === 'teacher');
    const students = responseJson.filter(user => user.role === 'student');

    teachersTableBody.addEventListener('click', async (evt) => {
        const deleteTeacherBtn = evt.target.closest('.js-btn__delete');

        if (!deleteTeacherBtn) return;

        if (!confirm('Удалить преподавателя? + сделать окно вместо confirm')) return;

        const teacherIdDelete = deleteTeacherBtn.dataset.id;

        try {
            const response = await fetch (`http://localhost:3000/users/${teacherIdDelete}`, {
                method: 'DELETE'});
            if (!response.ok) throw new Error('Не удалось удалить');

            const teacherStudents = students.filter(student => student.teacherId === teacherIdDelete);

           await Promise.all(teacherStudents.map(std => fetch(`http://localhost:3000/users/${std.id}`, {method: 'PATCH'})))

            teachers = teachers.filter(tchr => tchr.id !== teacherIdDelete);

           renderTeacherRow(teachers, students);
        } catch (err) {
            console.log('Ошибка ' + err);
        }

    })

    renderTeacherRow(teachers, students);

    const btnOpenNewTeacher = document.getElementById('openTeacherModalBtn');
    const btnCloseNewTeacher = document.getElementById('closeTeacherModalBtn');
    const addTeacherModal = document.getElementById('addTeacherModal');

    btnOpenNewTeacher.addEventListener('click', () => {
        addTeacherModal.showModal();
    })

    btnCloseNewTeacher.addEventListener('click', () => {
        addTeacherModal.close();
    })

    const formAddTeacher = document.getElementById('form-add-teacher');

    formAddTeacher.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddTeacher);
        const teacherData = Object.fromEntries(formData.entries());
        console.log(teacherData);

        if (!teacherData.name.trim()) return;

        teacherData.role = 'teacher';

        try {
            const response = await fetch ('http://localhost:3000/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(teacherData)
            });

            const createdTeacher = await response.json();
            teachers.push(createdTeacher);
            renderTeacherRow(teachers, students);

            formAddTeacher.reset();
            addTeacherModal.close();
        } catch (err) {
            console.log(err)
        }
    })
}

function renderTeacherRow (teachersList, studentsList) {
    const teachersTableBody = document.getElementById('teachersTableBody');

    const rowsHtml = teachersList.map(teacher => {
        const myStudents = studentsList.filter(student => student.teacherId === teacher.id);
        const studentCount = myStudents.length;

        return `
        <div class="data-table__row">
        <div data-label="Количество занятий" class="data-table__subtext">${studentCount}</div>
        <div data-label="Преподаватель" class="data-table__name">${teacher.name}</div>
        <button type="button" id="deleteTeacherModalBtn" data-id="${teacher.id}"  class="btn btn--danger js-btn__delete">Удалить преподавателя</button>
</div>
        `
    }).join('');

    teachersTableBody.innerHTML = rowsHtml;
}
