// === НАСТРОЙКИ ЗВОНКОВ ===
const schoolSchedule = {
  startTime: "08:00",       // Время начала первого урока
  lessonDuration: 40,        // Длительность урока в минутах
  breakDuration: 10,         // Длительность перемены в минутах
  lastLesson: 7              // Номер последнего урока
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

// --- ЕДИНСТВЕННАЯ ПРАВИЛЬНАЯ ФУНКЦИЯ ТАЙМЕРА (С ЛОГИКОЙ УРОКОВ) ---
function updateClock() {
  const now = new Date();
  
  // 1. Обновляем дату и время в элементах (если они есть на странице)
  const dateEl = document.getElementById('current-date');
  const timeEl = document.getElementById('current-time');
  
  if (dateEl) dateEl.innerText = getDateString(now);
  if (timeEl) timeEl.innerText = getTimeString(now);

  const statusEl = document.getElementById('clock-status');
  if (!statusEl) return; // Если элемента статуса нет, выходим, чтобы не было ошибок

  // Парсим время начала
  const [startH, startM] = schoolSchedule.startTime.split(':').map(Number);
  const startTime = new Date(now);
  startTime.setHours(startH, startM, 0, 0);

  // Вычисляем время начала и конца текущего урока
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
  let lessonNumber = 0;
  let currentTimeOffset = 0;
  
  for (let i = 1; i <= schoolSchedule.lastLesson; i++) {
    const lessonStartOffset = (i - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration);
    const lessonEndOffset = lessonStartOffset + schoolSchedule.lessonDuration;
    
    if (diffMinutes >= lessonStartOffset && diffMinutes < lessonEndOffset) {
      lessonNumber = i;
      currentTimeOffset = diffMinutes;
      break;
    } else if (diffMinutes >= lessonEndOffset && diffMinutes < (i) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration)) {
      // Мы на перемене после урока i
      lessonNumber = i + 1; 
      currentTimeOffset = diffMinutes;
      break;
    }
  }

  // Если уроков больше нет
  const lastLessonEndOffset = schoolSchedule.lastLesson * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) - schoolSchedule.breakDuration;
  
  if (diffMinutes >= lastLessonEndOffset) {
    statusEl.className = "clock-status finished";
    statusEl.innerText = "Уроки закончились! 🎉";
    return;
  }

  // Если мы внутри урока
  if (lessonNumber > 0) {
    const lessonStartOffset = (lessonNumber - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration);
    
    // Проверка: мы точно внутри урока?
    if (currentTimeOffset >= lessonStartOffset && currentTimeOffset < lessonStartOffset + schoolSchedule.lessonDuration) {
        const minutesPassed = currentTimeOffset - lessonStartOffset;
        const minutesLeft = schoolSchedule.lessonDuration - minutesPassed;
        
        statusEl.className = "clock-status countdown";
        statusEl.innerText = `До конца ${lessonNumber}-го урока осталось ${minutesLeft} мин`;
        return;
    } 
    // Если мы не внутри урока, значит мы на перемене (логика ниже)
  }

  // Если мы на перемене (рассчитываем до начала следующего)
  // lessonNumber уже содержит номер СЛЕДУЮЩЕГО урока из цикла выше
  if (lessonNumber > 1) {
     const prevLessonEndOffset = (lessonNumber - 2) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) + schoolSchedule.lessonDuration;
     const minutesUntilNext = Math.ceil((prevLessonEndOffset + schoolSchedule.breakDuration - currentTimeOffset));
     
     statusEl.className = "clock-status countdown";
     statusEl.innerText = `До начала ${lessonNumber}-го урока осталось ${minutesUntilNext} мин`;
  }
}

// --- ФУНКЦИЯ ВЫБОРА КЛАССА ---
function selectClass(btn, className) {
  // 1. Снимаем класс 'active' со ВСЕХ кнопок
  const allButtons = document.querySelectorAll('.class-btn');
  allButtons.forEach(button => button.classList.remove('active'));

  // 2. Добавляем класс 'active' нажатой кнопке
  if (btn) {
    btn.classList.add('active');
  }

  // 3. Загружаем расписание
  if (typeof loadSchedule === 'function') {
    loadSchedule(className);
  } else if (typeof displaySchedule === 'function') {
    displaySchedule(className);
  } else {
    console.error('КРИТИЧЕСКАЯ ОШИБКА: Не найдена функция загрузки расписания! Проверь имя функции в script.js');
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

  // Проверка наличия данных (scheduleData должен быть загружен откуда-то ранее)
  if (!window.scheduleData) {
      container.innerHTML = "<p>Данные расписания еще не загружены.</p>";
      return;
  }

  const headers = window.scheduleData.headers || ;
  const rows = window.scheduleData.rows || ;

  if (headers.length === 0) {
    container.innerHTML = "<p>Данные ещё не загрузились или таблица пуста.</p>";
    return;
  }

  // Находим все столбцы выбранного класса
  const colIdx = ;
  headers.forEach((h, i) => {
    if (normalizeName(h) === normalizeName(className)) colIdx.push(i);
  });

  if (colIdx.length === 0) {
    const available = headers.filter(h => h && String(h).trim() !== "").join(", ");
    container.innerHTML = `<p>Для класса ${className} расписание не найдено.<br>Столбцы в таблице: ${available || "нет заголовков"}</p>`;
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

  // Строки
  let lastDay = "";
  rows.forEach(row => {
    const hasValue = colIdx.some(i => row[i] !== undefined && String(row[i]).trim() !== "");
    if (!hasValue) return;

    const tr = document.createElement("tr");

    const tdDay = document.createElement("td");
    if (row !== undefined && String(row).trim() !== "") lastDay = row;
    tdDay.textContent = lastDay;

    const tdNum = document.createElement("td");
    tdNum.textContent = row !== undefined ? row : "";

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
}

// === ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ===

// 1. Запускаем таймер один раз сразу
updateClock(); 

// 2. Обновляем таймер каждую секунду
setInterval(updateClock, 1000);
}
}
