import { supabase } from "../supabase.js";
import { renderLoader } from "./util.js";

export function studentHW(userData) {
    setTimeout(() => {
        initHomeworkLogic(userData);
        bindStudentHwEvents(userData);
    }, 0);

    return `
<div class="container">
    <h4 class="dashboard__section-title">Мои домашние задания</h4>
    <div class="student-hw-list"></div>
</div>
   `;
}

async function initHomeworkLogic(userData) {
    const studentHwList = document.querySelector('.student-hw-list');
    studentHwList.innerHTML = renderLoader('Загружаем домашние задания...');

    if (!studentHwList) return;

    try {
        const { data: allHomeworks, error } = await supabase
            .from('homeworks')
            .select('*')
            .eq('studentId', userData.id);

        if (error) throw error;

        studentHwList.innerHTML = (allHomeworks || []).map(allHomework => {
            let homeworkStatusClass = 'hw-card--empty';
            let homeworkText = getStatusLabel(allHomework.status);
            let bodyHtml = '';

            if (allHomework.status === 'assigned') {
                homeworkStatusClass = 'hw-card--assigned';
                bodyHtml = `
                    <form>
                        <div class="hw-card__answer-form">
                            <textarea class="hw-card__textarea" placeholder="Напишите ваш ответ или вставьте ссылку..."></textarea>
                            <button type="button" class="btn-submit js-submit-hw" data-id="${allHomework.id}">Отправить на проверку</button>
                        </div>
                    </form>
                `;
            } else if (allHomework.status === 'revision') {
                homeworkStatusClass = 'hw-card--revision';
                bodyHtml = `
                    <div class="hw-card__revision">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer || ''}</p>
                        <p class="hw-card__feedback"><strong>Комментарий учителя: </strong>${allHomework.teacherComment || ''}</p>
                        
                        <form>
                            <div class="hw-card__answer-form">
                                <textarea class="hw-card__textarea" placeholder="Исправьте ваш ответ...">${allHomework.studentAnswer || ''}</textarea>
                                <button type="button" class="btn-submit js-submit-hw" data-id="${allHomework.id}">Отправить повторно</button>
                            </div>
                        </form>
                    </div>
                `;
            } else if (allHomework.status === 'submitted') {
                homeworkStatusClass = 'hw-card--submitted';
                bodyHtml = `
                    <div class="hw-card__submitted-info">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer || ''}</p>
                    </div>
                `;
            } else if (allHomework.status === 'completed') {
                homeworkStatusClass = 'hw-card--completed';
                bodyHtml = `
                    <div class="hw-card__result">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer || ''}</p>
                        <p class="hw-card__feedback"><strong>Комментарий учителя: </strong>${allHomework.teacherComment || 'Принято без комментариев'}</p>
                    </div>
                `;
            }

            return `
            <div class="hw-card ${homeworkStatusClass}">
                <div class="hw-card__header">
                    <h3 class="hw-card__title">${allHomework.title}</h3>
                    <span class="hw-card__badge ${homeworkStatusClass}">${homeworkText}</span>
                </div>

                <p class="hw-card__description">${allHomework.description || ''}</p>
                ${allHomework.taskLink ? `<a href="${allHomework.taskLink}" class="hw-card__link" target="_blank">Материалы к уроку</a>` : ''}
                
                ${bodyHtml}
            </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Ошибка загрузки домашних заданий:', err);
    }
}

function getStatusLabel(status) {
    const labels = {
        assigned: 'Задано',
        submitted: 'На проверке',
        revision: 'На доработке',
        completed: 'Проверено'
    };
    return labels[status] || status;
}

function bindStudentHwEvents(userData) {
    const studentHwList = document.querySelector('.student-hw-list');
    if (!studentHwList) return;

    studentHwList.addEventListener('click', async (evt) => {
        const submitHwBtn = evt.target.closest('.js-submit-hw');
        if (!submitHwBtn) return;

        evt.preventDefault();

        const hwId = submitHwBtn.dataset.id;
        const card = submitHwBtn.closest('.hw-card');
        const textarea = card.querySelector('.hw-card__textarea');
        const answerText = textarea.value.trim();
        if (!answerText) return;

        try {
            const { error } = await supabase
                .from('homeworks')
                .update({ studentAnswer: answerText, status: 'submitted' })
                .eq('id', hwId);

            if (error) throw error;

            initHomeworkLogic(userData);
        } catch (err) {
            console.error('Ошибка отправки домашнего задания:', err);
        }
    });
}
