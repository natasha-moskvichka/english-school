import { supabase } from '../supabase.js';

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
        <div id="financeChartContainer"></div>
        <div id="financeTeachersTable" class="finance-section"></div>
    </div>
    `;
}

async function initFinanceLogic() {
    const financeGrid = document.querySelector('.finance-grid');
    if (!financeGrid) return;

    try {
        const [lessonsRes, usersRes] = await Promise.all([
            supabase.from('lessons').select('*').eq('status', 'completed'),
            supabase.from('users').select('*').eq('role', 'teacher')
        ]);

        if (lessonsRes.error) throw lessonsRes.error;
        if (usersRes.error) throw usersRes.error;

        const completedLessons = lessonsRes.data || [];
        const teachers = usersRes.data || [];

        const totalRevenue = completedLessons.reduce((sum, lesson) => sum + (Number(lesson.priceStudent) || 1500), 0);
        const totalPayouts = completedLessons.reduce((sum, lesson) => sum + (Number(lesson.teacherRate) || 900), 0);
        const netProfit = totalRevenue - totalPayouts;

        document.getElementById('statRevenue').textContent = `${totalRevenue.toLocaleString('ru-RU')} ₽`;
        document.getElementById('statPayouts').textContent = `${totalPayouts.toLocaleString('ru-RU')} ₽`;
        document.getElementById('statProfit').textContent = `${netProfit.toLocaleString('ru-RU')} ₽`;
        document.getElementById('statLessonsCount').textContent = completedLessons.length;

        const chartContainer = document.getElementById('financeChartContainer');
        if (chartContainer) {
            chartContainer.innerHTML = renderFinanceChart({
                revenue: totalRevenue,
                payout: totalPayouts,
                profit: netProfit
            });
        }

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
                `;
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
    } catch (err) {
        console.error('Ошибка загрузки финансов:', err);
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

export function renderFinanceChart({ revenue, payout, profit }) {
    const total = revenue > 0 ? revenue : 1;
    const profitPercent = revenue > 0 ? Math.round((profit / total) * 100) : 0;
    const payoutPercent = revenue > 0 ? 100 - profitPercent : 0;

    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const profitLength = (profitPercent / 100) * circumference;

    const formatMoney = (num) => new Intl.NumberFormat('ru-RU').format(num) + ' ₽';

    return `
    <div class="finance-chart-card">
      <div class="finance-chart-card__visual">
        <svg class="donut-chart" viewBox="0 0 100 100" aria-hidden="true">
          <circle 
            class="donut-chart__track" 
            cx="50" cy="50" r="${radius}" 
          />
          
          ${revenue > 0 ? `
            <circle 
              class="donut-chart__segment donut-chart__segment--payout" 
              cx="50" cy="50" r="${radius}" 
            />
            <circle 
              class="donut-chart__segment donut-chart__segment--profit" 
              cx="50" cy="50" r="${radius}"
              stroke-dasharray="${profitLength} ${circumference}"
            />
          ` : ''}
        </svg>

        <div class="finance-chart-card__center">
          <span class="finance-chart-card__percent">${profitPercent}%</span>
          <span class="finance-chart-card__sub">маржа</span>
        </div>
      </div>

      <div class="finance-chart-card__legend">
        <h5 class="finance-chart-card__title">Распределение выручки</h5>

        <div class="legend-item">
          <div class="legend-item__left">
            <span class="legend-item__dot legend-item__dot--profit"></span>
            <span class="legend-item__label">Чистая прибыль</span>
          </div>
          <div class="legend-item__right">
            <span class="legend-item__value">${formatMoney(profit)}</span>
            <span class="legend-item__share">${profitPercent}%</span>
          </div>
        </div>

        <div class="legend-item">
          <div class="legend-item__left">
            <span class="legend-item__dot legend-item__dot--payout"></span>
            <span class="legend-item__label">Выплаты учителям</span>
          </div>
          <div class="legend-item__right">
            <span class="legend-item__value">${formatMoney(payout)}</span>
            <span class="legend-item__share">${payoutPercent}%</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
