// 1. ТВОЯ ССЫЛКА НА GOOGLE SCRIPT (уже вставлена)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec';

let scheduleData = ; // Сюда сохраним всю таблицу после загрузки

// --- ФУНКЦИЯ ЗАГРУЗКИ ДАННЫХ ---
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

// --- ФУНКЦИЯ, КОТОРУЮ ВЫЗЫВАЮТ ТВОИ КНОПКИ (selectClass) ---
// Она срабатывает, когда ты нажимаешь на кнопку "5А", "6Б" и т.д.
function selectClass(className) {
    if (scheduleData.length === 0) {
        alert('Данные еще не загрузились. Обнови страницу.');
        return;
    }

    // Ищем номер колонки, где находится название этого класса (например, "5А")
    // scheduleData - это первая строка таблицы (заголовки)
    const headers = scheduleData;
    const colIndex = headers.indexOf(className);

    if (colIndex === -1) {
        console.warn(`Класс "\${className}" не найден в первой строке таблицы!`);
        alert(`Расписание для ${className} не найдено. Проверь, есть ли "${className}" в ячейках C1, D1... таблицы.`);
        return;
    }

    // Если класс найден, показываем расписание
    showClassSchedule(className, colIndex);
}

// --- ФУНКЦИЯ ОТРИСОВКИ РАСПИСАНИЯ ---
function showClassSchedule(className, colIndex) {
    console.log(`📋 Показываем расписание для ${className} (колонка №${colIndex})`);

    const scheduleList = ;
    
    // Проходим по всем строкам таблицы, начиная со второй (индекс 1), 
    // так как индекс 0 - это заголовки ("День", "Урок", "5А"...)
    for (let i = 1; i < scheduleData.length; i++) {
        const row = scheduleData[i];
        
        // Защита от пустых строк в конце таблицы
        if (!row || row.length < 2) continue;

        const day = row;       // Столбец A (День недели)
        const lessonNum = row; // Столбец B (Номер урока)
        const subject = row[colIndex]; // Столбец нужного класса

        // Если в ячейке пусто, пишем "Нет урока" или оставляем пустым
        const subjectText = subject ? subject : '—';

        if (day) { // Добавляем только если указан день (чтобы не дублировать пустые строки)
            scheduleList.push(`${day}, урок ${lessonNum}: \${subjectText}`);
        }
    }

    // --- ВЫВОД НА ЭКРАН ---
    const outputDiv = document.getElementById('schedule-output');
    
    if (!outputDiv) {
        console.error('❌ Элемент с id="schedule-output" не найден в HTML! Добавь его в index.html.');
        return;
    }

    // Формируем красивый список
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

// Запускаем загрузку данных сразу при открытии страницы
loadScheduleData();
