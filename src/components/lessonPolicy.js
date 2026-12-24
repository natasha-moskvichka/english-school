export const STATUS_LABELS = {
    scheduled: 'Запланирован',
    completed: 'Проведён',
    cancelled: 'Отменён',
    no_show: 'Сгорел',
};

// Политика школы: доля ставки учителя за сгоревший урок (0, 0.5 или 1)
export const SCHOOL_POLICY = {
    teacherNoShowRate: 0.5,
};

export function getStatusImpact(status = 'scheduled', policy = SCHOOL_POLICY) {
    switch (status) {
        case 'completed':
            return {
                studentCharge: 1,
                schoolRevenue: 1,
                teacherPayoutFactor: 1,
                isBillable: true,
            };
        case 'no_show':
            return {
                studentCharge: 1,
                schoolRevenue: 1,
                teacherPayoutFactor: policy.teacherNoShowRate,
                isBillable: true,
            };
        case 'cancelled':
        case 'scheduled':
        default:
            return {
                studentCharge: 0,
                schoolRevenue: 0,
                teacherPayoutFactor: 0,
                isBillable: false,
            };
    }
}

export function calculateLessonDelta(prevStatus = 'scheduled', nextStatus = 'scheduled', policy = SCHOOL_POLICY) {
    const prev = getStatusImpact(prevStatus, policy);
    const next = getStatusImpact(nextStatus, policy);

    const chargeDelta = next.studentCharge - prev.studentCharge; // +1 списать, -1 вернуть, 0 без изменений
    const completedDelta = (nextStatus === 'completed' ? 1 : 0) - (prevStatus === 'completed' ? 1 : 0);

    return {
        remainderLessonsDelta: -chargeDelta,
        countLessonsDelta: completedDelta,
        schoolRevenueDelta: next.schoolRevenue - prev.schoolRevenue,
        teacherPayoutDelta: next.teacherPayoutFactor - prev.teacherPayoutFactor,
        nextSnapshot: {
            isBillable: next.isBillable,
            teacherPayoutFactor: next.teacherPayoutFactor,
        },
    };
}

export function getHoursUntilLesson(lessonStartDate, referenceDate = new Date()) {
    return (new Date(lessonStartDate).getTime() - new Date(referenceDate).getTime()) / (1000 * 60 * 60);
}
