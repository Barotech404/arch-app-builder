// کلاس اصلی برای مدیریت کارها
class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.currentCategory = 'all';
        this.editingTaskId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
    }

    // مقداردهی اولیه عناصر DOM
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.categorySelect = document.getElementById('categorySelect');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksContainer = document.getElementById('tasksContainer');
        this.emptyState = document.getElementById('emptyState');
        this.searchInput = document.getElementById('searchInput');
        this.categoryFilter = document.getElementById('categoryFilter');
        
        // آمار
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.pendingTasksEl = document.getElementById('pendingTasks');
        
        // دکمه‌های فیلتر
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        // Modal
        this.editModal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editCategorySelect = document.getElementById('editCategorySelect');
        this.editPrioritySelect = document.getElementById('editPrioritySelect');
        this.saveEditBtn = document.getElementById('saveEditBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        this.closeModal = document.getElementById('closeModal');
    }

    // اتصال رویدادها
    bindEvents() {
        // افزودن کار جدید
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // فیلترها
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        this.categoryFilter.addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
            this.renderTasks();
        });

        // جستجو
        this.searchInput.addEventListener('input', () => this.renderTasks());

        // Modal
        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.cancelEditBtn.addEventListener('click', () => this.closeEditModal());
        this.closeModal.addEventListener('click', () => this.closeEditModal());
        
        // بستن modal با کلیک خارج از آن
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeEditModal();
        });

        // بستن modal با ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.editModal.style.display === 'block') {
                this.closeEditModal();
            }
        });
    }

    // افزودن کار جدید
    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) {
            this.showNotification('لطفاً متن کار را وارد کنید!', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            category: this.categorySelect.value,
            priority: this.prioritySelect.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        // پاک کردن فرم
        this.taskInput.value = '';
        this.categorySelect.value = 'personal';
        this.prioritySelect.value = 'medium';
        
        this.showNotification('کار با موفقیت اضافه شد!', 'success');
        
        // فوکوس روی input
        this.taskInput.focus();
    }

    // تغییر وضعیت کار (انجام شده/نشده)
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const status = task.completed ? 'انجام شد' : 'به حالت انتظار برگشت';
            this.showNotification(`کار ${status}!`, 'success');
        }
    }

    // حذف کار
    deleteTask(id) {
        if (confirm('آیا مطمئن هستید که می‌خواهید این کار را حذف کنید؟')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification('کار حذف شد!', 'success');
        }
    }

    // باز کردن modal ویرایش
    openEditModal(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editingTaskId = id;
            this.editTaskInput.value = task.text;
            this.editCategorySelect.value = task.category;
            this.editPrioritySelect.value = task.priority;
            this.editModal.style.display = 'block';
            this.editTaskInput.focus();
        }
    }

    // بستن modal ویرایش
    closeEditModal() {
        this.editModal.style.display = 'none';
        this.editingTaskId = null;
    }

    // ذخیره ویرایش
    saveEdit() {
        const text = this.editTaskInput.value.trim();
        if (!text) {
            this.showNotification('لطفاً متن کار را وارد کنید!', 'error');
            return;
        }

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            task.text = text;
            task.category = this.editCategorySelect.value;
            task.priority = this.editPrioritySelect.value;
            
            this.saveTasks();
            this.renderTasks();
            this.closeEditModal();
            this.showNotification('کار با موفقیت ویرایش شد!', 'success');
        }
    }

    // تنظیم فیلتر
    setFilter(filter) {
        this.currentFilter = filter;
        
        // به‌روزرسانی دکمه‌های فیلتر
        this.filterBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        this.renderTasks();
    }

    // فیلتر کردن کارها
    getFilteredTasks() {
        let filteredTasks = [...this.tasks];

        // فیلتر بر اساس وضعیت
        if (this.currentFilter === 'completed') {
            filteredTasks = filteredTasks.filter(task => task.completed);
        } else if (this.currentFilter === 'pending') {
            filteredTasks = filteredTasks.filter(task => !task.completed);
        }

        // فیلتر بر اساس دسته‌بندی
        if (this.currentCategory !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === this.currentCategory);
        }

        // فیلتر بر اساس جستجو
        const searchTerm = this.searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            filteredTasks = filteredTasks.filter(task => 
                task.text.toLowerCase().includes(searchTerm)
            );
        }

        return filteredTasks;
    }

    // نمایش کارها
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            this.tasksContainer.style.display = 'none';
            this.emptyState.style.display = 'block';
        } else {
            this.tasksContainer.style.display = 'block';
            this.emptyState.style.display = 'none';
            
            this.tasksContainer.innerHTML = filteredTasks.map(task => this.createTaskElement(task)).join('');
        }
    }

    // ایجاد عنصر کار
    createTaskElement(task) {
        const categoryLabels = {
            personal: 'شخصی',
            work: 'کاری',
            health: 'سلامتی',
            education: 'آموزشی',
            other: 'سایر'
        };

        const priorityLabels = {
            high: 'زیاد',
            medium: 'متوسط',
            low: 'کم'
        };

        const createdDate = new Date(task.createdAt).toLocaleDateString('fa-IR');

        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-header">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-actions">
                        <button class="task-btn complete-btn" onclick="todoApp.toggleTask(${task.id})" title="${task.completed ? 'برگرداندن به حالت انتظار' : 'علامت‌گذاری به عنوان انجام شده'}">
                            <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                        </button>
                        <button class="task-btn edit-btn" onclick="todoApp.openEditModal(${task.id})" title="ویرایش">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="task-btn delete-btn" onclick="todoApp.deleteTask(${task.id})" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="task-meta">
                    <div>
                        <span class="task-category category-${task.category}">${categoryLabels[task.category]}</span>
                        <span class="task-priority priority-${task.priority}">${priorityLabels[task.priority]}</span>
                    </div>
                    <div class="task-date">${createdDate}</div>
                </div>
            </div>
        `;
    }

    // به‌روزرسانی آمار
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.pendingTasksEl.textContent = pending;
    }

    // ذخیره کارها در localStorage
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    // نمایش اعلان
    showNotification(message, type = 'info') {
        // ایجاد عنصر اعلان
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // استایل اعلان
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '12px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            transform: 'translateX(400px)',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
        });

        // رنگ بر اساس نوع
        const colors = {
            success: '#48bb78',
            error: '#f56565',
            info: '#4299e1'
        };
        notification.style.background = colors[type] || colors.info;

        document.body.appendChild(notification);

        // انیمیشن ورود
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // حذف خودکار بعد از 3 ثانیه
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Escape کردن HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // پاک کردن همه کارهای انجام شده
    clearCompleted() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        if (completedCount === 0) {
            this.showNotification('هیچ کار انجام شده‌ای برای حذف وجود ندارد!', 'info');
            return;
        }

        if (confirm(`آیا مطمئن هستید که می‌خواهید ${completedCount} کار انجام شده را حذف کنید؟`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification(`${completedCount} کار انجام شده حذف شد!`, 'success');
        }
    }

    // صادر کردن کارها به فایل JSON
    exportTasks() {
        if (this.tasks.length === 0) {
            this.showNotification('هیچ کاری برای صادر کردن وجود ندارد!', 'info');
            return;
        }

        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `tasks-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('کارها با موفقیت صادر شد!', 'success');
    }

    // وارد کردن کارها از فایل JSON
    importTasks() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedTasks = JSON.parse(e.target.result);
                    if (Array.isArray(importedTasks)) {
                        if (confirm(`آیا می‌خواهید ${importedTasks.length} کار را وارد کنید؟ (کارهای فعلی حذف خواهند شد)`)) {
                            this.tasks = importedTasks;
                            this.saveTasks();
                            this.renderTasks();
                            this.updateStats();
                            this.showNotification(`${importedTasks.length} کار با موفقیت وارد شد!`, 'success');
                        }
                    } else {
                        throw new Error('فرمت فایل نامعتبر است');
                    }
                } catch (error) {
                    this.showNotification('خطا در خواندن فایل!', 'error');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }
}

// راه‌اندازی برنامه
let todoApp;

document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
    
    // اضافه کردن دکمه‌های اضافی به header
    addExtraButtons();
});

// اضافه کردن دکمه‌های اضافی
function addExtraButtons() {
    const headerContent = document.querySelector('.header-content');
    const extraButtons = document.createElement('div');
    extraButtons.className = 'extra-buttons';
    extraButtons.innerHTML = `
        <button onclick="todoApp.clearCompleted()" class="extra-btn" title="حذف کارهای انجام شده">
            <i class="fas fa-broom"></i>
        </button>
        <button onclick="todoApp.exportTasks()" class="extra-btn" title="صادر کردن کارها">
            <i class="fas fa-download"></i>
        </button>
        <button onclick="todoApp.importTasks()" class="extra-btn" title="وارد کردن کارها">
            <i class="fas fa-upload"></i>
        </button>
    `;
    
    headerContent.appendChild(extraButtons);
}

// استایل دکمه‌های اضافی
const extraButtonsStyle = document.createElement('style');
extraButtonsStyle.textContent = `
    .extra-buttons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
    }
    
    .extra-btn {
        width: 45px;
        height: 45px;
        border: none;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.2);
        color: #4a5568;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
    }
    
    .extra-btn:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: translateY(-2px);
        color: #2d3748;
    }
    
    .notification {
        font-family: 'Vazir', 'Tahoma', sans-serif;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    @media (max-width: 768px) {
        .extra-buttons {
            justify-content: center;
            width: 100%;
            margin-top: 15px;
        }
    }
`;

document.head.appendChild(extraButtonsStyle);