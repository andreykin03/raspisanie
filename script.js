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
