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
            alert('Не удалось загрузить расписание. Проверь консоль (F12).');
            return;
        }

        scheduleData = data;
        console.log('✅ Данные успешно загружены! Всего строк:', scheduleData.length);
        
        // Проверка структуры (для отладки)
        if (scheduleData.length > 0) {
            console.log('Первая строка (заголовки):', scheduleData);
        }
    } catch (error) {
        console.error('❌ Ошибка сети:', error);
        alert('Ошибка соединения. Проверь ссылку в script.js.');
    }
}

// --- ГЛАВНАЯ ФУНКЦИЯ: ВЫБОР КЛАССА ---
function selectClass(className) {
    if (scheduleData.length === 0) {
        alert('Данные еще не загрузились. Обнови страницу.');
        return;
    }

    // 1. Ищем индекс колонки для этого класса
    // Мы ищем точное совпадение в первой строке (заголовках)
    const headers = scheduleData;
    const colIndex = headers.indexOf(className);

    if (colIndex === -1) {
        console.warn(`Класс "\${className}" не найден в первой строке таблицы!`);
        alert(`Расписание для ${className} не найдено. Проверь, есть ли "${className}" в ячейках C1, D1... таблицы.`);
        return;
    }

    // 2. Формируем расписание, адаптируясь под твою структуру таблицы
    const scheduleList = ;
    let currentDay = ''; // Переменная для хранения текущего дня (так как в таблице он часто только в первой ячейке)

    // Проходим по всем строкам, начиная со второй (индекс 1)
    for (let i = 1; i < scheduleData.length; i++) {
        const row = scheduleData[i];

        // Защита от пустых строк
        if (!row || row.length < 2) continue;

        // --- ЛОГИКА ДЛЯ ТВОЕЙ ТАБЛИЦЫ ---
        
        // В твоей таблице:
        // Колонка A (индекс 0): День недели (понедельник, вторник...) ИЛИ пусто
        // Колонка B (индекс 1): Номер урока (1, 2, 3...) ИЛИ пусто
        // Колонка [colIndex]: Предмет для конкретного класса
        
        const dayCell = row;       // Ячейка с днем
        const lessonNumCell = row; // Ячейка с номером урока
        const subjectCell = row[colIndex]; // Ячейка с предметом

        // Если в ячейке дня есть текст, обновляем текущий день
        if (dayCell && dayCell.trim() !== '') {
            currentDay = dayCell.trim();
        }

        // Если есть номер урока И есть предмет (или даже если предмета нет, но урок есть)
        // Мы показываем урок, только если есть номер урока
        if (lessonNumCell && lessonNumCell.trim() !== '') {
            const subjectText = subjectCell ? subjectCell : '—'; // Если предмета нет, ставим прочерк
            
            // Добавляем в список
            scheduleList.push(`${currentDay}, урок ${lessonNumCell}: \${subjectText}`);
        }
    }

    // --- ОТРИСОВКА ---
    const outputDiv = document.getElementById('schedule-output');
    
    if (!outputDiv) {
        console.error('❌ Элемент с id="schedule-output" не найден в HTML! Добавь его в index.html.');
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
