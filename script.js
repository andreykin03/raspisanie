// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzxjm1cHS3hF125BBVQ-jj_NU4GYethtDjD3F2Rrj-ryxDwilytfxqZt89AJ5thQRbU/exec';

let scheduleData = null;
let selectedClass = null;
let selectedDay = null;

// --- ЗВОНКИ (в минутах от 00:00) ---
const schoolSchedule = [
    { start: 510, end: 555 },  // 8:30 - 9:10
    { start: 565, end: 610 },  // 9:20 - 10:10
    { start: 620, end: 665 },  // 10:20 - 11:00
    { start: 675, end: 720 },  // 11:20 - 12:00
    { start: 730, end: 775 },  // 12:15 - 12:55
    { start: 785, end: 830 },  // 13:10 - 13:50
    { start: 840, end: 885 },  // 14:10 - 14:50
    { start: 900, end: 940 }   // 15:00 - 15:40
];

const WEEK_DAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница'];

function norm(s) {
    return String(s || '').replace(/\s+/g, '').toUpperCase();
}

function minutesToTime(mins) {
    return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
}

async function fetchSchedule() {
    try {
        const response = await fetch(SCRIPT_URL);
        const data = await response.json();
        if (data && Array.isArray(data.headers) && Array.isArray(data.rows)) {
            scheduleData = data;
            renderSchedule(); // Перерисовываем сразу после загрузки
        }
    } catch (e) {
        console.error('Ошибка загрузки:', e);
        document.getElementById('schedule-container').innerHTML = 
            '<div style="padding:20px; color:#ef4444;">Ошибка загрузки данных</div>';
    }
}

function updateTimer() {
    const timerEl = document.getElementById('timer-minutes');
    const textEl = document.getElementById('timer-text');
    if (!timerEl || !textEl) return;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const day = now.getDay();

    if (day === 0 || day === 6) {
        timerEl.textContent = '00';
        textEl.textContent = 'Сегодня выходной';
        return;
    }

    let statusText = 'Вне уроков';
    let minutesLeft = 0;

    for (let i = 0; i < schoolSchedule.length; i++) {
        const p = schoolSchedule[i];
        const start = p.start;
        const end = p.end;

        if (currentMinutes >= start && currentMinutes < end) {
            const endTime = new Date();
            endTime.setHours(Math.floor(end / 60));
            endTime.setMinutes(end % 60);
            minutesLeft = Math.ceil((endTime - now) / 1000 / 60);
            statusText = 'Идёт урок';
            break;
        }

        if (i < schoolSchedule.length - 1 &&
            currentMinutes >= end &&
            currentMinutes < schoolSchedule[i + 1].start) {
            
            const nextStart = schoolSchedule[i + 1];
            const startTime = new Date();
            startTime.setHours(Math.floor(nextStart.start / 60));
            startTime.setMinutes(nextStart.start % 60);
            minutesLeft = Math.ceil((startTime - now) / 1000 / 60);
            statusText = 'Перемена. До следующего урока ' + minutesLeft + ' мин';
            break;
        }
    }

    timerEl.textContent = String(minutesLeft).padStart(2, '0');
    textEl.textContent = statusText;
}

function selectClass(className) {
    selectedClass = className;
    const display = document.getElementById('current-class-display');
    if (display) display.textContent = className;

    document.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.trim() === className) btn.classList.add('active');
    });
    renderSchedule();
}

function selectDay(dayName) {
    selectedDay = dayName;
    renderSchedule();
}

function findClassColumn(className) {
    if (!scheduleData) return -1;
    // Ищем колонку класса в заголовках. 
    // headers: ["", "5А", "5Б", ...]
    return scheduleData.headers.findIndex(h => norm(h) === norm(className));
}

function getLessonsForDay(className, dayName) {
    const col = findClassColumn(className);
    if (col === -1 || !scheduleData) return ;

    const lessons = ;

    for (const row of scheduleData.rows) {
        // row - день недели
        if (norm(row) !== norm(dayName)) continue;

        // row - номер урока (число)
        const num = parseInt(row, 10);
        
        // row[col + 1] - предмет для выбранного класса
        // Пример: если 5А это индекс 1 в headers, то в row предмет будет в индексе 2
        const subject = row[col + 1];

        if (!subject || !String(subject).trim()) continue;

        let time = '';
        if (num >= 1 && num <= schoolSchedule.length) {
            const p = schoolSchedule[num - 1];
            time = minutesToTime(p.start) + ' - ' + minutesToTime(p.end);
        }

        lessons.push({ num: num, time: time, name: String(subject).trim() });
    }

    // Сортируем по номеру урока
    lessons.sort((a, b) => a.num - b.num);
    return lessons;
}

function renderSchedule() {
    const container = document.getElementById('schedule-container');
    if (!container) return;

    if (!scheduleData) {
        container.innerHTML = '<div style="padding:20px; color:#9ca3af;">Загрузка данных...</div>';
        return;
    }

    if (!selectedClass) {
        container.innerHTML = '<div style="padding:20px; color:#9ca3af;">Выберите класс слева</div>';
        return;
    }

    // Вкладки дней
    let html = '<div class="day-tabs" style="display:flex; gap:6px; flex-wrap:wrap; padding:14px 20px; border-bottom:1px solid #eee;">';
    for (const d of WEEK_DAYS) {
        const active = (d === selectedDay);
        const btnStyle = active 
            ? 'background:#15233F; color:#fff; border-color:#15233F;' 
            : 'background:#fff; color:#374151; border-color:#d1d5db;';
            
        html += `<button onclick="selectDay('${d}')" style="padding:6px 12px; border-radius:16px; border:1px solid #d1d5db; ${btnStyle} cursor:pointer; font-size:13px;">
            \${d.charAt(0).toUpperCase() + d.slice(1)}
        </button>`;
    }
    html += '</div>';

    html += `<div style="padding: 14px 20px; font-weight: 700; color: #15233F;">${selectedClass} — ${selectedDay}</div>`;

    const lessons = getLessonsForDay(selectedClass, selectedDay);

    if (!lessons.length) {
        html += '<div style="padding: 40px; text-align: center; color: #9ca3af;">В этот день уроков нет</div>';
    } else {
        html += lessons.map(l => `
            <div class="lesson-item" style="display:flex; align-items:center; gap:12px; padding:10px 12px; border-bottom:1px solid #f3f4f6;">
                <div class="lesson-num" style="font-weight:700; color:#15233F; min-width:30px; text-align:center; font-size:14px;">\${l.num}</div>
                <div class="lesson-info" style="flex:1;">
                    <div class="lesson-time" style="font-size:13px; color:#6b7280;">\${l.time}</div>
                    <div class="lesson-name" style="font-weight:500; color:#1f2937; font-size:15px;">\${l.name}</div>
                </div>
            </div>
        `).join('');
    }

    container.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', async () => {
    updateTimer();
    setInterval(updateTimer, 60000);

    let d = new Date().getDay();
    if (d === 0 || d === 6) d = 1;
    selectedDay = WEEK_DAYS[d - 1];

    selectClass('5А');
    await fetchSchedule();
});
