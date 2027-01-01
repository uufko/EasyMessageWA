export const Dates = {
    Days: [
        { id: 0, tr: "Sunday", en: "Sun" },
        { id: 1, tr: "Monday", en: "Mon" },
        { id: 2, tr: "Tuesday", en: "Tue" },
        { id: 3, tr: "Wednesday", en: "Wed" },
        { id: 4, tr: "Thursday", en: "Thu" },
        { id: 5, tr: "Friday", en: "Fri" },
        { id: 6, tr: "Saturday", en: "Sat" }
    ],
    Months: [
        { id: 0, tr: "January", en: "Jan" },
        { id: 1, tr: "February", en: "Feb" },
        { id: 2, tr: "March", en: "Mar" },
        { id: 3, tr: "April", en: "Apr" },
        { id: 4, tr: "May", en: "May" },
        { id: 5, tr: "June", en: "Jun" },
        { id: 6, tr: "July", en: "Jul" },
        { id: 7, tr: "August", en: "Aug" },
        { id: 8, tr: "September", en: "Sep" },
        { id: 9, tr: "October", en: "Oct" },
        { id: 10, tr: "November", en: "Nov" },
        { id: 11, tr: "December", en: "Dec" }
    ],
    CurrentDate: {
        currentDay : new Date().getDate(),
        currentMonth : new Date().getMonth(),
        currentHours : new Date().getHours(),
        currentMinute : new Date().getMinutes(),
        currentDayName : new Date().getDay()
    }
}