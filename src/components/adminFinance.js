export function renderAdminFinance() {
    setTimeout(() => initFinanceLogic(), 0);

    return `
    <div class="container">
        <div class="dashboard__section-header">
            <h4 class="dashboard__section-title">Финансовая сводка</h4>
        </div>

        <div class="finance-grid">
            <div class="finance-card">
                <span class="finance-card__label">Выручка школы</span>
                <strong class="finance-card__value" id="statRevenue">0 ₽</strong>
            </div>

            <div class="finance-card">
                <span class="finance-card__label">Выплаты учителям</span>
                <strong class="finance-card__value" id="statPayouts">0 ₽</strong>
            </div>

            <div class="finance-card finance-card--accent">
                <span class="finance-card__label">Чистая прибыль</span>
                <strong class="finance-card__value finance-card__value--success" id="statProfit">0 ₽</strong>
            </div>

            <div class="finance-card">
                <span class="finance-card__label">Проведено уроков</span>
                <strong class="finance-card__value" id="statLessonsCount">0</strong>
            </div>
        </div>

        <div id="financeTeachersTable" class="finance-section"></div>
    </div>
    `;
}

async function initFinanceLogic() {
    const financeGrid = document.querySelector('.finance-grid');
    if (!financeGrid) return;

    const [lessonsRes, usersRes] = await Promise.all([
        fetch('http://localhost:3000/lessons'),
        fetch('http://localhost:3000/users')
    ]);

    const lessons = await lessonsRes.json();
    const users = await usersRes.json();
    console.log(lessons, users)

    const completedLessons = lessons.filter(lesson => lesson.status === 'completed');
    console.log(completedLessons)
    const totalRevenue = completedLessons.reduce((sum, lesson) => sum + (Number(lesson.priceStudent) || 1500), 0);
    const totalPayouts = completedLessons.reduce((sum, lesson) => sum + (Number(lesson.teacherRate) || 900), 0);
    const netProfit = totalRevenue - totalPayouts;

    document.getElementById('statRevenue').textContent = `${totalRevenue.toLocaleString('ru-RU')} ₽`;
    document.getElementById('statPayouts').textContent = `${totalPayouts.toLocaleString('ru-RU')} ₽`;
    document.getElementById('statProfit').textContent = `${netProfit.toLocaleString('ru-RU')} ₽`;
    document.getElementById('statLessonsCount').textContent = completedLessons.length;

    const teachers = users.filter(user => user.role === 'teacher');

    const tableContainer = document.getElementById('financeTeachersTable');
        if (tableContainer) {
            const rowsHtml = teachers.map(teacher => {
            const teacherLessons = completedLessons.filter(lesson => String(lesson.teacherId) === String(teacher.id));
            const teacherPayout = teacherLessons.reduce((sum, lesson) => sum + (Number(lesson.teacherRate) || 900), 0);
            const initials = getInitials(teacher.name);

            return `
             <div class="data-table__row">
                 <div class="data-table__row--info">
                     <div class="data-table__avatar">${initials}</div>
                     <div class="data-table__name">${teacher.name}</div>
                     <div class="data-table__subtext">${teacherLessons.length} ур.</div>
                 </div>
                 <div class="finance-card__value">${teacherPayout.toLocaleString('ru-RU')} ₽</div>
            </div>
            `
        }).join('');

            tableContainer.innerHTML = `
        <h4 class="dashboard__section-title">Выплаты учителям</h4>
        <div class="data-table">
       
            <div class="data-table__header">
                <div>Учитель</div>
                <div>К выплате</div>
                 <div>Проведено</div>
            </div>
             <div class="data-table__content">
            ${rowsHtml || '<div class="data-table__row">Нет данных по учителям</div>'}
        </div>
        </div>
    `;
        }
}

function getInitials(name = '') {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() || '')
        .join('');
}
