// Функция выбора класса
function selectClass(className) {
    // 1. Убираем класс active у всех кнопок
    const buttons = document.querySelectorAll('.class-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    // 2. Находим нажатую кнопку и добавляем ей класс active (подсветка)
    event.target.classList.add('active');

    // 3. Здесь будет логика загрузки расписания
    // Для примера просто выведем название класса в консоль
    console.log('Выбран класс: ' + className);
    
    // Сюда ты позже вставишь код для загрузки данных из Google Таблицы
    // loadSchedule(className); 
}
