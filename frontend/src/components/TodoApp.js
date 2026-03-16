import React, { useState, useEffect } from "react";
import "../index.css"; // חשוב: מוודא ש-CSS נטען

export default function TodoApp() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/tasks")
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(err => console.error(err));
  }, []);

  const addTask = () => {
    if (!newTask.trim()) return;
    fetch("http://127.0.0.1:5000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask })
    })
      .then(res => res.json())
      .then(task => setTasks([...tasks, task]))
      .catch(err => console.error(err));
    setNewTask("");
  };

  const toggleDone = (id) => {
    fetch(`http://127.0.0.1:5000/api/tasks/${id}`, { method: "PUT" })
      .then(res => res.json())
      .then(updated => setTasks(tasks.map(t => t.id === id ? updated : t)))
      .catch(err => console.error(err));
  };

  const deleteTask = (id) => {
    fetch(`http://127.0.0.1:5000/api/tasks/${id}`, { method: "DELETE" })
      .then(res => {
        if (res.status === 200) setTasks(tasks.filter(t => t.id !== id));
      });
  };

  return (
    <div className="container">
      <h1>Todo App</h1>
      <div>
        <input
          type="text"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          placeholder="Add a new task"
        />
        <button onClick={addTask}>Add</button>
      </div>
      <ul>
        {tasks.map(t => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleDone(t.id)}
              />
              {t.title}
            </div>
            <button className="delete-btn" onClick={() => deleteTask(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}