import '../style/main.scss';
import './components/theme.js';
import './components/homework.js';
import { initAuthRole } from "./components/authForm.js";
import { renderDashboardLayout } from "./components/dashboardLayout";
import { dashboardController } from "./components/dashboardController";
import { supabase } from "./supabase.js";
import { syncThemeButtons, updateThemeButtonUI } from './components/theme.js';

const app = document.getElementById('app');

function openDashboard(user) {
    app.innerHTML = renderDashboardLayout(user);
    updateThemeButtonUI();
    syncThemeButtons();
    dashboardController(user);
    initLogout();
}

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
    const submitBtn = authForm.querySelector('button[type="submit"]');

    authForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const inputEmail = document.getElementById('auth-email');
        const inputPassword = document.getElementById('auth-password');
        const authFormError = document.querySelector('.auth-form__message');

        const inputEmailValue = inputEmail.value.trim();
        const inputPasswordValue = inputPassword.value;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.dataset.originalText = submitBtn.textContent;
            submitBtn.textContent = 'Входим...';
        }

        try {
            const { data: usersList, error } = await supabase
                .from('users')
                .select('*')
                .eq('email', inputEmailValue);

            if (error) throw error;

            if (!usersList || usersList.length === 0) {
                authFormError.classList.add("auth-form__error");
                authFormError.textContent = 'Неверный email. Пожалуйста, проверьте правильность ввода';
                resetButtons();
                return;
            }

            const findUser = usersList[0];

            if (inputPasswordValue !== findUser.password) {
                authFormError.classList.add("auth-form__error");
                authFormError.textContent = 'Неверный пароль. Пожалуйста, проверьте правильность ввода';
                resetButtons();
                return;
            }

            localStorage.setItem('currentUserId', findUser.id);
            openDashboard(findUser);

        } catch (error) {
            console.error('Ошибка входа: ', error);
            if (authFormError) {
                authFormError.classList.add("auth-form__error");
                authFormError.textContent = 'Ошибка соединения. Попробуйте еще раз';
            }
            resetButtons();
        }
    });

    function resetButtons() {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || 'Войти';
        }
        document.querySelectorAll('.demo-login__btn').forEach((btn) => {
            if (btn.disabled) {
                btn.disabled = false;
                btn.textContent = btn.dataset.originalText || btn.textContent;
            }
        });
    }

    const demoButtons = document.querySelectorAll('.demo-login__btn');

    demoButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const inputEmail = document.getElementById('auth-email');
            const inputPassword = document.getElementById('auth-password');

            if (!inputEmail || !inputPassword) return;

            inputEmail.value = btn.dataset.email;
            inputPassword.value = btn.dataset.password;

            btn.disabled = true;
            btn.dataset.originalText = btn.textContent;
            btn.textContent = 'Входим...';

            authForm.requestSubmit();
        });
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

        openDashboard(findUser);

    } catch (error) {
        console.error('Ошибка проверки сессии: ', error);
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
