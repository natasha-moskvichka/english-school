export const TABS_CONFIG = {
    student: [
        { id: 'schedule-student', label: 'Расписание', icon: 'schedule' },
        { id: 'student--hw', label: 'Домашние задания', icon: 'book' },
        // { id: 'chat', label: 'Chat PRO' }
    ],
    teacher: [
        { id: 'schedule', label: 'Расписание', icon: 'schedule' },
        { id: 'teacher-students', label: 'Мои студенты', icon: 'students' },
        // { id: 'chat', label: 'Chat PRO' }
    ],
    admin: [
        { id: 'schedule', label: 'Расписание', icon: 'schedule' },
        { id: 'allTeachers', label: 'Учителя', icon: 'teachers' },
        { id: 'allStudents', label: 'Студенты', icon: 'students' },
        { id: 'finance', label: 'Финансы', icon: 'finance' }
    ]
}
