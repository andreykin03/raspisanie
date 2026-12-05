const dateEl = document.getElementById('current-date');
const timeEl = document.getElementById('current-time');
const statusEl = document.getElementById('clock-status');
// === НАСТРОЙКИ ===
const schoolSchedule = {
  startTime: "08:00",
  lessonDuration: 40,
  breakDuration: 10,
  lastLesson: 7
};

// Вспомогательные функции форматирования
function pad(num) {
  return num.toString().padStart(2, '0');
}

function getTimeString(date) {
  return pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function getDateString(date) {
  return pad(date.getDate()) + "." + pad(date.getMonth() + 1) + "." + date.getFullYear();
}

// === ГЛАВНАЯ ФУНКЦИЯ ТАЙМЕРА ===
function updateClock() {
  const now = new Date();
  
  // 1. Находим элементы на странице
  const dateEl = document.getElementById('current-date');
  const timeEl = document.getElementById('current-time');
  const statusEl = document.getElementById('clock-status');
  
  // Если элементов нет, выходим, чтобы не ломать весь скрипт
  if (!statusEl) return; 

  // 2. Обновляем дату и время
  if (dateEl) dateEl.innerText = getDateString(now);
  if (timeEl) timeEl.innerText = getTimeString(now);

  // 3. Логика расчета урока/перемены
  const [startH, startM] = schoolSchedule.startTime.split(':').map(Number);
  const startTime = new Date(now);
  startTime.setHours(startH, startM, 0, 0);

  const diffMinutes = Math.floor((now - startTime) / 60000);
  
  // Вариант А: Уроки еще не начались
  if (diffMinutes < 0) {
    const minutesUntilStart = Math.ceil((startTime - now) / 60000);
    statusEl.className = "clock-status countdown";
    statusEl.innerText = `До начала уроков осталось \${minutesUntilStart} мин`;
    return;
  }

  // Вариант Б: Ищем текущий урок или перемену
  let lessonNumber = 0;
  
  for (let i = 1; i <= schoolSchedule.lastLesson; i++) {
    const lessonStartOffset = (i - 1) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration);
    const lessonEndOffset = lessonStartOffset + schoolSchedule.lessonDuration;
    
    // Если мы внутри урока
    if (diffMinutes >= lessonStartOffset && diffMinutes < lessonEndOffset) {
      lessonNumber = i;
      const minutesPassed = diffMinutes - lessonStartOffset;
      const minutesLeft = schoolSchedule.lessonDuration - minutesPassed;
      
      statusEl.className = "clock-status countdown";
      statusEl.innerText = `До конца ${lessonNumber}-го урока осталось ${minutesLeft} мин`;
      return;
    } 
    // Если мы на перемене после урока i
    else if (diffMinutes >= lessonEndOffset && diffMinutes < (i) * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration)) {
      lessonNumber = i + 1; // Следующий урок
      const prevLessonEndOffset = lessonEndOffset;
      const minutesUntilNext = Math.ceil((prevLessonEndOffset + schoolSchedule.breakDuration - diffMinutes));
      
      statusEl.className = "clock-status countdown";
      statusEl.innerText = `До начала ${lessonNumber}-го урока осталось ${minutesUntilNext} мин`;
      return;
    }
  }

  // Вариант В: Уроки закончились
  const lastLessonEndOffset = schoolSchedule.lastLesson * (schoolSchedule.lessonDuration + schoolSchedule.breakDuration) - schoolSchedule.breakDuration;
  if (diffMinutes >= lastLessonEndOffset) {
    statusEl.className = "clock-status finished";
    statusEl.innerText = "Уроки закончились! 🎉";
    return;
  }
}

// === ЗАПУСК ТАЙМЕРА ===
// Запускаем один раз сразу при загрузке
updateClock();
// Запускаем каждую секунду (1000 мс)
setInterval(updateClock, 1000);

// --- ОСТАЛЬНОЙ КОД (выбор класса и т.д.) ---
function selectClass(btn, className) {
  const allButtons = document.querySelectorAll('.class-btn');
  allButtons.forEach(button => button.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (typeof loadSchedule === 'function') {
    loadSchedule(className);
  } else if (typeof displaySchedule === 'function') {
    displaySchedule(className);
  } else {
    console.warn('Функция загрузки расписания не найдена, но таймер работает!');
  }
}

function normalizeName(s) {
  let t = String(s || "").toUpperCase().replace(/\s|\u00A0/g, "");
  const map = { "A": "А", "B": "В", "E": "Е", "K": "К", "M": "М", "H": "Н", "O": "О", "P": "Р", "C": "С", "T": "Т", "Y": "У", "X": "Х" };
  return t.split("").map(ch => map[ch] || ch).join("");
}

function displaySchedule(className) {
  const container = document.getElementById("schedule-container");
  if (!container) return;
  container.innerHTML = "<p>Здесь будет расписание для класса " + className + "</p>";
  
  // Сюда позже добавишь логику чтения из Google Sheets
  if (window.scheduleData) {
      console.log("Данные расписания готовы к отображению");
  }
}
// === БАЗА ДАННЫХ РАСПИСАНИЯ (Прямо в коде) ===
const schoolScheduleData = {
  '5А': [
    { day: 'Понедельник', lesson: 1, subject: 'Математика', room: '301' },
    { day: 'Понедельник', lesson: 2, subject: 'Русский язык', room: '302' },
    { day: 'Понедельник', lesson: 3, subject: 'Литература', room: '307' },
    { day: 'Вторник', lesson: 1, subject: 'Английский', room: '205' },
    { day: 'Вторник', lesson: 2, subject: 'Биология', room: '401' }
    // Сюда можно добавить еще уроки для 5А
  ],
  '5Б': [
    { day: 'Понедельник', lesson: 1, subject: 'Русский язык', room: '303' },
    { day: 'Понедельник', lesson: 2, subject: 'Математика', room: '301' },
    { day: 'Понедельник', lesson: 3, subject: 'Физкультура', room: 'Спортзал' }
    // Сюда можно добавить еще уроки для 5Б
  ],
  '5В': [
    { day: 'Понедельник', lesson: 1, subject: 'Литература', room: '307' },
    { day: 'Понедельник', lesson: 2, subject: 'Математика', room: '301' }
  ]
  // Добавь сюда данные для других классов по аналогии
};

// === ФУНКЦИЯ ПОКАЗА РАСПИСАНИЯ ===
function showSchedule(className, btnElement) {
  const container = document.getElementById('schedule-container');
  if (!container) return;

  // 1. Подсветка кнопки
  const allBtns = document.querySelectorAll('.class-btn');
  allBtns.forEach(b => b.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  // 2. Проверка: есть ли данные для этого класса?
  if (!schoolScheduleData[className]) {
    container.innerHTML = '<p style="color: #666;">Для класса ' + className + ' расписание пока не добавлено.</p>';
    return;
  }

  // 3. Генерация таблицы
  let html = '<h3>Расписание для ' + className + '</h3>';
  html += '<table style="width:100%; border-collapse: collapse; margin-top: 15px;">';
  html += '<thead><tr style="background-color: #1a2a4a; color: white;">';
  html += '<th style="padding: 12px; border: 1px solid #ddd;">День</th>';
  html += '<th style="padding: 12px; border: 1px solid #ddd;">Урок</th>';
  html += '<th style="padding: 12px; border: 1px solid #ddd;">Предмет</th>';
  html += '<th style="padding: 12px; border: 1px solid #ddd;">Кабинет</th>';
  html += '</tr></thead><tbody>';

  // Выводим только данные для выбранного класса
  schoolScheduleData[className].forEach(item => {
    html += '<tr style="background-color: #f9f9f9;">';
    html += '<td style="padding: 10px; border: 1px solid #ddd;">' + item.day + '</td>';
    html += '<td style="padding: 10px; border: 1px solid #ddd;">' + item.lesson + '</td>';
    html += '<td style="padding: 10px; border: 1px solid #ddd;">' + item.subject + '</td>';
    html += '<td style="padding: 10px; border: 1px solid #ddd;">' + item.room + '</td>';
    html += '</tr>';
  });

  html += '</tbody></table>';
  
  container.innerHTML = html;
}
