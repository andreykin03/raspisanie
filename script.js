// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec';

let scheduleData = ;

// --- ЗАГРУЗКА ДАННЫХ ---
async function loadScheduleData() {
    try {
        const response = await fetch(SCRIPT_URL);
        const data = await response.json();

        if (data.error) {
            console.error('Ошибка от скрипта:', data.error);
            document.getElementById('schedule-output').innerHTML = '<p style="color:red">Ошибка загрузки данных. Проверьте консоль.</p>';
            return;
        }

        scheduleData = data;
        console.log('✅ Данные успешно загружены! Строк:', scheduleData.length);
        
        // Для отладки: выводим заголовки в консоль
        if (scheduleData.length > 0) {
            console.log('Заголовки таблицы:', scheduleData);
        }
    } catch (error) {
        console.error('❌ Ошибка сети:', error);
        document.getElementById('schedule-output').innerHTML = '<p style="color:red">Ошибка соединения с таблицей.</p>';
    }
}

// --- ГЛАВНАЯ ФУНКЦИЯ: ВЫБОР КЛАССА ---
function selectClass(className) {
    if (scheduleData.length === 0) {
        alert('Данные еще не загрузились. Обновите страницу (F5).');
        return;
    }

    // 1. Ищем индекс колонки для этого класса
    // Ищем точное совпадение названия класса в первой строке (заголовках)
    const headers = scheduleData;
    const colIndex = headers.indexOf(className);

    if (colIndex === -1) {
        console.warn(`Класс "\${className}" не найден в первой строке таблицы!`);
        alert(`Расписание для ${className} не найдено. Проверьте, есть ли "${className}" в ячейках C1, D1... таблицы.`);
        return;
    }

    // 2. Формируем расписание
    const scheduleList = ;
    let currentDay = ''; // Переменная для хранения текущего дня

    // Проходим по всем строкам, начиная со второй (индекс 1)
    for (let i = 1; i < scheduleData.length; i++) {
        const row = scheduleData[i];

        // Защита от пустых строк
        if (!row || row.length < 2) continue;

        // --- ЛОГИКА ПОД ТВОЮ ТАБЛИЦУ ---
        
        // Колонка A (индекс 0): День недели (понедельник, вторник...)
        // Колонка B (индекс 1): Номер урока (1, 2, 3...)
        // Колонка [colIndex]: Предмет для конкретного класса
        
        const dayCell = row;       
        const lessonNumCell = row; 
        const subjectCell = row[colIndex]; 

        // Если в ячейке дня есть текст, обновляем текущий день
        if (dayCell && dayCell.trim() !== '') {
            currentDay = dayCell.trim();
        }

        // Если есть номер урока, формируем строку расписания
        if (lessonNumCell && lessonNumCell.trim() !== '') {
            const subjectText = subjectCell ? subjectCell : '—'; 
            scheduleList.push(`${currentDay}, урок ${lessonNumCell}: \${subjectText}`);
        }
    }

    // --- ОТРИСОВКА ---
    const outputDiv = document.getElementById('schedule-output');
    
    if (!outputDiv) {
        console.error('❌ Элемент с id="schedule-output" не найден в HTML!');
        return;
    }

    if (scheduleList.length > 0) {
        outputDiv.innerHTML = `
            <h3>🎒 Расписание для \${className}</h3>
            <div class="schedule-list">
                ${scheduleList.map(item => `<div class="schedule-item">${item}</div>`).join('')}
            </div>
        `;
    } else {
        outputDiv.innerHTML = `<p>Для класса \${className} расписание не найдено.</p>`;
    }
}

// Запуск при загрузке страницы
loadScheduleData();
// ... (весь предыдущий код: loadSchedule, renderSchedule, selectClass) ...

// ================= ТАЙМЕР (Оставь этот код активным) =================
function updateTimer() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const totalMinutes = hours * 60 + minutes;

    // НАСТРОЙКА ВРЕМЕНИ УРОКОВ (Проверь цифры под свою школу!)
    const periods = [
        { start: 510, end: 555, name: '1-й урок' }, // 8:30 - 9:15
        { start: 565, end: 610, name: '2-й урок' }, // 9:25 - 10:10
        { start: 620, end: 665, name: '3-й урок' }, // 10:20 - 11:05
        { start: 675, end: 720, name: '4-й урок' }, // 11:15 - 12:00
        { start: 730, end: 775, name: '5-й урок' }, // 12:10 - 12:55
        { start: 785, end: 830, name: '6-й урок' }, // 13:05 - 13:50
        { start: 840, end: 885, name: '7-й урок' }  // 14:00 - 14:45
    ];

    let currentPeriod = null;
    let nextPeriod = null;

    for (let i = 0; i < periods.length; i++) {
        const p = periods[i];
        
        if (totalMinutes >= p.start && totalMinutes < p.end) {
            currentPeriod = p;
            if (i < periods.length - 1) nextPeriod = periods[i+1];
            break;
        }
        
        if (totalMinutes >= p.end && i < periods.length - 1 && totalMinutes < periods[i+1].start) {
            currentPeriod = { name: 'Перемена' };
            nextPeriod = periods[i+1];
            break;
        }
    }

    const timerEl = document.getElementById('timer-minutes');
    const textEl = document.querySelector('#timer-text'); // Ищем по ID

    if (!timerEl || !textEl) return; // Если таймера нет на странице, выходим

    if (currentPeriod) {
        if (currentPeriod.name.includes('урок')) {
            const endTime = new Date();
            endTime.setHours(Math.floor(currentPeriod.end / 60));
            endTime.setMinutes(currentPeriod.end % 60);
            
            const diffMs = endTime - now;
            const diffMins = Math.ceil(diffMs / 1000 / 60);
            
            timerEl.textContent = diffMins > 0 ? diffMins : 0;
            textEl.innerHTML = `Идет ${currentPeriod.name}<br>до звонка в ${Math.floor(currentPeriod.end / 60)}:\${String(currentPeriod.end % 60).padStart(2,'0')}`;
        } else if (nextPeriod) {
            const startTime = new Date();
            startTime.setHours(Math.floor(nextPeriod.start / 60));
            startTime.setMinutes(nextPeriod.start % 60);
            
            const diffMs = startTime - now;
            const diffMins = Math.ceil(diffMs / 1000 / 60);

            timerEl.textContent = diffMins > 0 ? diffMins : 0;
            textEl.innerHTML = `Перемена<br>до начала ${nextPeriod.name} в ${Math.floor(nextPeriod.start / 60)}:\${String(nextPeriod.start % 60).padStart(2, '0')}`;
        } else {
            timerEl.textContent = "0";
            textEl.innerHTML = "Уроки окончены";
        }
    } else {
        timerEl.textContent = "0";
        textEl.innerHTML = "Вне учебного времени";
    }
}

// ================= ЗАПУСК =================
document.addEventListener('DOMContentLoaded', () => {
    loadSchedule(); // Загружаем расписание
    selectClass('5А'); // Выбираем класс по умолчанию
    
    updateTimer(); // Запускаем таймер сразу
    setInterval(updateTimer, 60000); // Обновляем каждую минуту
});
