import '../style/style.scss';
import './components/theme.js';
import './components/chat.js';
import './components/vocabulary.js';
import './components/homework.js';
import './components/schedule.js';
import './components/mock.js';
import {mockDatabase} from "./components/mock.js";
import {createBalanceTemplate} from "./components/balance.js";
import {initAuthRole} from "./components/authForm.js";
import {renderTeacherDashboard} from "./components/teacherDashboard.js";
import {renderStudentDashboard} from "./components/studentDashboard.js";
import {generateStudentDetails} from "./components/studentDetails";
import {renderChat} from "./components/chat.js";

localStorage.getItem('currentUserId');
const app = document.getElementById('app');
const savedUserId = localStorage.getItem('currentUserId');

function initLogout() {
    const btnLogout = document.querySelector('.logout-btn');

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('currentUserId');
            app.innerHTML = '';
            showAuthPage();
        })
    }
}

function showAuthPage() {
    const formHTML = initAuthRole();
    app.innerHTML = formHTML;
    const authForm = document.getElementById('auth-form');
    authForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const inputEmail = document.getElementById('auth-email');
        const inputEmailValue = inputEmail.value;
        const inputPassword = document.getElementById('auth-password');
        const inputPasswordValue = inputPassword.value;

        let findUser = mockDatabase.find(user => user.email === inputEmailValue);

        if (!findUser) {
            const authFormError = document.querySelector('.auth-form__message');
            authFormError.classList.add("auth-form__error");
            authFormError.textContent = 'Неверный email. Пожалуйста, проверьте правильность ввода';
        }
        else {
            localStorage.setItem('currentUserId', findUser.id);

            if (findUser.role === 'student') {
                app.innerHTML = createBalanceTemplate(findUser);
                initLogout();
            } else if (findUser.role === 'teacher') {
                app.innerHTML = renderTeacherDashboard(findUser);
                initLogout();
            }
        }
    })
}

if (savedUserId) {
    let findUser = mockDatabase.find(user => user.id === savedUserId);

    if (!findUser) {
    } else  {
        localStorage.setItem('currentUserId', findUser.id);
        if (findUser.role === 'student') {
            app.innerHTML = createBalanceTemplate(findUser);
            initLogout();
        } else if (findUser.role === 'teacher') {
            app.innerHTML = renderTeacherDashboard(findUser);
            initLogout();
        }
    }
} else {
    showAuthPage();
}

