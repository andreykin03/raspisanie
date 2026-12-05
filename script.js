// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec';

// Данные расписания: сюда попадает то, что вернёт Google-скрипт
let scheduleData = {};

// --- НАСТРОЙКИ РАСПИСАНИЯ (В минутах от 00:00) ---
const schoolSchedule = [
    { start: 510, end: 555, name: '1-й урок' }, // 8:30 - 9:10
    { start: 565, end: 610, name: '2-й урок' }, // 9:20 - 10:10
    { start: 620, end: 665, name: '3-й урок' }, // 10:20 - 11:00
    { start: 675, end: 720, name: '4-й урок' }, // 11:20 - 12:00
    { start: 730, end: 775, name: '5-й урок' }, // 12:15 - 12:55
    { start: 785, end: 830, name: '6-й урок' }, // 13:10 - 13:50
    { start: 840, end: 885, name: '7-й урок' }  // 14:10 - 14:50
];

// --- ДЕМО-РАСПИСАНИЕ (показывается, пока Google-скрипт не отдал данные) ---
// Можешь отредактировать уроки здесь вручную — это обычный список
function getDemoSchedule(className) {
    return [
        { time: '08:30 - 09:10', name: 'Русский язык', room: 'Каб. 201' },
        { time: '09:20 - 10:10', name: 'Математика',   room: 'Каб. 306' },
        { time: '10:20 - 11:00', name: 'Литература',   room: 'Каб. 205' },
        { time: '11:20 - 12:00', name: 'Английский язык', room: 'Каб. 308' },
        { time: '12:15 - 12:55', name: 'Физика',       room: 'Каб. 402' },
        { time: '13:10 - 13:50', name: 'Физкультура',  room: 'Спортзал' }
    ];
}

// --- ФУНКЦИЯ ТАЙМЕРА (Работает ВСЕГДА) ---
function updateTimer() {
    const timerEl = document.getElementById('timer-minutes');
    const textEl = document.getElementById('timer-text');

    if (!timerEl || !textEl) return;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let statusText = 'Вне уроков';
    let minutesLeft = 0;

    // Суббота (6) и воскресенье (0) — занятий нет
    const day = now.getDay();
    if (day === 0 || day === 6) {
        timerEl.textContent = '00';
        textEl.textContent = 'Сегодня выходной';
        return;
    }

    for (let i = 0; i < schoolSchedule.length; i++) {
        const period = schoolSchedule[i];

        // Сейчас идёт урок — считаем минуты до его конца
        if (currentMinutes >= period.start && currentMinutes < period.end) {
            const endTime = new Date();
            endTime.setHours(Math.floor(period.end / 60));
            endTime.setMinutes(period.end % 60);

            minutesLeft = Math.ceil((endTime - now) / 1000 / 60);
            statusText = 'Идёт ' + period.name;
            break;
        }

        // Сейчас перемена — считаем минуты до начала следующего урока
        if (i < schoolSchedule.length - 1 &&
            currentMinutes >= period.end &&
            currentMinutes < schoolSchedule[i + 1].start) {
            const nextStart = schoolSchedule[i + 1];
            const startTime = new Date();
            startTime.setHours(Math.floor(nextStart.start / 60));
            startTime.setMinutes(nextStart.start % 60);

            minutesLeft = Math.ceil((startTime - now) / 1000 / 60);
            statusText = 'Перемена. До ' + nextStart.name + ' осталось ' + minutesLeft + ' мин';
            break;
        }
    }

    timerEl.textContent = String(minutesLeft).padStart(2, '0');
    textEl.textContent = statusText;
}

// --- ЛОГИКА КЛАССОВ ---
function selectClass(className) {
    // Обновляем заголовок (если такой элемент есть на странице)
    const display = document.getElementById('current-class-display');
    if (display) display.textContent = className;

    // Подсветка активной кнопки
    document.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.trim() === className) {
            btn.classList.add('active');
        }
    });

    loadScheduleForClass(className);
}

// --- ЗАГРУЗКА РАСПИСАНИЯ ДЛЯ КЛАССА ---
async function loadScheduleForClass(className) {
    const container = document.getElementById('schedule-container');
    if (!container) return;

    container.innerHTML =
        '<div style="padding: 20px; text-align: center; color: #6b7280;">' +
        'Загрузка расписания для ' + className + '...</div>';

    let lessons = null;

    // 1. Пробуем взять настоящие данные с Google-скрипта
    if (SCRIPT_URL) {
        try {
            const response = await fetch(SCRIPT_URL + '?class=' + encodeURIComponent(className));
            const data = await response.json();

            // Скрипт может вернуть массив уроков или объект { "5А": [...] }
            if (Array.isArray(data)) {
                lessons = data;
            } else if (data && typeof data === 'object' && data[className]) {
                lessons = data[className];
            }
        } catch (e) {
            // Тихо переходим на демо-данные
        }
    }

    // 2. Если данных нет — показываем демо-расписание
    if (!lessons || !lessons.length) {
        lessons = getDemoSchedule(className);
    }

    renderSchedule(container, className, lessons);
}

function renderSchedule(container, className, lessons) {
    let html = '<div style="padding: 16px 20px; border-bottom: 1px solid #eee; color: #15233F; font-weight: 700;">' +
               'Расписание: ' + className + '</div>';

    if (!lessons.length) {
        html += '<div style="padding: 40px; text-align: center; color: #9ca3af;">Нет данных</div>';
    } else {
        html += lessons.map((lesson, i) => `
            <div class="lesson-item">
                <div class="lesson-num">${i + 1}</div>
                <div class="lesson-info">
                    <div class="lesson-time">${lesson.time || ''}</div>
                    <div class="lesson-name">${lesson.name || lesson.subject || ''}</div>
                </div>
                <div class="lesson-room">${lesson.room || lesson.cabinet || ''}</div>
            </div>
        `).join('');
    }

    container.innerHTML = html;
}

// --- ЗАПУСК ---
document.addEventListener('DOMContentLoaded', () => {
    updateTimer();
    setInterval(updateTimer, 60000);

    // Открываем 5А по умолчанию, чтобы сразу было что показать
    selectClass('5А');
});
