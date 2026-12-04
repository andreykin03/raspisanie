// Ссылка на веб-приложение Google Apps Script
const API_URL = "https://script.google.com/macros/s/AKfycbwqeSjJKJLNYC0gWSlF-qC1AZfudXWQkIFD7iD4CQaZu2Z5J194SVtGeqFqG19E5QVM/exec";

let scheduleData = [];
let scheduleHeaders = [];
let currentClass = "5А";

// Загружаем данные из Google Таблицы
async function loadSchedule() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Ошибка сети: " + response.status);
    scheduleData = await response.json();

    // Заголовки таблицы — ключи первой строки (там названия классов)
    if (scheduleData.length > 0) {
      scheduleHeaders = Object.keys(scheduleData[0]);
    }
    console.log("Данные получены:", scheduleData);
    displaySchedule(currentClass);
  } catch (error) {
    console.error("Ошибка загрузки расписания:", error);
  }
}
// Сравниваем названия без пробелов и без учёта регистра:
// кнопка "5А" и столбец "5 А" — это один класс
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

  if (!scheduleData || scheduleData.length === 0) {
    container.innerHTML = "<p>Данные ещё не загрузились или таблица пуста.</p>";
    return;
  }

  // Находим ВСЕ столбцы, чьё название совпадает с выбранным классом
  const colKeys = scheduleHeaders.filter(h => normalizeName(h) === normalizeName(className));

    if (colKeys.length === 0) {
    const available = scheduleHeaders.filter(h => h && String(h).trim() !== "").join(", ");
    container.innerHTML = "<p>Для класса " + className + " расписание не найдено." +
      "<br>Столбцы в таблице: " + (available || "нет заголовков") + "</p>";
    return;
  }
  const firstCol = scheduleHeaders[0]; // первая колонка — обычно номер урока или время

  const table = document.createElement("table");

  // Шапка таблицы
  const headRow = document.createElement("tr");
  const th1 = document.createElement("th");
  th1.textContent = (firstCol && firstCol.trim() !== "") ? firstCol : "Урок";
  headRow.appendChild(th1);
  colKeys.forEach(col => {
    const th = document.createElement("th");
    th.textContent = (col && col.trim() !== "") ? col : className;
    headRow.appendChild(th);
  });
  table.appendChild(headRow);

  // Строки расписания
  scheduleData.forEach(row => {
    // Строка интересна, если хоть в одном из столбцов класса есть предмет
    const hasValue = colKeys.some(col => row[col] !== undefined && String(row[col]).trim() !== "");
    if (!hasValue) return;

    const tr = document.createElement("tr");
    const td1 = document.createElement("td");
    td1.textContent = (row[firstCol] !== undefined) ? row[firstCol] : "";
    tr.appendChild(td1);
    colKeys.forEach(col => {
      const td = document.createElement("td");
      td.textContent = (row[col] !== undefined) ? row[col] : "";
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });

  container.appendChild(table);
}

// Функция выбора класса
function selectClass(className) {
  const buttons = document.querySelectorAll(".class-btn");
  buttons.forEach(btn => btn.classList.remove("active"));
  event.target.classList.add("active");
  currentClass = className;
  displaySchedule(className);
}

// Загружаем данные при открытии сайта
document.addEventListener("DOMContentLoaded", loadSchedule);
