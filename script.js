// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec';
let scheduleData = ;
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

// --- ФУНКЦИЯ ТАЙМЕРА (Работает ВСЕГДА) ---
function updateTimer() {
    const timerEl = document.getElementById('timer-minutes');
    const textEl = document.getElementById('timer-text');
    
    if (!timerEl || !textEl) return;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let statusText = "Вне уроков";
    let minutesLeft = 0;

    // Ищем текущий урок
    for (let i = 0; i < schoolSchedule.length; i++) {
        const period = schoolSchedule[i];
        
        // Если сейчас идет урок
        if (currentMinutes >= period.start && currentMinutes < period.end) {
            const endTime = new Date();
            endTime.setHours(Math.floor(period.end / 60));
            endTime.setMinutes(period.end % 60);
            
            const diffMs = endTime - now;
            minutesLeft = Math.ceil(diffMs / 1000 / 60);
            
            statusText = `Идет \${period.name}`;
            break;
        } 
        
        // Если сейчас перемена между уроками
        else if (i < schoolSchedule.length - 1 && currentMinutes >= period.end && currentMinutes < schoolSchedule[i+1].start) {
            const nextStart = schoolSchedule[i+1];
            const startTime = new Date();
            startTime.setHours(Math.floor(nextStart.start / 60));
            startTime.setMinutes(nextStart.start % 60);
            
            const diffMs = startTime - now;
            minutesLeft = Math.ceil(diffMs / 1000 / 60);
            
            statusText = `Перемена. До ${nextStart.name} осталось ${minutesLeft} мин`;
            break;
        }
    }

    // Обновляем DOM
    timerEl.textContent = String(minutesLeft).padStart(2, '0');
    textEl.textContent = statusText;
}

// --- ЛОГИКА КЛАССОВ (Как на фото) ---
function selectClass(className) {
    // 1. Обновляем заголовок
    document.getElementById('current-class-display').textContent = className;
    
    // 2. Подсветка кнопки (простая логика)
    document.querySelectorAll('.class-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === className) {
            btn.classList.add('active');
        }
    });

    // 3. Имитация загрузки расписания (замени это на свой код загрузки из Google Sheets)
    loadScheduleForClass(className);
}

function loadScheduleForClass(className) {
    const container = document.getElementById('schedule-container');
    container.innerHTML = `<div style="padding: 20px; text-align: center; color: #6b7280;">Загрузка расписания для \${className}...</div>`;
    
    // Здесь твой код fetch/get для Google Sheets
    // Пример заглушки:
    setTimeout(() => {
        container.innerHTML = `
            <div class="lesson-item">
                <div class="lesson-num">1</div>
                <div class="lesson-info">
                    <div class="lesson-time">08:00 - 08:40</div>
                    <div class="lesson-name">Литература</div>
                </div>
                <div class="lesson-room">Каб. 307</div>
            </div>
            <div class="lesson-item">
                <div class="lesson-num">2</div>
                <div class="lesson-info">
                    <div class="lesson-time">08:50 - 09:30</div>
                    <div class="lesson-name">Математика</div>
                </div>
                <div class="lesson-room">Каб. 406</div>
            </div>
        `;
    }, 500);
}

// --- ЗАПУСК ---
document.addEventListener('DOMContentLoaded', () => {
    // Запускаем таймер сразу
    updateTimer();
    // Обновляем каждую минуту
    setInterval(updateTimer, 60000);
    
    // Выбираем 5А по умолчанию
    selectClass('5А');
});
