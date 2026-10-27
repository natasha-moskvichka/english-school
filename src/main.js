import '../style/style.scss';
import './components/theme.js';
//import './components/vocabulary.js';
import './components/homework.js';
import './components/schedule.js';
import {mockDatabase} from "./components/mock.js";
import {initAuthRole} from "./components/authForm.js";
import {renderTeacherDashboard} from "./components/teacherDashboard.js";
import {renderStudentDashboard} from "./components/studentDashboard.js";
import {generateStudentDetails} from "./components/studentDetails";
import {renderChat} from "./components/renderChat";
import {renderDashboardLayout} from "./components/dashboardLayout";
import {dashboardController} from "./components/dashboardController";

localStorage.getItem('currentUserId');
const app = document.getElementById('app');
const savedUserId = localStorage.getItem('currentUserId');

let findUser = mockDatabase.find(user => user.id === savedUserId);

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
    console.log(authForm)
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
        } else {
            localStorage.setItem('currentUserId', findUser.id);

            if (findUser.role === 'student') {
                app.innerHTML = renderDashboardLayout(findUser);
                dashboardController(findUser);
                console.log(findUser)
                renderChat(findUser.role);
                initLogout();
            } else if (findUser.role === 'teacher') {
                app.innerHTML = renderDashboardLayout(findUser);
                renderChat(findUser.role);
                initLogout();
            }
        }
    })
}

if (savedUserId) {

    if (!findUser) {
    } else {
        localStorage.setItem('currentUserId', findUser.id);

        app.innerHTML = renderDashboardLayout(findUser);
        dashboardController(findUser);
        initLogout();

        const mainContent = document.querySelector('.main-content');
        if (findUser.role === 'student') {
            mainContent.innerHTML = renderStudentDashboard(findUser);
            renderChat(findUser.role);

        } else if (findUser.role === 'teacher') {
            mainContent.innerHTML = renderTeacherDashboard(findUser);
            renderChat(findUser.role);
        }
    }
} else {
    showAuthPage();
}

/*app.addEventListener('click', (event) => {
    const currentStudent = event.target.closest('.details-btn');

    if (currentStudent) {
        let currentStudentId = mockDatabase.find(student => student.id === currentStudent.dataset.id)
        const modalContainer = document.getElementById('modal-container');
        modalContainer.innerHTML = generateStudentDetails(currentStudentId);
        console.log(currentStudent, currentStudentId)

        const closeModalBtn = document.querySelector('.close-modal-btn');
        closeModalBtn.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        })
    }

    const clickedTab = event.target.closest('.nav-item');
    const activeTab = document.querySelector('.nav-item.active');
    activeTab.classList.remove('active');
    clickedTab.classList.add('active');
    const clickedTabValue = clickedTab.dataset.module;


    if (clickedTabValue === 'student-home') {
        console.log('Template home')

    } else if (clickedTabValue === 'student-hw') {
        console.log('Template homework');

    } else if (clickedTabValue === 'chat') {
        console.log('Template chat');
        renderChat(findUser.role)
    }

})*/

