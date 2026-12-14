import '../style/main.scss';
import './components/theme.js';
import './components/homework.js';
import { initAuthRole } from "./components/authForm.js";
import { renderDashboardLayout } from "./components/dashboardLayout";
import { dashboardController } from "./components/dashboardController";
import { supabase } from "./supabase.js";

const app = document.getElementById('app');

function initLogout() {
    const btnLogout = document.querySelector('.btn--logout');

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('currentUserId');
            app.innerHTML = '';
            showAuthPage();
        });
    }
}

function showAuthPage() {
    const formHTML = initAuthRole();
    app.innerHTML = formHTML;
    const authForm = document.getElementById('auth-form');

    authForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const inputEmail = document.getElementById('auth-email');
        const inputEmailValue = inputEmail.value.trim();

        try {
            const { data: usersList, error } = await supabase
                .from('users')
                .select('*')
                .eq('email', inputEmailValue);

            if (error) {
                throw error;
            }

            if (!usersList || usersList.length === 0) {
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
            console.log('Ошибка: ', error);
        }
    });
}

async function checkAuth() {
    const savedUserId = localStorage.getItem('currentUserId');

    if (!savedUserId) {
        showAuthPage();
        return;
    }

    try {
        const { data: findUser, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', savedUserId)
            .single();

        if (error || !findUser) {
            throw new Error("Пользователь не найден на сервере");
        }

        app.innerHTML = renderDashboardLayout(findUser);
        dashboardController(findUser);
        initLogout();

    } catch (error) {
        console.log('Ошибка: ', error);
        localStorage.removeItem('currentUserId');
        showAuthPage();
    }
}

checkAuth();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('SW зарегистрирован'))
            .catch((err) => console.error('Ошибка SW:', err));
    });
}
