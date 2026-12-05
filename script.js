// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzxjm1cHS3hF125BBVQ-jj_NU4GYethtDjD3F2Rrj-ryxDwilytfxqZt89AJ5thQRbU/exec';

// Сюда попадёт таблица с расписанием
let scheduleData = null;
let selectedClass = null;
let selectedDay = null;

// --- ЗВОНКИ (в минутах от 00:00) ---
const schoolSchedule = [
    { start: 510, end: 555, name: '1-й урок' },  // 8:30 - 9:10
    { start: 565, end: 610, name: '2-й урок' },  // 9:20 - 10:10
    { start: 620, end: 665, name: '3-й урок' },  // 10:20 - 11:00
    { start: 675, end: 720, name: '4-й урок' },  // 11:20 - 12:00
    { start: 730, end: 775, name: '5-й урок' },  // 12:15 - 12:55
    { start: 785, end: 830, name: '6-й урок' },  // 13:10 - 13:50
    { start: 840, end: 885, name: '7-й урок' },  // 14:10 - 14:50
    { start: 900, end: 940, name: '8-й урок' }   // 15:00 - 15:40
];

const WEEK_DAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница'];

// Нормализация: убираем пробелы и приводим к верхнему регистру,
// чтобы "5 А" из таблицы совпадал с кнопкой "5А"
function norm(s) {
    return String(s || '').replace(/\s+/g, '').toUpperCase();
}

function minutesToTime(mins) {
    return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
}

// --- ЗАГРУЗКА ТАБЛИЦЫ С GOOGLE-СКРИПТА ---
async function fetchSchedule() {
    try {
        const response = await fetch(SCRIPT_URL);
        const data = await response.json();
        if (data && Array.isArray(data.headers) && Array.isArray(data.rows)) {
            scheduleData = data;
        }
    } catch (e) {
        console.error('Ошибка загрузки расписания:', e);
        scheduleData = null;
    }
}

// --- ТАЙМЕР ДО ЗВОНКА ---
function updateTimer() {
    const timerEl = document.getElementById('timer-minutes');
    const textEl = document.getElementById('timer-text');
    if (!timerEl || !textEl) return;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // В выходные уроков нет
    const day = now.getDay();
    if (day === 0 || day === 6) {
        timerEl.textContent = '00';
        textEl.textContent = 'Сегодня выходной';
        return;
    }

    let statusText = 'Вне уроков';
    let minutesLeft = 0;

    for (let i = 0; i < schoolSchedule.length; i++) {
        const period = schoolSchedule[i];

        if (currentMinutes >= period.start && currentMinutes < period.end) {
            const endTime = new Date();
            endTime.setHours(Math.floor(period.end / 60));
            endTime.setMinutes(period.end % 60);
            minutesLeft = Math.ceil((endTime - now) / 1000 / 60);
            statusText = 'Идёт ' + period.name;
            break;
        }

        if (i < schoolSchedule.length - 1 &&
            currentMinutes >= period.end &&
            currentMinutes < schoolSchedule[i + 1].start) {
            const nextStart = schoolSchedule[i + 1];
            const startTime = new Date();
            startTime.setHours(Math.floor(nextStart.start / 60));
            startTime.setMinutes(nextStart.start % 60);
            minutesLeft = Math.ceil((startTime - now) / 1000 / 60);
            statusText = 'Перемена. До ' + nextStart.name + ' ' + minutesLeft + ' мин';
            break;
        }
    }

    timerEl.textContent = String(minutesLeft).padStart(2, '0');
    textEl.textContent = statusText;
}

// --- КЛИК ПО КЛАССУ ---
function selectClass(className) {
    selectedClass = className;

    const display = document.getElementById('current-class-display');
    if (display) display.textContent = className;

    document.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.trim() === className) {
            btn.classList.add('active');
        }
    });

    renderSchedule();
}

// --- ВЫБОР ДНЯ (вкладки над расписанием) ---
function selectDay(dayName) {
    selectedDay = dayName;
    renderSchedule();
}

// --- ПОИСК КОЛОНКИ КЛАССА В ТАБЛИЦЕ ---
function findClassColumn(className) {
    if (!scheduleData) return -1;
    return scheduleData.headers.findIndex(h => norm(h) === norm(className));
}

// --- СБОРКА УРОКОВ КЛАССА НА ДЕНЬ ---
function getLessonsForDay(className, dayName) {
    // В твоём формате JSON колонка класса не нужна: предметы идут подряд в строке.
    // Мы просто ищем строку с нужным днём и берём все предметы из неё.
    const lessons = ;

    for (const row of scheduleData.rows) {
        // row — день недели, например "понедельник"
        if (norm(row) !== norm(dayName)) continue;

        // row — номер урока (цифра 1), мы его игнорируем для нумерации,
        // потому что будем нумеровать предметы по порядку.
        // row и далее — предметы для всех классов подряд.

        // Нам нужно найти позицию предмета для выбранного класса.
        // Для этого ищем индекс колонки класса в заголовках.
        const col = findClassColumn(className);
        if (col === -1) continue;

        // В твоём JSON предметы идут подряд, начиная с индекса 2.
        // То есть предмет для класса с индексом col будет в row[col + 2]?
        // Нет: судя по твоему JSON, заголовки уже включают все классы,
        // а в строках row — это первый предмет для первого класса в заголовках.
        // Поэтому предмет для нужного класса будет в row[col + 2] — если col это индекс в headers.
        // Но в твоём JSON структура такая:
        // headers: ["", "5А", "5Б", "5В", "5Г", ...]
        // rows: ["понедельник", 1, "Разговоры...", "Разговоры...", "Разговоры...", ...]
        // То есть row соответствует headers (5А), row -> headers (5Б) и т.д.
        // Значит, предмет для класса с индексом col в headers будет в row[col + 1].

        const subjectIndex = col + 1;
        const subject = row[subjectIndex];

        if (!subject || !String(subject).trim()) continue;

        // Номер урока мы не берём из row, а считаем по порядку появления предметов.
        // Но так как у нас один предмет на строку, мы можем просто использовать счётчик.
        // Однако в текущей структуре у тебя одна строка на день, и в ней все предметы подряд.
        // Значит, нам нужно перебрать все предметы в строке и сопоставить их с номерами уроков.
        // Но в твоём JSON в одной строке для дня все предметы для всех классов идут подряд.
        // Это значит, что для одного класса в одной строке будет только один предмет.
        // Поэтому мы не можем получить несколько уроков из одной строки.
        // Скорее всего, в твоей таблице каждая строка — это один урок.
        // Тогда row — день, row — номер урока, row — предмет для 5А, row — для 5Б и т.д.
        // Значит, для выбранного класса предмет будет в row[col + 1].
        // А номер урока — в row.

        const num = parseInt(row, 10);
        let time = '';
        if (num >= 1 && num <= schoolSchedule.length) {
            const p = schoolSchedule[num - 1];
            time = minutesToTime(p.start) + ' - ' + minutesToTime(p.end);
        }

        lessons.push({ num: num, time: time, name: String(subject).trim() });
    }

    // Сортируем уроки по номеру
    lessons.sort((a, b) => a.num - b.num);
    return lessons;
}

// --- ОТРИСОВКА РАСПИСАНИЯ ---
function renderSchedule() {
    const container = document.getElementById('schedule-container');
    if (!container) return;

    if (!scheduleData) {
        container.innerHTML =
            '<div style="padding: 40px; text-align: center; color: #9ca3af;">' +
            'Загрузка расписания...</div>';
        return;
    }

    const col = findClassColumn(selectedClass);
    if (col === -1) {
        container.innerHTML =
            '<div style="padding: 40px; text-align: center; color: #9ca3af;">' +
            'Класс ' + selectedClass + ' не найден в расписании</div>';
        return;
    }

    // Вкладки дней
    let html = '<div class="day-tabs" style="display:flex; gap:6px; flex-wrap:wrap; padding:14px 20px; border-bottom:1px solid #eee;">';
    for (const d of WEEK_DAYS) {
        const active = (d === selectedDay);
        html += '<button onclick="selectDay(\'' + d + '\')" style="padding:6px 12px; border-radius:16px; border:1px solid #d1d5db; ' +
                'background:' + (active ? '#15233F; color:#fff' : '#fff; color:#374151') + '; cursor:pointer; font-size:13px;">' +
                d.charAt(0).toUpperCase() + d.slice(1) + '</button>';
    }
    html += '</div>';

    html += '<div style="padding: 14px 20px; font-weight: 700; color: #15233F;">' +
            selectedClass + ' — ' + selectedDay + '</div>';

    const lessons = getLessonsForDay(selectedClass, selectedDay);

    if (!lessons || !lessons.length) {
        html += '<div style="padding: 40px; text-align: center; color: #9ca3af;">' +
                'В этот день уроков нет</div>';
    } else {
        html += lessons.map(l => `
            <div class="lesson-item" style="display:flex; align-items:center; gap:12px; padding:8px 12px; border-bottom:1px solid #f3f4f6;">
                <div class="lesson-num" style="font-weight:700; color:#15233F; min-width:24px; text-align:center;">\${l.num}</div>
                <div class="lesson-info" style="flex:1;">
                    <div class="lesson-time" style="font-size:13px; color:#6b7280;">\${l.time}</div>
                    <div class="lesson-name" style="font-weight:500; color:#1f2937;">\${l.name}</div>
                </div>
            </div>
        `).join('');
    }

    container.innerHTML = html;
}

// --- ЗАПУСК ---
document.addEventListener('DOMContentLoaded', async () => {
    updateTimer();
    setInterval(updateTimer, 60000);

    // Сегодняшний день (в субботу и воскресенье показываем понедельник)
    let d = new Date().getDay();
    if (d === 0 || d === 6) d = 1;
    selectedDay = WEEK_DAYS[d - 1];

    // Сначала показываем загрузку, потом грузим таблицу и рисуем
    selectClass('5А');
    await fetchSchedule();
    renderSchedule();
});
