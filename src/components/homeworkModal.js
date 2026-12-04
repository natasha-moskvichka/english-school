export function generateHomeworkModal (student, homeworkList, teacherId) {
    console.log('Отвечает только за всплывающее окно, где учитель задает новое задание или проверяет сданное')
    // 	• Функция 1 (Художник) — generateHomeworkModal:
// 	Просто рисует HTML-разметку окна (форму для нового задания + список старых заданий).
// 	Она ничего не отправляет на сервер, она только делает картинку.

    const homeworksHTML = homeworkList.length ? homeworkList.map(hw => {
            const isSubmitted = hw.status === 'submitted';
            const isCompleted = hw.status === 'completed';
            const isRevision = hw.status === 'revision';

            return `
                <div class="hw-item hw-item--${hw.status}" data-hw-id="${hw.id}">
                    <div class="hw-item__header">
                        <strong>${hw.title}</strong>
                        <span class="hw-badge">${getStatusLabel(hw.status)}</span>
                    </div>
                    <p class="hw-item__desc">${hw.description || ''}</p>
                    ${hw.taskLink ? `<a href="${hw.taskLink}" target="_blank">Материалы к уроку</a>` : ''}

                    ${isSubmitted ? `
                        <div class="hw-review-box">
                            <p><strong>Ответ ученика:</strong> ${hw.studentAnswer}</p>
                            <textarea class="js-teacher-comment" placeholder="Напишите комментарий или оценку..."></textarea>
                            <button type="button" class="btn btn-success js-accept-hw" data-id="${hw.id}">Принять работу</button>
                            <button type="button" class="btn btn-review js-revision-hw" data-id="${hw.id}">На доработку</button>
                        </div>
                    ` : ''}

                    ${isCompleted ? `
                        <div class="hw-completed-box">
                            <p><strong>Ответ: </strong> ${hw.studentAnswer}</p>
                            <p><strong>Ваш комментарий: </strong> ${hw.teacherComment || 'Принято без комментариев'}</p>
                        </div>
                    ` : ''}
                    
                    ${isRevision ? `
                        <div class="hw-revision-box">
                            <p><strong>Ответ: </strong> ${hw.studentAnswer}</p>
                            <p><strong>Ваш комментарий: </strong> ${hw.teacherComment}</p>
                        </div>
                    ` : ''}
                
                </div>
            `;
        }).join('')
        : '<p class="empty-text">У этого ученика пока нет домашних заданий.</p>';

    return `
        <div class="modal-overlay">
            <div class="modal-card">
            <div class="modal-card__header">
                <h3>Домашнее задание для: ${student.name}</h3>
                 <button type="button" class="btn close-modal-btn">✕</button>
</div>
<div class="modal-card__body">
                <!-- Форма для нового ДЗ -->
                <form id="form-add-homework" class="hw-create-form js-create-hw-form" data-student-id="${student.id}" data-teacher-id="${teacherId}">
                    <input type="text" name="title" placeholder="Тема задания (например: Unit 5)" required />
                    <textarea name="description" placeholder="Что нужно сделать..." required></textarea>
                    <input type="url" name="taskLink" placeholder="Ссылка на материалы (необязательно)" />
                    <button type="submit" class="btn btn-submit">Отправить задание</button>
                </form>

                <hr />

                <!-- История домашек -->
                <div class="hw-history-list">
                    <h4>История заданий</h4>
                    ${homeworksHTML}
                </div>
            </div>
            </div>
        </div>
    `;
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

export function initHomeworkModalEvents (modalContainer, onSuccess) {
    console.log(modalContainer, onSuccess)
    //• Функция 2 (Работник) — initHomeworkModalEvents:
// 	Оживляет кнопки внутри этого окна. Когда учитель нажимает «Отправить задание»,
// 	эта функция берет текст из полей и отправляет его в db.json (запрос POST).
// 	Когда учитель нажимает «Принять работу», она обновляет статус в db.json (запрос PATCH).
// 	После этого она «звонит» обратно в первый файл (teacherStudents.js)
// 	и говорит: «Я всё сохранила, обнови карточки учеников на экране!».

    const modalOverlay = modalContainer.querySelector('.modal-overlay');
    const formAddHomework = document.getElementById('form-add-homework');

    formAddHomework.addEventListener('submit', async (evt) => {
        evt.preventDefault();

        const formData = new FormData(formAddHomework);
        const homeworkData = Object.fromEntries(formData.entries());
        homeworkData.status = 'assigned';
        homeworkData.studentId = formAddHomework.dataset.studentId;
        homeworkData.teacherId = formAddHomework.dataset.teacherId;
        homeworkData.createdAt = new Date().toISOString();

        try {
            const response = await fetch('http://localhost:3000/homeworks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(homeworkData)
            });

            if (!response.ok) return;
            modalContainer.innerHTML = '';
            if (onSuccess) onSuccess();


        } catch (err) {
            console.log(err)
        }
    })

    modalOverlay.addEventListener('click', async (evt) => {
        const currentAcceptBtn = evt.target.closest('.js-accept-hw');
        const currentRevisionBtn = evt.target.closest('.js-revision-hw');
        const actionBtn = currentAcceptBtn || currentRevisionBtn;
        if (!actionBtn) return;

        const commentTextarea = actionBtn.closest('.hw-review-box').querySelector('textarea').value.trim();
        const dataIdCurrentHw = actionBtn.dataset.id;
        const targetStatus = currentAcceptBtn ? 'completed' : 'revision';

        if (targetStatus === 'revision' && !commentTextarea) {
            alert('Пожалуйста, напишите комментарий, что нужно исправить');
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/homeworks/${dataIdCurrentHw}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({teacherComment: commentTextarea, status: targetStatus})
            })
            if (response.ok) {
                modalContainer.innerHTML = '';
                if(onSuccess) {
                    onSuccess();
                }
            }

        } catch (err) {
            console.log(err)
        }
    })
}


