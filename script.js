let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";
let editingId = null;
const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");
const search = document.getElementById("search");

function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function toast(msg) {
    const t = document.getElementById("toast");
    t.innerText = msg;
    t.classList.add("show");
    setTimeout(() => {
        t.classList.remove("show");
    }, 2000);
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({
        id: Date.now(),
        text,
        completed: false,
        priority: priority.value,
        date: dueDate.value
    });

    taskInput.value = "";
    dueDate.value = "";
    save();
    render();
    toast("Task added");
}

function render() {
    const list = document.getElementById("taskList");
    const keyword = search.value.toLowerCase();
    list.innerHTML = "";
    let remaining = 0;
    tasks
        .filter(t => {
            if (filter === "active") return !t.completed;
            if (filter === "completed") return t.completed;
            return true;
        })
        .filter(t => t.text.toLowerCase().includes(keyword))
        .forEach(t => {

            if (!t.completed) remaining++;
            const li = document.createElement("li");
            if (editingId === t.id) {
                li.innerHTML = `
                    <input id="edit-${t.id}" value="${t.text}" onkeydown="handleEditKey(event, ${t.id})"/>

                    <div>
                        <button class="icon-btn" onclick="saveEdit(${t.id})">✔</button>
                        <button class="icon-btn" onclick="cancelEdit()">✖</button>
                    </div>
                `;
            } else {
                li.innerHTML = `
                    <div onclick="toggleTask(${t.id})">
                        ${t.text}
                        <span class="badge ${t.priority}">${t.priority}</span>
                    </div>

                    <div>
                        <button class="icon-btn" onclick="startEdit(${t.id})">✏</button>
                        <button class="icon-btn" onclick="deleteTask(${t.id})">🗑</button>
                    </div>
                `;
            }
            if (t.completed) li.classList.add("completed");
            list.appendChild(li);
        });
    document.getElementById("taskCount").innerText =
        `${remaining} tasks left`;
}

function toggleTask(id) {
    tasks = tasks.map(t =>
        t.id === id ? { ...t, completed: !t.completed } : t
    );

    save();
    render();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);

    save();
    render();
    toast("Deleted ❌");
}

function startEdit(id) {
    editingId = id;
    render();
    setTimeout(() => {
        const input = document.getElementById(`edit-${id}`);
        if (input) input.focus();
    }, 50);
}

function saveEdit(id) {
    const input = document.getElementById(`edit-${id}`);
    const value = input.value.trim();
    if (value) {
        tasks = tasks.map(t =>
            t.id === id ? { ...t, text: value } : t
        );

        save();
        toast("Updated ✏️");
    }

    editingId = null;
    render();
}

function cancelEdit() {
    editingId = null;
    render();
}

function handleEditKey(e, id) {
    if (e.key === "Enter") saveEdit(id);
    if (e.key === "Escape") cancelEdit();
}

function setFilter(f) {
    filter = f;
    render();
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");
    if(document.body.classList.contains("dark")){
        document.getElementById("themeToggle").innerText = "☀️";
    }
    else{
        document.getElementById("themeToggle").innerText = "🌙";
    }
}

search.addEventListener("input", render);

render();