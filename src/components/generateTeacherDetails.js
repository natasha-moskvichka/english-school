export function generateTeacherDetails() {
    setTimeout(() => initTeacherLogic(), 0);
    return `
    <div class="add-students-grid">
        <form id="add-student-form">
            <input type="text" name="name" required placeholder="Name...">
            <input type="email" name="email" required  placeholder="Email...">
            <input type="password" name="password" required placeholder="Password...">
            
            <select name="" id="level-select">
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
            </select>
    
            <select name="" id="teacher-select" required>
                <option value="">Выберите преподавателя...</option>
            </select>
            
            <select name="" id="lesson-type-select">
                <option value="General">General</option>
                <option value="Ielts">IELTS</option>
                <option value="Speaking Club">Speaking Club</option>
            </select>
    
            <button type="submit">
                <svg width="20" height="20" aria-hidden="true">
                    <use href="./fonts/sprite.svg#add"></use>
                </svg>
            </button>
        </form>
        <div class="teachers-list"></div>
    </div>
    `
}

async function initTeacherLogic() {
   const teacherSelect = document.getElementById('teacher-select');

    const response = await fetch('http://localhost:3000/users?role=teacher');
    const allTeachers = await response.json();
    const teacherList = document.querySelector('.teachers-list');

    allTeachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.id;
        option.textContent = teacher.name;

        teacherSelect.appendChild(option);
    })

    teacherList.innerHTML = allTeachers.map(teacher => {
        return `<div class="student-card">
            <div class="student-card__header">
                <div class="student-card__user-info">
                    <span class="student-avatar">${teacher.name.substring(0, 2).toUpperCase()}</span>
                    <div class="student-card__meta">
                        <h3>${teacher.name}</h3>
                    </div>
                </div>
            </div>
        </div>
        `
    }).join('');

    const form = document.getElementById('add-student-form');
    console.log(form)
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const inputName = form.querySelector('input[name="name"]').value.trim();
        const inputEmail = form.querySelector('input[name="email"]').value.trim();
        const inputPassword = form.querySelector('input[name="password"]').value.trim();
        const inputLevel = form.querySelector('#level-select').value.trim();
        const teacher = form.querySelector('#teacher-select').value.trim();

        const newStudent = {name: inputName, email: inputEmail, password: inputPassword, level: inputLevel, teacherId: teacher, role: "student", countLessons: 0, remainderLessons: 8, homeworkStatus: "Нет заданий"};

        const response = await fetch('http://localhost:3000/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newStudent)
        })

        if (!response.ok) {
            console.log('Данные не добавились!');
            return;
        }
        form.reset();
        console.log("Сделать плашку для админа, что Ученик успешно добавлен в базу!")

    })

}
