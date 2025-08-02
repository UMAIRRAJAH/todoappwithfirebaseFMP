import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getDatabase, ref, set, onChildAdded, remove } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
import { getAnalytics, logEvent } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js";

window.addEventListener("DOMContentLoaded", () => {
 const firebaseConfig = {
  apiKey: "AIzaSyBgnfLuUfuHxdED8T2pSLmLksaONI68C-Y",
  authDomain: "quizappwithfirebase-7708c.firebaseapp.com",
  projectId: "quizappwithfirebase-7708c",
  storageBucket: "quizappwithfirebase-7708c.appspot.com",
  messagingSenderId: "690414317015",
  appId: "1:690414317015:web:6dac79609657352c5c2f92",
  measurementId: "G-SRG9BJTX6X"
};
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
  logEvent(analytics, 'app_started');

  const db = getDatabase(app);
  const todoListRef = ref(db, "todoListDb");

  const todoInput = document.getElementById("todo-item");
  const todoTable = document.getElementById("table_body");
  const searchInput = document.getElementById("find-item");
  const clearBtn = document.getElementById("clearbtn");

  let todoArray = [];

  onChildAdded(todoListRef, (data) => {
    const todo = data.val();
    todoArray.push(todo);
    appendTodoToTable(todo);
  });

  function appendTodoToTable(todo) {
    const row = document.createElement("tr");

    const tdText = document.createElement("td");
    tdText.textContent = todo.val;

    const tdEdit = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "btn btn-success";
    editBtn.onclick = () => editTodo(todo.id, row);
    tdEdit.appendChild(editBtn);

    const tdDelete = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "btn btn-danger";
    delBtn.onclick = () => deleteTodo(todo.id, row);
    tdDelete.appendChild(delBtn);

    row.appendChild(tdText);
    row.appendChild(tdEdit);
    row.appendChild(tdDelete);

    todoTable.appendChild(row);
    clearBtn.disabled = false;
  }

  window.addTodo = function () {
    const val = todoInput.value.trim();
    if (!val) return alert("Please enter a todo");

    const id = Date.now().toString();
    const obj = { id, val };

    set(ref(db, `todoListDb/${id}`), obj)
      .then(() => {
        todoInput.value = "";
        logEvent(analytics, 'todo_added', { content: val });
      })
      .catch((err) => alert("Error saving todo: " + err));
  }

  function editTodo(id, row) {
    const firstTd = row.querySelector("td");
    const currentValue = firstTd.textContent;
    const updatedValue = prompt("Enter new todo", currentValue);

    if (updatedValue && updatedValue.trim()) {
      firstTd.textContent = updatedValue.trim();
      set(ref(db, `todoListDb/${id}`), { id, val: updatedValue.trim() });
    } else {
      alert("Edit cancelled or invalid input.");
    }
  }

  function deleteTodo(id, row) {
    if (confirm("Delete this todo?")) {
      remove(ref(db, `todoListDb/${id}`))
        .then(() => row.remove())
        .catch((err) => alert("Error deleting todo: " + err));
    }
  }

  window.clearButton = function () {
    if (confirm("Clear all todos?")) {
      todoTable.innerHTML = "";
      todoArray = [];
      remove(ref(db, `todoListDb`));
      clearBtn.disabled = true;
    }
  }

  window.findItem = function () {
    const searchVal = searchInput.value.trim().toLowerCase();
    if (!searchVal) return alert("Enter a value to search");

    const found = todoArray.some(todo =>
      todo.val.toLowerCase().includes(searchVal)
    );

    alert(found ? `${searchVal} is available.` : `${searchVal} not found.`);
    searchInput.value = "";
  }
});
