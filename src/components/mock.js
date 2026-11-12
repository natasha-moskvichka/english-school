const mockDatabase = [
    {
        id: "st_01",
        email: "student@test.com",
        role: "student",
        name: "Oleg",
        level: "B2 — Upper-Intermediate",
        teacherName: "Olga",
        totalPurchasedLessons: 10, // Всего куплено за всё время
        homework: {
            id: "hw-99",
            title: "Unit 5: Present Perfect vs Past Simple Exercises",
            status: "in_progress", // варианты: 'in_progress', 'submitted', 'checked'
            studentAnswer: "",
            teacherComment: ""
        }
    },
    {
        id: "st_02",
        name: "Marina",
        countLessons: 12,
        homeworkStatus: "submitted", // эта домашка ждет проверки!
        level: 'B1 — Intermediate'
    },
    {
        id: "st_03",
        name: "Irina",
        countLessons: 6,
        homeworkStatus: "submitted", // эта домашка ждет проверки!
        level: 'A1 — Elementary'
    },
    {
        id: "tch_01",
        email: "teacher@test.com",
        role: "teacher",
        name: "Olga",
        myStudents: [
            {
                id: "st_01",
                name: "Sergey",
                countLessons: 5,
                homeworkStatus: "in_progress",
                level: 'B2 — Upper-Intermediate'
            },
            {
                id: "st_02",
                name: "Marina",
                countLessons: 12,
                homeworkStatus: "submitted", // эта домашка ждет проверки!
                level: 'B1 — Intermediate'
            },
            {
                id: "st_03",
                name: "Irina",
                countLessons: 6,
                homeworkStatus: "submitted", // эта домашка ждет проверки!
                level: 'A1 — Elementary'
            }
        ]
    },
    {
        id: "tch_02",
        email: "teacher@test.com",
        role: "teacher",
        name: "Irina",
        myStudents: [
        ]
    },
    {
        id: "tch_03",
        email: "teacher@test.com",
        role: "teacher",
        name: "Ekaterina",
        myStudents: [
        ]
    },
    {
        id: "tch_04",
        email: "teacher@test.com",
        role: "teacher",
        name: "Mira",
        myStudents: [
        ]
    },
    {id: "adm",
    email: "admin@test.com",
    name: "Владелец школы",
    role: "admin"}
];

// Глобальный массив всех уроков школы
const mockLessons = [
    {
        id: 1,
        subject: "Starter: First Steps in English",
        type: "general",        // Обычный индивидуальный урок
        startDate: "2026-11-10T14:00:00",
        durationMinutes: 60,
        studentId: "st_01",     // Привязан к Олегу
        teacherId: "tch_01"     // Ведет Ольга
    },
    {
        id: 2,
        subject: "IELTS Preparation: Writing Task 1",
        type: "ielts",          // Спец-курс IELTS
        startDate: "2026-11-13T12:00:00",
        durationMinutes: 90,
        studentId: "st_01",     // Привязан к Олегу
        teacherId: "tch_01"
    },
    {
        id: 3,
        subject: "Speaking Club: Career & Success",
        type: "speaking-club",  // Разговорный клуб (открыт для всех!)
        startDate: "2026-11-17T11:00:00",
        durationMinutes: 90,
        studentId: null,        // Конкретного студента нет, прийти может любой
        teacherId: "tch_01"     // Ведет Ольга
    },
    {
        id: 4,
        subject: "Grammar Intensive: Articles",
        type: "general",
        startDate: "2026-11-19T10:00:00",
        durationMinutes: 60,
        studentId: "st_02",     // Привязан к Марине
        teacherId: "tch_01"     // Но ведет тоже Ольга
    }
];

export {mockDatabase, mockLessons}
