// Ссылка на веб-приложение Google Apps Script
const API_URL = "https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec";

// Данные расписания
let scheduleData = [];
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

// Показ расписания на странице
function displaySchedule(className) {
  const container = document.getElementById("schedule-container");
  if (!container) {
    console.error("Не найден контейнер schedule-container");
    return;
  }

  container.innerHTML = "";

  if (!scheduleData || scheduleData.length === 0) {
    container.innerHTML = "<p>Данные ещё не загрузились или таблица пуста.</p>";
    return;
  }

  // Ищем строки, где колонка "Класс" совпадает с выбранным классом
  const rows = scheduleData.filter(row => {
    const value = row["Класс"] || row["Классы"] || row["class"] || "";
    return String(value).trim().toUpperCase() === String(className).trim().toUpperCase();
  });

  if (rows.length === 0) {
    container.innerHTML = "<p>Для класса " + className + " расписание не найдено.</p>";
    return;
  }

  const table = document.createElement("table");

  // Заголовки — из первой найденной строки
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

// Функция выбора класса
function selectClass(className) {
  // Убираем подсветку у всех кнопок
  const buttons = document.querySelectorAll(".class-btn");
  buttons.forEach(btn => btn.classList.remove("active"));

  // Подсвечиваем нажатую
  event.target.classList.add("active");

  // Показываем расписание
  displaySchedule(className);
}

// Загружаем данные при открытии сайта
document.addEventListener("DOMContentLoaded", loadSchedule);
