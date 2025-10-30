document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addButton = document.getElementById('addButton');
    const taskList = document.getElementById('taskList');
    const filterAllBtn = document.getElementById('filterAll');
    const filterActiveBtn = document.getElementById('filterActive');
    const filterCompletedBtn = document.getElementById('filterCompleted');
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const clearAllBtn = document.getElementById('clearAll');
    const themeSwitcher = document.getElementById('themeSwitcher');
    const dueDateInput = document.getElementById('dueDateInput');
    const toggleDate = document.getElementById('toggleDate');

    // --- THEME LOG ---
    function applyTheme(theme) {
        document.body.classList.toggle('dark-theme', theme === 'dark');
        themeSwitcher.innerHTML = theme === 'dark' ? '☀️' : '🌙';
        localStorage.setItem('theme', theme);
    }

    themeSwitcher.addEventListener('click', () => {
        const currentTheme = localStorage.getItem('theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    // --- DATA HANDLING ---
    function saveTasks() {
        const tasks = [];
        document.querySelectorAll('#taskList li').forEach(li => {
            tasks.push({
                text: li.querySelector('.task-text').textContent,
                completed: li.classList.contains('completed'),
                priority: li.dataset.priority || 'low',
                dueDate: li.dataset.dueDate || ''
            });
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function loadTasks() {
        const tasks = JSON.parse(localStorage.getItem('tasks'));
        if (tasks) {
            tasks.forEach(task => {
                createTaskElement(task.text, task.completed, task.priority, task.dueDate);
            });
        }
    }

    function createTaskElement(taskText, isCompleted, priority = 'low', dueDate = '') {
        const li = document.createElement('li');
        li.setAttribute('draggable', 'true');
        li.dataset.priority = priority;
        li.dataset.dueDate = dueDate;
        li.classList.add(`priority-${priority}`);
        if (isCompleted) {
            li.classList.add('completed');
        }

        const checkbox = document.createElement('span');
        checkbox.classList.add('checkbox');

        const taskSpan = document.createElement('span');
        taskSpan.textContent = taskText;
        taskSpan.classList.add('task-text');

        const dueDateDisplay = document.createElement('div');
        dueDateDisplay.classList.add('due-date-display');
        if (dueDate) {
            const date = new Date(dueDate);
            dueDateDisplay.textContent = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        }

        const taskActions = document.createElement('div');
        taskActions.classList.add('task-actions');

        // Priority Icon (Clickable area for priority)
        const priorityIcon = document.createElement('button');
        priorityIcon.classList.add('priority-icon');
        priorityIcon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>';
        priorityIcon.title = `Priority: ${priority}`;
        priorityIcon.setAttribute('aria-label', `Change priority. Current priority: ${priority}`);
        taskActions.appendChild(priorityIcon);

        // Due Date Icon
        const dueDateIcon = document.createElement('button');
        dueDateIcon.classList.add('due-date-icon');
        dueDateIcon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';
        dueDateIcon.title = 'Set Due Date';
        dueDateIcon.setAttribute('aria-label', 'Set due date');
        taskActions.appendChild(dueDateIcon);

        // Delete Button
        const deleteButton = document.createElement('button');
        deleteButton.classList.add('delete-btn');
        deleteButton.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';
        deleteButton.title = 'Delete Task';
        deleteButton.setAttribute('aria-label', 'Delete task');
        taskActions.appendChild(deleteButton);

        li.appendChild(checkbox);
        li.appendChild(taskSpan);
        li.appendChild(dueDateDisplay);
        li.appendChild(taskActions);
        
        li.classList.add('task-entering');
        taskList.appendChild(li);
        setTimeout(() => li.classList.remove('task-entering'), 10);
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        const dueDate = dueDateInput.value;
        if (taskText === '') {
            alert('Please enter a task.');
            return;
        }
        createTaskElement(taskText, false, 'low', dueDate);
        saveTasks();
        taskInput.value = '';
        dueDateInput.value = '';
        taskInput.focus();
        applyFilter();
        document.querySelector('.date-input-container').classList.remove('visible');
    }

    // --- EVENT LISTENERS ---
    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTask());
    toggleDate.addEventListener('click', () => {
        document.querySelector('.date-input-container').classList.toggle('visible');
    });

    taskList.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;

        if (e.target.classList.contains('checkbox')) {
            li.classList.toggle('completed');
            saveTasks();
            applyFilter();
        } else if (e.target.closest('.delete-btn')) { // Use closest for icon button
            li.classList.add('task-exiting');
            li.addEventListener('animationend', () => {
                taskList.removeChild(li);
                saveTasks();
            });
        } else if (e.target.classList.contains('task-text')) {
            editTask(e.target);
        } else if (e.target.closest('.priority-icon')) { // Click on priority icon
            cyclePriority(li);
        }
    });

    // --- IN-LINE EDITING ---
    function editTask(taskSpan) {
        const li = taskSpan.closest('li');
        const currentText = taskSpan.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.classList.add('edit-input');

        li.replaceChild(input, taskSpan);
        input.focus();

        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                taskSpan.textContent = newText;
                li.replaceChild(taskSpan, input);
            } else {
                taskList.removeChild(li);
            }
            saveTasks();
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => e.key === 'Enter' && saveEdit());
    }
    
    // --- PRIORITY LOGIC ---
    function cyclePriority(li) {
        const priorities = ['low', 'medium', 'high'];
        let currentPriorityIndex = priorities.indexOf(li.dataset.priority);
        li.classList.remove(`priority-${li.dataset.priority}`);
        
        let nextPriorityIndex = (currentPriorityIndex + 1) % priorities.length;
        li.dataset.priority = priorities[nextPriorityIndex];
        li.classList.add(`priority-${li.dataset.priority}`);
        saveTasks();
    }

    // --- DRAG AND DROP ---
    let draggedItem = null;
    taskList.addEventListener('dragstart', e => {
        draggedItem = e.target;
        setTimeout(() => e.target.classList.add('dragging'), 0);
    });
    taskList.addEventListener('dragend', () => {
        if (draggedItem) {
            draggedItem.classList.remove('dragging');
        }
        draggedItem = null;
        saveTasks();
    });
    taskList.addEventListener('dragover', e => {
        e.preventDefault();
        const afterElement = getDragAfterElement(taskList, e.clientY);
        const currentlyDragged = document.querySelector('.dragging');
        if (afterElement == null) {
            taskList.appendChild(currentlyDragged);
        }
        else {
            taskList.insertBefore(currentlyDragged, afterElement);
        }
    });
    taskList.addEventListener('drop', e => {
        e.preventDefault();
        saveTasks();
    });

    // --- DRAG AND DROP (MOBILE) ---
    taskList.addEventListener('touchstart', e => {
        draggedItem = e.target.closest('li');
        if (draggedItem) {
            draggedItem.classList.add('dragging');
        }
    });

    taskList.addEventListener('touchmove', e => {
        if (draggedItem) {
            e.preventDefault();
            const touch = e.touches[0];
            const afterElement = getDragAfterElement(taskList, touch.clientY);
            if (afterElement == null) {
                taskList.appendChild(draggedItem);
            }
            else {
                taskList.insertBefore(draggedItem, afterElement);
            }
        }
    });

    taskList.addEventListener('touchend', () => {
        if (draggedItem) {
            draggedItem.classList.remove('dragging');
            draggedItem = null;
            saveTasks();
        }
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // --- FILTERS AND CONTROLS ---
    let currentFilter = 'all';
    function applyFilter() {
        const tasks = taskList.querySelectorAll('li');
        tasks.forEach(task => {
            switch (currentFilter) {
                case 'active':
                    task.style.display = task.classList.contains('completed') ? 'none' : 'flex';
                    break;
                case 'completed':
                    task.style.display = task.classList.contains('completed') ? 'flex' : 'none';
                    break;
                default: // 'all'
                    task.style.display = 'flex';
                    break;
            }
        });
    }

    filterAllBtn.addEventListener('click', () => {
        currentFilter = 'all';
        filterAllBtn.classList.add('active');
        filterActiveBtn.classList.remove('active');
        filterCompletedBtn.classList.remove('active');
        applyFilter();
    });

    filterActiveBtn.addEventListener('click', () => {
        currentFilter = 'active';
        filterAllBtn.classList.remove('active');
        filterActiveBtn.classList.add('active');
        filterCompletedBtn.classList.remove('active');
        applyFilter();
    });

    filterCompletedBtn.addEventListener('click', () => {
        currentFilter = 'completed';
        filterAllBtn.classList.remove('active');
        filterActiveBtn.classList.remove('active');
        filterCompletedBtn.classList.add('active');
        applyFilter();
    });

    clearCompletedBtn.addEventListener('click', () => {
        const completedTasks = taskList.querySelectorAll('li.completed');
        const promises = Array.from(completedTasks).map(task => {
            return new Promise(resolve => {
                task.classList.add('task-exiting');
                task.addEventListener('animationend', resolve, { once: true });
            });
        });

        Promise.all(promises).then(() => {
            completedTasks.forEach(task => taskList.removeChild(task));
            saveTasks();
        });
    });

    clearAllBtn.addEventListener('click', () => {
        const allTasks = taskList.querySelectorAll('li');
        const promises = Array.from(allTasks).map(task => {
            return new Promise(resolve => {
                task.classList.add('task-exiting');
                task.addEventListener('animationend', resolve, { once: true });
            });
        });

        Promise.all(promises).then(() => {
            taskList.innerHTML = '';
            localStorage.setItem('tasks', '[]');
        });
    });

    // Initial Load
    const savedTheme = localStorage.getItem('theme') || 'dark';
    applyTheme(savedTheme);
    loadTasks();
    applyFilter();
});