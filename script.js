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
