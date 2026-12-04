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
