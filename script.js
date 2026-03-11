// --- STATE MANAGEMENT ---
let tasks = JSON.parse(localStorage.getItem('kanban_tasks')) || [];
let currentFilter = 'all'; // all, active, completed

// --- DOM ELEMENTS ---
const board = document.getElementById('board');
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const filterSelect = document.getElementById('filter-tasks');

// Modal Inputs
const taskIdInput = document.getElementById('task-id');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const taskPriorityInput = document.getElementById('task-priority');
const taskDateInput = document.getElementById('task-date');

// --- INITIALIZATION ---
function init() {
    renderBoard();
    setupEventListeners();
}

// --- CORE LOGIC & DOM MANIPULATION ---
function renderBoard() {
    // Clear current columns
    document.getElementById('todo-list').innerHTML = '';
    document.getElementById('in-progress-list').innerHTML = '';
    document.getElementById('done-list').innerHTML = '';

    let counters = { 'todo': 0, 'in-progress': 0, 'done': 0 };

    tasks.forEach(task => {
        // Apply Filters
        if (currentFilter === 'active' && task.status === 'done') return;
        if (currentFilter === 'completed' && task.status !== 'done') return;

        const taskElement = createTaskElement(task);
        document.getElementById(`${task.status}-list`).appendChild(taskElement);
        counters[task.status]++;
    });

    // Update counters
    document.getElementById('todo-count').textContent = counters['todo'];
    document.getElementById('in-progress-count').textContent = counters['in-progress'];
    document.getElementById('done-count').textContent = counters['done'];
}

function createTaskElement(task) {
    const div = document.createElement('div');
    div.classList.add('task-card');
    div.setAttribute('draggable', 'true');
    div.dataset.id = task.id;

    const dateString = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date';

    div.innerHTML = `
        <div class="task-header">
            <span class="badge ${task.priority}">${task.priority}</span>
            <div class="task-actions">
                <button class="icon-btn edit-btn" title="Edit">✏️</button>
                <button class="icon-btn delete-btn" title="Delete">🗑️</button>
            </div>
        </div>
        <div class="task-title">${task.title}</div>
        <div class="task-desc">${task.desc}</div>
        <div class="task-meta">
            <span class="due-date">📅 ${dateString}</span>
        </div>
    `;

    // Setup Drag API Event Listeners for the specific card
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragend', handleDragEnd);

    return div;
}

// --- LOCAL STORAGE ---
function saveTasks() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
    renderBoard();
}

// --- EVENT DELEGATION & LISTENERS ---
function setupEventListeners() {
    // Top Controls
    document.getElementById('open-modal-btn').addEventListener('click', openModal);
    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    filterSelect.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderBoard();
    });

    // Form Submission
    taskForm.addEventListener('submit', handleTaskSubmit);

    // Event Delegation for Edit/Delete buttons on the board
    board.addEventListener('click', (e) => {
        const card = e.target.closest('.task-card');
        if (!card) return;
        const id = card.dataset.id;

        if (e.target.closest('.delete-btn')) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
        } else if (e.target.closest('.edit-btn')) {
            const task = tasks.find(t => t.id === id);
            openModal(task);
        }
    });

    // Drag & Drop API for Columns
    const columns = document.querySelectorAll('.column');
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('dragleave', handleDragLeave);
        column.addEventListener('drop', handleDrop);
    });
}

// --- MODAL & FORM LOGIC ---
function openModal(taskToEdit = null) {
    taskForm.reset();
    document.getElementById('modal-title').textContent = taskToEdit.id ? 'Edit Task' : 'Add New Task';
    
    if (taskToEdit.id) {
        taskIdInput.value = taskToEdit.id;
        taskTitleInput.value = taskToEdit.title;
        taskDescInput.value = taskToEdit.desc;
        taskPriorityInput.value = taskToEdit.priority;
        taskDateInput.value = taskToEdit.dueDate;
    } else {
        taskIdInput.value = '';
    }
    taskModal.showModal();
}

function closeModal() {
    taskModal.close();
}

function handleTaskSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        id: taskIdInput.value || Date.now().toString(), // Generate new ID if empty
        title: taskTitleInput.value,
        desc: taskDescInput.value,
        priority: taskPriorityInput.value,
        dueDate: taskDateInput.value,
        status: 'todo' // Default status for new tasks
    };

    if (taskIdInput.value) {
        // Update existing task
        const index = tasks.findIndex(t => t.id === taskData.id);
        // Retain existing status when editing
        taskData.status = tasks[index].status; 
        tasks[index] = taskData;
    } else {
        // Add new task
        tasks.push(taskData);
    }

    saveTasks();
    closeModal();
}

// --- DRAG AND DROP API ---
function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    document.querySelectorAll('.column').forEach(col => col.classList.remove('drag-over'));
}

function handleDragOver(e) {
    e.preventDefault(); // Necessary to allow dropping
    const column = e.target.closest('.column');
    if(column) column.classList.add('drag-over');
}

function handleDragLeave(e) {
    const column = e.target.closest('.column');
    if(column) column.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const column = e.target.closest('.column');
    if (!column) return;

    column.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    const newStatus = column.dataset.status;

    // Update state
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].status = newStatus;
        saveTasks();
    }
}

// Start App
init();