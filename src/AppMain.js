// AppMain.js - приложение для отслеживания дедлайнов
import React, { useState, useEffect } from 'react';
import './AppStyles.css';

const AppMain = () => {
  // Состояния приложения
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [filter, setFilter] = useState('all');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Загрузка сохранённых заданий
  useEffect(() => {
    const saved = localStorage.getItem('deadline_tasks');
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  // Сохранение заданий
  useEffect(() => {
    localStorage.setItem('deadline_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Обновление текущей даты
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Форматирование даты
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Проверка просрочки
  const isOverdue = (deadlineDate) => {
    const deadline = new Date(deadlineDate);
    const today = new Date(currentDate);
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  // Проверка текущей недели
  const isCurrentWeek = (deadlineDate) => {
    const deadline = new Date(deadlineDate);
    const today = new Date(currentDate);
    const startOfWeek = new Date(today);
    const day = today.getDay();
    const diff = day === 0 ? 6 : day - 1;
    startOfWeek.setDate(today.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const deadlineOnly = new Date(deadline);
    deadlineOnly.setHours(0, 0, 0, 0);
    
    return deadlineOnly >= startOfWeek && deadlineOnly <= endOfWeek;
  };

  // Добавление задания
  const addTask = (e) => {
    e.preventDefault();
    if (!taskName.trim()) {
      alert('Введите название задания');
      return;
    }
    if (!taskDeadline) {
      alert('Выберите дату дедлайна');
      return;
    }
    
    const newTask = {
      id: Date.now(),
      name: taskName.trim(),
      deadline: taskDeadline
    };
    
    setTasks([...tasks, newTask]);
    setTaskName('');
    setTaskDeadline('');
  };

  // Удаление задания
  const deleteTask = (id) => {
    if (window.confirm('Удалить задание?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  // Фильтрация заданий
  const getFilteredTasks = () => {
    switch(filter) {
      case 'week':
        return tasks.filter(t => isCurrentWeek(t.deadline) && !isOverdue(t.deadline));
      case 'overdue':
        return tasks.filter(t => isOverdue(t.deadline));
      default:
        return tasks;
    }
  };

  // Сортировка по дате
  const sortedTasks = [...getFilteredTasks()].sort((a, b) => 
    new Date(a.deadline) - new Date(b.deadline)
  );

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>📅 Трекер дедлайнов</h1>
          <div className="current-date">
            📍 {formatDate(currentDate)}
          </div>
        </div>

        <form onSubmit={addTask} className="add-form">
          <input
            type="text"
            placeholder="Название задания"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />
          <input
            type="date"
            value={taskDeadline}
            onChange={(e) => setTaskDeadline(e.target.value)}
          />
          <button type="submit">+ Добавить</button>
        </form>

        <div className="filters">
          <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>
            Все задания
          </button>
          <button onClick={() => setFilter('week')} className={filter === 'week' ? 'active' : ''}>
            Текущая неделя
          </button>
          <button onClick={() => setFilter('overdue')} className={filter === 'overdue' ? 'active' : ''}>
            Просроченные
          </button>
        </div>

        <div className="task-count">Найдено заданий: {sortedTasks.length}</div>

        <div className="tasks-list">
          {sortedTasks.length === 0 ? (
            <div className="empty">📭 Нет заданий</div>
          ) : (
            sortedTasks.map(task => (
              <div key={task.id} className={`task ${isOverdue(task.deadline) ? 'overdue' : ''}`}>
                <div>
                  <h3>{task.name}</h3>
                  <small>⏰ Дедлайн: {formatDate(task.deadline)}</small>
                  {isOverdue(task.deadline) && <span className="badge overdue-badge">ПРОСРОЧЕНО</span>}
                  {!isOverdue(task.deadline) && isCurrentWeek(task.deadline) && 
                    <span className="badge week-badge">На этой неделе</span>
                  }
                </div>
                <button onClick={() => deleteTask(task.id)} className="delete">✕</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AppMain;