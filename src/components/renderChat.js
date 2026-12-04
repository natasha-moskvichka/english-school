import {renderMessage} from "./renderMessage";

export function renderChat(userData) {
    let asideChat = '';

    if (userData.role === 'teacher') {
        asideChat = '<aside class="students-list__chat"></aside>';
    } else if (userData.role === 'student') {
        asideChat = '';
    }
    setTimeout(() => initChatLogic(userData), 0);

    return `
        <section class="dashboard__card chat">
            <div class="chat__layout">
                    ${asideChat}
                    <div class="chat__main">
                      <div class="chat__window"></div>
                        <div class="chat__controls">
                            <input class="chat__input" type="text" placeholder="Напишите сообщение...">
                            <button class="btn chat__send-btn">Отправить</button>
                        </div>
                    </div>
            </div>    
        </section>
    `;
}

async function initChatLogic(userData) {
    const chatWindow = document.querySelector('.chat__window');
    const chatSendBtn = document.querySelector('.chat__send-btn');
    const chatInput = document.querySelector('.chat__input');
    const sendBtn = document.querySelector('.chat__send-btn');
    const navContainer = document.querySelector('.sidebar__nav');
    const unReadMsg = navContainer.querySelector('[data-module="chat"]');
    let idActiveStudent = null;

    if (!chatWindow || !chatSendBtn || !chatInput) {
        console.warn("Элементы чата не найдены в DOM");
        return;
    }

    if (userData.role === 'teacher') {
        const response = await fetch(`http://localhost:3000/users?teacherId=${userData.id}`); // массив студентов
        const currentMsg = await response.json();


        if (idActiveStudent === null) {
            sendBtn.disabled = true;
        }

        const studentsListChat = document.querySelector('.students-list__chat');

        const messagesResponse = await fetch(`http://localhost:3000/messages?teacherId=${userData.id}&isRead=false`);
        const messagesResponseJson = await messagesResponse.json();
        const filteredMessagesResponseJson = messagesResponseJson.filter(msg => msg.senderId !== userData.id);

        currentMsg.forEach(elem => {
            const btnStudentChat = document.createElement('button')
            btnStudentChat.type="button";
            btnStudentChat.className='btn-student';
            btnStudentChat.textContent = elem.name;
            studentsListChat.appendChild(btnStudentChat);

            if (filteredMessagesResponseJson.some(messagesResponse => messagesResponse.studentId === elem.id)) {
                btnStudentChat.classList.add('has-unread');
            }

            btnStudentChat.addEventListener('click',  async ()=> {
                const btnStudents = document.querySelectorAll('.btn-student');

                idActiveStudent = elem.id;

                btnStudents.forEach(btn => {
                    btn.classList.remove('active');
                })

                btnStudentChat.classList.add('active');
                sendBtn.disabled = false;

                chatWindow.textContent = '';
                const response = await fetch(`http://localhost:3000/messages?studentId=${elem.id}&teacherId=${userData.id}`);
                const currentMsg = await response.json();
                const unReadCurrentMsg = currentMsg.filter(unReadCurMsg => unReadCurMsg.isRead === false && unReadCurMsg.senderId !== userData.id);

                for(const msg of unReadCurrentMsg) {
                    await fetch(`http://localhost:3000/messages/${msg.id}`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({isRead: true})
                    })
                }

                btnStudentChat.classList.remove('has-unread');

                if (document.querySelectorAll('.btn-student.has-unread').length === 0) {
                    unReadMsg.classList.remove('has-unread');
                }

                if (currentMsg.length > 0) {
                    currentMsg.forEach(msg => {
                        renderMessage(msg, chatWindow, userData.id);
                        chatWindow.scrollTop = chatWindow.scrollHeight;
                    })
                } else if (currentMsg.length === 0) {
                    const emptyChatMessage = document.createElement('p');
                    emptyChatMessage.classList.add('chat__empty-notice');
                    emptyChatMessage.textContent = 'Чат пока пуст. Напишите Ваше первое сообщение...';
                    chatWindow.appendChild(emptyChatMessage);
                }
            })
        })

    } else if (userData.role === 'student') {
        const response = await fetch(`http://localhost:3000/messages?studentId=${userData.id}&teacherId=${userData.teacherId}`);
        const studentMessages = await response.json();
        const filteredStudentMsg = studentMessages.filter(filteredStudentUnreadMsg => filteredStudentUnreadMsg.isRead === false && filteredStudentUnreadMsg.senderId !== userData.id);

        filteredStudentMsg.forEach(filteredMsg => {
            fetch(`http://localhost:3000/messages/${filteredMsg.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({isRead: true})
            })
        })

        unReadMsg.classList.remove('has-unread');

        if (studentMessages.length > 0) {
            studentMessages.forEach(msg => {
                renderMessage(msg, chatWindow, userData.id);
            })

        } else {
            const emptyChatMessage = document.createElement('p');
            emptyChatMessage.classList.add('chat__empty-notice');
            emptyChatMessage.textContent = 'Чат пока пуст. Напишите Ваше первое сообщение...';
            chatWindow.appendChild(emptyChatMessage);
        }
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    // Отправка сообщений
    chatSendBtn.addEventListener('click', async () => {
        const emptyChatMessage = document.querySelector('.chat__empty-notice');
        const messageText = chatInput.value.trim();

        if (!messageText) {
            return;
        }

        if (emptyChatMessage) {
            emptyChatMessage.remove();
        }

        const messageDate = new Date().toISOString();
        let newMessage = null;

        if (userData.role === 'student') {
            newMessage = { text: messageText, time: messageDate, studentId: userData.id, teacherId: userData.teacherId, senderId: userData.id, isRead: false };
        }

        if (userData.role === 'teacher') {
            newMessage = { text: messageText, time: messageDate, studentId: idActiveStudent, teacherId: userData.id, senderId: userData.id, isRead: false };
        }

        const response = await fetch('http://localhost:3000/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newMessage)
        })

        if (!response.ok) {
            console.log('Сообщение не отправилось!')
        }

        renderMessage(newMessage, chatWindow, userData.id);
        chatWindow.scrollTop = chatWindow.scrollHeight;

        chatInput.value = '';
    });
}
