export function renderMessage(newMessage, chatWindow, currentUserRole) {

    const dateObj = new Date(newMessage.time);
    const finalTime = dateObj.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

        if (newMessage.text !== '') {
            const newMessageAuthorRole = document.createElement('div');
            newMessageAuthorRole.classList.add('chat__msg');

            if (newMessage.author === currentUserRole) {
                newMessageAuthorRole.classList.add('chat__msg--own');
            } else if (newMessage.author !== currentUserRole) {
                newMessageAuthorRole.classList.add('chat__msg--incoming');
            }

            const newMessageText = document.createElement('p');
            newMessageText.classList.add('chat__text');
            newMessageText.textContent = newMessage.text;

            const newMessageTime = document.createElement('span');
            newMessageTime.classList.add('chat__time');
            newMessageTime.textContent = finalTime;

            newMessageAuthorRole.appendChild(newMessageText);
            newMessageAuthorRole.appendChild(newMessageTime);
            chatWindow.appendChild(newMessageAuthorRole);
        }
    }
