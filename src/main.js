//import '../style/style.scss';
import '../style/main.scss';
import './components/theme.js';
import './components/homework.js';
import {initAuthRole} from "./components/authForm.js";
import {renderTeacherDashboard} from "./components/teacherDashboard.js";
import {renderStudentDashboard} from "./components/studentDashboard.js";
import {renderChat} from "./components/renderChat";
import {renderDashboardLayout} from "./components/dashboardLayout";
import {dashboardController} from "./components/dashboardController";
import { startAdminSession } from "./components/startAdminSession.js";

localStorage.getItem('currentUserId');
const app = document.getElementById('app');
const savedUserId = localStorage.getItem('currentUserId');


function initLogout() {
    const btnLogout = document.querySelector('.btn--logout');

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

    authForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const inputEmail = document.getElementById('auth-email');
        const inputEmailValue = inputEmail.value;

        try {
            const link = await fetch(`http://localhost:3000/users?email=${inputEmailValue}`);
            if (!link.ok) {
                throw new Error ("error");
            }

            const usersList = await link.json();
            console.log(usersList);

            if (usersList.length === 0) {
                const authFormError = document.querySelector('.auth-form__message');
                authFormError.classList.add("auth-form__error");
                authFormError.textContent = 'Неверный email. Пожалуйста, проверьте правильность ввода';
            } else {
                const findUser = usersList[0];
                const inputPassword = document.getElementById('auth-password');
                const inputPasswordValue = inputPassword.value;

                    if (inputPasswordValue !== findUser.password) {
                        const authFormError = document.querySelector('.auth-form__message');
                        authFormError.classList.add("auth-form__error");
                        authFormError.textContent = 'Неверный пароль. Пожалуйста, проверьте правильность ввода';
                        return;
                    }

                localStorage.setItem('currentUserId', findUser.id);
                checkAuth();
                 }

        } catch (error) {
            console.log('Ошибка' + error);
        }
    })
}

async function checkAuth () {

    const savedUserId = localStorage.getItem('currentUserId');

    if (!savedUserId) {
        showAuthPage();
        return;
    }
        localStorage.getItem('currentUserId');
        const app = document.getElementById('app');

        try {
            const link = await fetch(`http://localhost:3000/users/${savedUserId}`);

            if (!link.ok) {
                throw new Error ("Пользователь не найден на сервере");
            }

            const findUser = await link.json();
            app.innerHTML = renderDashboardLayout(findUser);
            initLogout();

               /* if (findUser.role === 'student') {
                    renderChat(findUser.role);
                } else if (findUser.role === 'teacher') {
                    renderChat(findUser.role);
                } else if (findUser.role === 'admin') {
                    console.log('admin')
                }*/
            dashboardController(findUser);
            initLogout();

        } catch (error) {
            console.log('Ошибка' + error);
            localStorage.removeItem('currentUserId');

            showAuthPage();
        }
}

checkAuth();
