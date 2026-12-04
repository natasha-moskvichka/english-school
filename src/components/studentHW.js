// import { initVocabTrainer } from "./vocabulary.js";
// import { initAudioTrainer } from "./homework.js";

export function studentHW(userData) {
    setTimeout(() => initHomeworkLogic(userData), 0);
    setTimeout(() => bindStudentHwEvents(userData), 0);
//Это отдельная вкладка в личном кабинете, куда заходит сам ученик.
// С файлами учителя он вообще никак
// не связан напрямую — они общаются только через базу данных db.json.

    //Функция 1 (Витрина) — studentHomework: Возвращает пустой заголовок
    // и коробку <div class="student-hw-list">, а через setTimeout запускает вторую функцию.
    return `
<div class="container">
    <h4 class="dashboard__section-title">Мои домашние задания</h4>
    <div class="student-hw-list">
</div>
   `
}

async function initHomeworkLogic(userData) {
    //•
    // 	• initStudentHomework:
    // 		1. Идет в db.json и просит: «Дай мне домашки только для этого ученика» (запрос GET).
    // 		2. Рисует карточки заданий. Если задание новое — рисует внутри
    // 		поле для ответа и кнопку «Отправить».
    // 		3. Когда ученик пишет ответ и жмет «Отправить», эта функция отправляет ответ
    // 		в db.json и меняет статус на 'submitted' (запрос PATCH), а затем заново
    // 		перерисовывает список.
    const studentHwList = document.querySelector('.student-hw-list');
    if (!studentHwList) return;

    const response = await fetch(`http://localhost:3000/homeworks?studentId=${userData.id}`);
    const allHomeworks = await response.json();
    console.log(allHomeworks);

    studentHwList.innerHTML = allHomeworks.map(allHomework => {
        let homeworkStatusClass = 'hw-card--empty';
        let homeworkText = getStatusLabel(allHomework.status);
        let bodyHtml = '';

        if (allHomework.status === 'assigned') {
            homeworkStatusClass = allHomework.status === 'revision' ? 'hw-card--revision' : 'hw-card--assigned';
            bodyHtml = `
                    <form>
                    <!-- Форма ответа ученика -->
                        <div class="hw-card__answer-form">
                            <textarea class="hw-card__textarea" placeholder="Напишите ваш ответ или вставьте ссылку..."></textarea>
                            <button type="button" class="btn-submit js-submit-hw" data-id="${allHomework.id}">Отправить на проверку</button>
                        </div>
                    </form>
                `

        }   else if (allHomework.status === 'revision') {
            homeworkStatusClass = 'hw-card--revision';
            bodyHtml = `
                    <div class="hw-card__revision">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer}</p>
                        <p class="hw-card__feedback"><strong>Комментарий учителя: </strong>${allHomework.teacherComment}</p>
                        
                        <form>
                            <div class="hw-card__answer-form">
                                <textarea class="hw-card__textarea" placeholder="Исправьте ваш ответ...">${allHomework.studentAnswer}</textarea>
                                <button type="button" class="btn-submit js-submit-hw" data-id="${allHomework.id}">Отправить повторно</button>
                            </div>
                        </form>
                    </div>
                `
        }   else if (allHomework.status === 'submitted') {
            homeworkStatusClass = 'hw-card--submitted';
            bodyHtml = `
                    <div class="hw-card__submitted-info">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer}</p>
                    </div>
                `

        }  else if (allHomework.status === 'completed') {
            homeworkStatusClass = 'hw-card--completed';
            bodyHtml = `
                    <div class="hw-card__result">
                        <p><strong>Ваш ответ: </strong>${allHomework.studentAnswer}</p>
                        <p class="hw-card__feedback"><strong>Комментарий учителя: </strong>${allHomework.teacherComment}</p>
                    </div>
                `
        }

        return `
        <div class="hw-card ${homeworkStatusClass}">
            <div class="hw-card__header">
                <h3 class="hw-card__title">${allHomework.title}</h3>
                <span class="hw-card__badge ${homeworkStatusClass}">${homeworkText}</span>
            </div>

            <p class="hw-card__description">${allHomework.description}</p>
            ${allHomework.taskLink ? `<a href="${allHomework.taskLink}" class="hw-card__link" target="_blank">Материалы к уроку</a>` : ''}
            
            ${bodyHtml}
        </div>
        `
    }).join('')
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

function bindStudentHwEvents (userData) {
    const studentHwList = document.querySelector('.student-hw-list');

    studentHwList.addEventListener('click', async (evt) => {
        evt.preventDefault();

        const submitHwBtn = evt.target.closest('.js-submit-hw');
        if (!submitHwBtn) return;

        const hwId = submitHwBtn.dataset.id;
        const card = submitHwBtn.closest('.hw-card');
        const textarea = card.querySelector('.hw-card__textarea');
        const answerText = textarea.value.trim();
        if (!answerText) return;

        const response = await fetch(`http://localhost:3000/homeworks/${hwId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ studentAnswer: answerText, status: 'submitted'})
        })

        if(response.ok) {
            initHomeworkLogic(userData);
        }
    })

}
