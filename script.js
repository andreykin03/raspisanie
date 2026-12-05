// === НАСТРОЙКИ ЗВОНКОВ ===
const schoolSchedule = {
  startTime: "08:00",       // Время начала первого урока
  lessonDuration: 40,        // Длительность урока в минутах
  breakDuration: 10,         // Длительность перемены в минутах
  lastLesson: 7             // Номер последнего урока (чтобы понять, когда всё закончилось)
};

// Функция для форматирования времени (добавляет ноль спереди: 9 -> 09)
function pad(num) {
  return num.toString().padStart(2, '0');
}

// Функция для получения времени в формате ЧЧ:ММ
function getTimeString(date) {
  return pad(date.getHours()) + ":" + pad(date.getMinutes());
}

// Функция для получения даты в формате ДД.ММ.ГГГГ
function getDateString(date) {
  return pad(date.getDate()) + "." + pad(date.getMonth() + 1) + "." + date.getFullYear();
}

// Основная функция обновления таймера
function updateClock() {
  const now = new Date();
  
  // 1. Обновляем дату и время
  document.getElementById('current-date').innerText = getDateString(now);
  document.getElementById('current-time').innerText = getTimeString(now);

  const statusEl = document.getElementById('clock-status');
  
  // Парсим время начала
  const [startH, startM] = schoolSchedule.startTime.split(':').map(Number);
  const startTime = new Date(now);
  startTime.setHours(startH, startM, 0, 0);

  // Вычисляем время начала и конца текущего урока
  // Логика: сколько минут прошло с начала учебного дня
  const diffMinutes = Math.floor((now - startTime) / 60000);
  
  // Если время до начала уроков
  if (diffMinutes < 0) {
    const nextLessonStart = new Date(startTime);
    const minutesUntilStart = Math.ceil((nextLessonStart - now) / 60000);
    statusEl.className = "clock-status countdown";
    statusEl.innerText = `До начала уроков осталось \${minutesUntilStart} мин`;
    return;
  }

  // Вычисляем номер текущего урока и позицию внутри него
  // Цикл: Урок (40 мин) + Перемена (10 мин)
  let lessonNumber = 0;
  let currentTimeOffset = 0;
  
  for (let i = 1; i <= schoolSchedule.lastLesson; i++) {
    // Начало урока i
    const lessonStartOffset = (i - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration);
    // Конец урока i
    const lessonEndOffset = lessonStartOffset + schoolSchedule.lessonDuration;
    
    if (diffMinutes >= lessonStartOffset && diffMinutes < lessonEndOffset) {
      lessonNumber = i;
      currentTimeOffset = diffMinutes;
      break;
    } else if (diffMinutes >= lessonEndOffset && diffMinutes < (i) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration)) {
      // Мы на перемене после урока i
      lessonNumber = i + 1; // Следующий урок
      currentTimeOffset = diffMinutes;
      break;
    }
  }

  // Если уроков больше нет (после последнего урока + перемена)
  const lastLessonEndOffset = schoolSchedule.lastLesson * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) - schoolSchedule.breakDuration;
  
  if (diffMinutes >= lastLessonEndOffset) {
    statusEl.className = "clock-status finished";
    statusEl.innerText = "Уроки закончились! 🎉";
    return;
  }

  // Если мы внутри урока
  if (lessonNumber > 0 && currentTimeOffset >= (lessonNumber - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) && 
      currentTimeOffset < (lessonNumber - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) + schoolSchedule.lessonDuration) {
    
    const lessonStartOffset = (lessonNumber - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration);
    const minutesPassed = currentTimeOffset - lessonStartOffset;
    const minutesLeft = schoolSchedule.lessonDuration - minutesPassed;
    
    statusEl.className = "clock-status countdown";
    statusEl.innerText = `До конца ${lessonNumber}-го урока осталось ${minutesLeft} мин`;
    return;
  }

  // Если мы на перемене (рассчитываем до начала следующего)
  if (lessonNumber > 1) {
     const prevLessonEndOffset = (lessonNumber - 2) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) + schoolSchedule.lessonDuration;
     const minutesUntilNext = Math.ceil((prevLessonEndOffset + schoolSchedule.breakDuration - currentTimeOffset));
     
     statusEl.className = "clock-status countdown";
     statusEl.innerText = `До начала ${lessonNumber}-го урока осталось ${minutesUntilNext} мин`;
  }
}

// Запускаем таймер сразу и потом каждую секунду
updateClock();
setInterval(updateClock, 1000);
// Ссылка на веб-приложение Google Apps Script
const API_URL = "https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec";

let scheduleData = { headers: new Array(), rows: new Array() };
let currentClass = "5А";

// Загружаем данные из Google Таблицы
async function loadSchedule() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Ошибка сети: " + response.status);
    scheduleData = await response.json();
    console.log("Данные получены:", scheduleData);
    displaySchedule(currentClass);
  } catch (error) {
    console.error("Ошибка загрузки расписания:", error);
  }
}

// Сравниваем названия без пробелов и без учёта раскладки букв
function normalizeName(s) {
  let t = String(s || "").toUpperCase().replace(/\s|\u00A0/g, "");
  const map = { "A": "А", "B": "В", "E": "Е", "K": "К", "M": "М", "H": "Н", "O": "О", "P": "Р", "C": "С", "T": "Т", "Y": "У", "X": "Х" };
  return t.split("").map(ch => map[ch] || ch).join("");
}

// Показ расписания на странице
function displaySchedule(className) {
  const container = document.getElementById("schedule-container");
  if (!container) {
    console.error("Не найден контейнер schedule-container");
    return;
  }

  container.innerHTML = "";

  const headers = scheduleData.headers || new Array();
  const rows = scheduleData.rows || new Array();

  if (headers.length === 0) {
    container.innerHTML = "<p>Данные ещё не загрузились или таблица пуста.</p>";
    return;
  }

  // Находим все столбцы выбранного класса (их два: подгруппы)
  const colIdx = new Array();
  headers.forEach((h, i) => {
    if (normalizeName(h) === normalizeName(className)) colIdx.push(i);
  });

  if (colIdx.length === 0) {
    const available = headers.filter(h => h && String(h).trim() !== "").join(", ");
    container.innerHTML = "<p>Для класса " + className + " расписание не найдено." +
      "<br>Столбцы в таблице: " + (available || "нет заголовков") + "</p>";
    return;
  }

  const table = document.createElement("table");

  // Шапка: День | Урок | колонки класса
  const headRow = document.createElement("tr");
  ["День", "Урок"].forEach(t => {
    const th = document.createElement("th");
    th.textContent = t;
    headRow.appendChild(th);
  });
  colIdx.forEach(i => {
    const th = document.createElement("th");
    th.textContent = headers[i];
    headRow.appendChild(th);
  });
  table.appendChild(headRow);

  // Строки: день «протягиваем» вниз, чтобы не пустовал
  let lastDay = "";
  rows.forEach(row => {
    const hasValue = colIdx.some(i => row[i] !== undefined && String(row[i]).trim() !== "");
    if (!hasValue) return;

    const tr = document.createElement("tr");

    const tdDay = document.createElement("td");
    if (row[0] !== undefined && String(row[0]).trim() !== "") lastDay = row[0];
    tdDay.textContent = lastDay;

    const tdNum = document.createElement("td");
    tdNum.textContent = row[1] !== undefined ? row[1] : "";

    tr.appendChild(tdDay);
    tr.appendChild(tdNum);

    colIdx.forEach(i => {
      const td = document.createElement("td");
      td.textContent = row[i] !== undefined ? row[i] : "";
      tr.appendChild(td);
    });

    table.appendChild(tr);
  });

  container.appendChild(table);
  function selectClass(btn, className) {
  // 1. Снимаем класс 'active' со ВСЕХ кнопок с классом .class-btn
  const allButtons = document.querySelectorAll('.class-btn');
  allButtons.forEach(button => button.classList.remove('active'));

  // 2. Добавляем класс 'active' ТОЙ кнопке, на которую нажали.
  // Аргумент 'btn' приходит сюда из HTML (это и есть нажатая кнопка)
  if (btn) {
    btn.classList.add('active');
  }

  // 3. Загружаем расписание для выбранного класса.
  // ВАЖНО: Убедись, что функция loadSchedule у тебя действительно есть в этом файле!
  // Если она называется иначе (например, displaySchedule), замени имя здесь.
  if (typeof loadSchedule === 'function') {
    loadSchedule(className);
  } else {
    console.error('Ошибка: Функция loadSchedule не найдена! Проверь название функции в script.js');
  }
}
