// Ссылка на твой Google Apps Script
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec';

let scheduleData = ; // Инициализируем как пустой массив

// Загрузка данных из Google Sheets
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
        console.log('✅ Данные успешно загружены из Google Sheets!', scheduleData);
    } catch (error) {
        console.error('❌ Ошибка сети:', error);
        alert('Ошибка соединения. Проверь ссылку в script.js или настройки доступа в Google Script.');
    }
}

// Функция, которую вызывают кнопки (selectClass)
function selectClass(className) {
    if (!scheduleData || scheduleData.length === 0) {
        alert('Данные еще не загрузились. Обнови страницу.');
        return;
    }

    // Ищем индекс колонки по названию класса (например, "5А")
    const headers = scheduleData; // Первая строка — заголовки
    const colIndex = headers.indexOf(className);

    if (colIndex === -1) {
        console.warn(`Класс "\${className}" не найден в первой строке таблицы!`);
        alert(`Расписание для ${className} не найдено. Проверь, есть ли "${className}" в ячейках C1, D1... таблицы.`);
        return;
    }

    showClassSchedule(className, colIndex);
}

// Отрисовка расписания
function showClassSchedule(className, colIndex) {
    console.log(`📋 Показываем расписание для ${className} (колонка №${colIndex})`);

    const scheduleList = ;

    // Проходим по строкам, начиная со второй (индекс 1)
    for (let i = 1; i < scheduleData.length; i++) {
        const row = scheduleData[i];

        // Защита от пустых строк
        if (!row || row.length < 2) continue;

        const day = row;       // Столбец A (День недели)
        const lessonNum = row; // Столбец B (Номер урока) [1](https://www.sitepoint.com/google-sheets-api-v4-integration-guide/)
        const subject = row[colIndex]; // Столбец нужного класса

        const subjectText = subject ? subject : '—';

        if (day) {
            scheduleList.push(`${day}, урок ${lessonNum}: \${subjectText}`);
        }
    }

    // Вывод на экран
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
        outputDiv.innerHTML = `<p>Для класса \${className} расписание не найдено или таблица пуста.</p>`;
    }
}

// Запускаем загрузку данных при открытии страницы
loadScheduleData();
