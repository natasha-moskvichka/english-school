import {renderMessage} from "./renderMessage";

export function renderChat(userData) {
    setTimeout(() => initChatLogic(userData), 0);

    return `
        <section class="dashboard__card chat">
            <h4 class="dashboard__section-title">Chat</h4>
            <div class="chat__window"></div>
            <div class="chat__controls">
                <input class="chat__input" type="text" placeholder="Напишите сообщение...">
                <button class="chat__send-btn">Отправить</button>
            </div>
        </section>
    `;
}

function initChatLogic(userData) {
    const chatWindow = document.querySelector('.chat__window');
    const chatSendBtn = document.querySelector('.chat__send-btn');
    const chatInput = document.querySelector('.chat__input');

    if (!chatWindow || !chatSendBtn || !chatInput) {
        console.warn("Элементы чата не найдены в DOM");
        return;
    }

    let currentMsg = [];
    try {
        currentMsg = JSON.parse(localStorage.getItem('chat_history')) || [];
    } catch (error) {
        currentMsg = [];
    }

    // Отрисовываем историю сообщений
    if (currentMsg.length > 0) {
        currentMsg.forEach(msg => {
            renderMessage(msg, chatWindow, userData.role);
        });
    } else {
        const emptyChatMessage = document.createElement('p');
        emptyChatMessage.classList.add('chat__empty-notice');
        emptyChatMessage.textContent = 'Чат пока пуст. Напишите Ваше первое сообщение...';
        chatWindow.appendChild(emptyChatMessage);
    }

    chatSendBtn.addEventListener('click', () => {
        console.log(chatSendBtn)
        const emptyChatMessage = document.querySelector('.chat__empty-notice');
        const messageText = chatInput.value.trim();

        if (emptyChatMessage) {
            emptyChatMessage.remove();
        }

        const messageDate = new Date().toISOString();


        const newMessage = {text: messageText, time: messageDate, author: userData.role};

        currentMsg.push(newMessage);
        localStorage.setItem('chat_history', JSON.stringify(currentMsg));

        renderMessage(newMessage, chatWindow, userData.role);

        chatInput.value = '';
    });
}
