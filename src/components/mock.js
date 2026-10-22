const mockDatabase = [
    // Пользователь 1: Ученик
    {
            id: "st_01",
            email: "student@test.com",
            role: "student",
            name: "Alexey",
            level: "B2 — Upper-Intermediate",
            teacherName: "Olga",
            totalPurchasedLessons: 10, // Всего куплено за всё время
            mockLessons: [
                {
                    id: 1,
                    subject: "Starter: First Steps in English",
                    startDate: "2026-10-10T14:00:00",
                    durationMinutes: 60
                },
                {
                    id: 2,
                    subject: "Grammar: Present Perfect vs Past Simple",
                    startDate: "2026-10-13T12:00:00",
                    durationMinutes: 90
                },
                {
                    id: 3,
                    subject: "Vocabulary: Travel and Food",
                    startDate: "2026-10-16T18:30:00",
                    durationMinutes: 60
                },
                {
                    id: 4,
                    subject: "Speaking Club: Career & Success",
                    startDate: "2026-10-17T11:00:00",
                    durationMinutes: 90
                },
                {
                    id: 5,
                    subject: "Phonetics: Perfect British Accent",
                    startDate: "2026-10-19T10:00:00",
                    durationMinutes: 60
                },
                {
                    id: 6,
                    subject: "Test",
                    startDate: "2026-10-28T16:00:00",
                    durationMinutes: 60
                }
            ],
            homework: {
                id: "hw-99",
                title: "Unit 5: Present Perfect vs Past Simple Exercises",
                status: "in_progress", // варианты: 'in_progress', 'submitted', 'checked'
                studentAnswer: "",
                teacherComment: ""
            }
    },

    // Пользователь 2: Учитель
    {
            id: "tch_01",
            email: "teacher@test.com",
            role: "teacher",
            name: "Olga",
            myStudents: [
                {
                    id: "st_01",
                    name: "Alexey",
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
                }
            ]
    }
];

export { mockDatabase }
