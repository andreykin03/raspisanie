https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec
const API_URL = "https://script.google.com/macros/s/ПОСТАВЬ_СВОЙ_КОД/exec";

// Данные расписания (заполнятся после загрузки)
var scheduleData;

// Загружаем данные из Google Таблицы
async function loadSchedule() {
  try {
    const response = await fetch(API_URL);
    scheduleData = await response.json();
    console.log("Данные получены:", scheduleData);
  } catch (error) {
    console.error("Ошибка загрузки расписания:", error);
  }
}

// Функция выбора класса
function selectClass(className) {
  // 1. Убираем класс active у всех кнопок
  const buttons = document.querySelectorAll(".class-btn");
  buttons.forEach(btn => btn.classList.remove("active"));

  // 2. Подсвечиваем нажатую кнопку
  event.target.classList.add("active");

  // 3. Показываем расписание выбранного класса
  displaySchedule(className);
}

// Показ расписания на странице
function displaySchedule(className) {
  const container = document.getElementById("schedule-container");

  if (!container) {
    console.error("Не найден контейнер с id 'schedule-container'");
    return;
  }

  container.innerHTML = "";

  if (!scheduleData || scheduleData.length === 0) {
    container.innerHTML = "<p>Данные ещё не загрузились. Обнови страницу через пару секунд.</p>";
    return;
  }

  const rows = scheduleData.filter(row => row["Класс"] === className);

  if (rows.length === 0) {
    container.innerHTML = "<p>Для класса " + className + " расписание не найдено</p>";
    return;
  }

  const table = document.createElement("table");

  // Заголовки таблицы — из первой строки данных
  const headers = Object.keys(rows[0]);
  const headRow = document.createElement("tr");
  headers.forEach(h => {
    const th = document.createElement("th");
    th.textContent = h;
    headRow.appendChild(th);
  });
  table.appendChild(headRow);

  // Строки расписания
  rows.forEach(row => {
    const tr = document.createElement("tr");
    headers.forEach(h => {
      const td = document.createElement("td");
      td.textContent = row[h];
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });

  container.appendChild(table);
}

// Загружаем данные сразу при открытии сайта
loadSchedule();
