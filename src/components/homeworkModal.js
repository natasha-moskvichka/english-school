import { supabase } from '../supabase.js';

export function generateHomeworkModal(student, homeworkList, teacherId) {
    const homeworksHTML = homeworkList.length ? homeworkList.map(hw => {
            const isSubmitted = hw.status === 'submitted';
            const isCompleted = hw.status === 'completed';
            const isRevision = hw.status === 'revision';

            return `
                <div class="hw-item hw-item--${hw.status}" data-hw-id="${hw.id}">
                    <div class="hw-item__header">
                        ${hw.title}
                        <span class="hw-badge">${getStatusLabel(hw.status)}</span>
                    </div>
                    <p class="hw-item__desc">${hw.description || ''}</p>
                    ${hw.taskLink ? `<a href="${hw.taskLink}" target="_blank">Материалы к уроку</a>` : ''}

                    ${isSubmitted ? `
                        <div class="hw-review-box">
                            <p class="hw-review-box__label">Ответ ученика:</p><p class="hw-review-box__text"> ${hw.studentAnswer}</p>
                            <textarea class="js-teacher-comment" placeholder="Напишите комментарий или оценку..."></textarea>
                            <button type="button" class="btn btn-success js-accept-hw" data-id="${hw.id}">Принять работу</button>
                            <button type="button" class="btn btn-review js-revision-hw" data-id="${hw.id}">На доработку</button>
                        </div>
                    ` : ''}

                    ${isCompleted ? `
                        <div class="hw-completed-box">
                            <p class="hw-completed-box__label">Ответ:  ${hw.studentAnswer}</p>
                            <p class="hw-completed-box__text>Ваш комментарий:  ${hw.teacherComment || 'Принято без комментариев'}</p>
                        </div>
                    ` : ''}
                    
                    ${isRevision ? `
                        <div class="hw-revision-box">
                            <p>Ответ:  ${hw.studentAnswer}</p>
                            <p>Ваш комментарий:  ${hw.teacherComment}</p>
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
                    <button type="button" class="btn close-modal-btn" aria-label="Закрыть окно">
                        <svg width="18" height="18">
                             <use href="./fonts/sprite.svg#close"></use>
                        </svg>
                    </button>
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

export function initHomeworkModalEvents(modalContainer, onSuccess) {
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
            const { error } = await supabase
                .from('homeworks')
                .insert([homeworkData]);

            if (error) throw error;

            modalContainer.innerHTML = '';
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error('Ошибка добавления ДЗ:', err);
        }
    });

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
            const { error } = await supabase
                .from('homeworks')
                .update({ teacherComment: commentTextarea, status: targetStatus })
                .eq('id', dataIdCurrentHw);

            if (error) throw error;

            modalContainer.innerHTML = '';
            if (onSuccess) {
                onSuccess();
            }
        } catch (err) {
            console.error('Ошибка проверки ДЗ:', err);
        }
    });
}
