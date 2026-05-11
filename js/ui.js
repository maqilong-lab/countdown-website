/**
 * 用户界面交互模块
 * 负责处理所有UI相关的操作和DOM操作
 */

/**
 * UI管理器类
 * 封装所有用户界面相关的操作
 */
class UIManager {
    /**
     * 构造函数
     */
    constructor() {
        // DOM元素缓存
        this.elements = {
            // 主要容器
            eventsContainer: null,
            emptyState: null,
            eventsCount: null,

            // 模态框相关
            eventModal: null,
            deleteModal: null,
            modalOverlay: null,

            // 表单相关
            eventForm: null,
            eventTitle: null,
            eventDate: null,
            eventCategory: null,
            eventDescription: null,
            charCount: null,

            // 按钮相关
            addEventBtn: null,
            addEventEmptyBtn: null,
            modalCloseBtn: null,
            cancelBtn: null,
            saveBtn: null,
            deleteConfirmBtn: null,

            // 筛选相关
            categoryFilter: null,
            filterButtons: null,

            // 消息提示
            toastContainer: null
        };

        // 状态管理
        this.state = {
            currentFilter: 'all',
            editingEventId: null,
            deleteEventId: null,
            isModalOpen: false
        };

        // 初始化
        this.initializeElements();
        this.bindGlobalEvents();
    }

    /**
     * 初始化DOM元素引用
     */
    initializeElements() {
        // 主要容器
        this.elements.eventsContainer = document.getElementById('eventsContainer');
        this.elements.emptyState = document.getElementById('emptyState');
        this.elements.eventsCount = document.getElementById('eventsCount');
        this.elements.countNumber = document.getElementById('countNumber');

        // 模态框相关
        this.elements.eventModal = document.getElementById('eventModal');
        this.elements.deleteModal = document.getElementById('deleteModal');

        // 表单相关
        this.elements.eventForm = document.getElementById('eventForm');
        this.elements.eventTitle = document.getElementById('eventTitle');
        this.elements.eventDate = document.getElementById('eventDate');
        this.elements.eventCategory = document.getElementById('eventCategory');
        this.elements.eventDescription = document.getElementById('eventDescription');
        this.elements.charCount = document.getElementById('charCount');

        // 按钮相关
        this.elements.addEventBtn = document.getElementById('addEventBtn');
        this.elements.addEventEmptyBtn = document.getElementById('addEventEmptyBtn');
        this.elements.modalCloseBtn = document.getElementById('modalCloseBtn');
        this.elements.cancelBtn = document.getElementById('cancelBtn');
        this.elements.saveBtn = document.getElementById('saveBtn');
        this.elements.deleteConfirmBtn = document.getElementById('deleteConfirmBtn');

        // 筛选相关
        this.elements.categoryFilter = document.getElementById('categoryFilter');

        // 消息提示
        this.elements.toastContainer = document.getElementById('toastContainer');

        console.log('UI元素初始化完成');
    }

    /**
     * 绑定全局事件
     */
    bindGlobalEvents() {
        // 表单字符计数
        if (this.elements.eventDescription) {
            this.elements.eventDescription.addEventListener('input', this.updateCharCount.bind(this));
        }

        // 点击外部关闭模态框
        document.addEventListener('click', this.handleDocumentClick.bind(this));

        // ESC键关闭模态框
        document.addEventListener('keydown', this.handleKeyDown.bind(this));

        console.log('全局事件绑定完成');
    }

    /**
     * 显示事件列表
     * @param {Array} events - 事件数组
     * @param {string} filter - 当前筛选分类
     */
    displayEvents(events, filter = 'all') {
        if (!this.elements.eventsContainer) {
            console.error('事件容器元素未找到');
            return;
        }

        this.state.currentFilter = filter;

        // 过滤事件
        const filteredEvents = filter === 'all' ? events : events.filter(event => event.category === filter);

        // 更新事件计数
        this.updateEventsCount(filteredEvents.length);

        if (filteredEvents.length === 0) {
            this.showEmptyState();
            return;
        }

        // 隐藏空状态，显示事件网格
        this.hideEmptyState();

        // 生成事件HTML
        const eventsHTML = this.generateEventsHTML(filteredEvents);

        // 更新DOM
        this.elements.eventsContainer.innerHTML = `
            <div class="events-grid">
                ${eventsHTML}
            </div>
        `;

        // 绑定事件卡片的事件
        this.bindEventCardActions();

        console.log(`显示 ${filteredEvents.length} 个事件 (筛选: ${filter})`);
    }

    /**
     * 生成事件HTML
     * @param {Array} events - 事件数组
     * @returns {string} HTML字符串
     */
    generateEventsHTML(events) {
        return events.map(event => {
            // 计算倒计时
            const countdown = window.countdownCalculator ?
                window.countdownCalculator.calculate(event.date) :
                { countdown: { days: 0, hours: 0, minutes: 0 }, isPast: false };

            const formattedCountdown = window.countdownCalculator ?
                window.countdownCalculator.formatCountdown(countdown, 'default') :
                { primary: '0', secondary: '天', className: 'countdown-future', isSpecial: false };

            // 获取日期信息
            const dateInfo = window.countdownCalculator ?
                window.countdownCalculator.getDateInfo(event.date) :
                { formatted: { medium: event.date }, weekday: '未知' };

            return `
                <div class="event-card ${event.category}" data-event-id="${event.id}">
                    <div class="event-header">
                        <h3 class="event-title">${this.escapeHtml(event.title)}</h3>
                        <div class="event-actions">
                            <button class="event-action-btn edit-btn" data-action="edit" title="编辑">
                                ✏️
                            </button>
                            <button class="event-action-btn delete-btn" data-action="delete" title="删除">
                                🗑️
                            </button>
                        </div>
                    </div>

                    <div class="event-category ${event.category}">
                        ${this.getCategoryEmoji(event.category)} ${this.getCategoryName(event.category)}
                    </div>

                    <div class="event-date">
                        📅 ${dateInfo.formatted.medium} (${dateInfo.weekday})
                    </div>

                    <div class="countdown-display">
                        <div class="countdown-number ${formattedCountdown.className}">
                            ${formattedCountdown.primary}
                        </div>
                        <div class="countdown-label">
                            ${formattedCountdown.secondary}
                            ${formattedCountdown.isSpecial ? '' :
                                countdown.isPast ? '已过' : '剩余'
                            }
                        </div>
                    </div>

                    ${event.description ? `
                        <div class="event-description">
                            ${this.escapeHtml(event.description)}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    /**
     * 绑定事件卡片的操作按钮事件
     */
    bindEventCardActions() {
        // 编辑按钮事件
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const eventId = this.getEventIdFromElement(btn);
                if (eventId) {
                    this.openEditModal(eventId);
                }
            });
        });

        // 删除按钮事件
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const eventId = this.getEventIdFromElement(btn);
                if (eventId) {
                    this.openDeleteModal(eventId);
                }
            });
        });
    }

    /**
     * 从元素获取事件ID
     * @param {HTMLElement} element - DOM元素
     * @returns {string|null} 事件ID
     */
    getEventIdFromElement(element) {
        const card = element.closest('.event-card');
        return card ? card.dataset.eventId : null;
    }

    /**
     * 更新事件计数显示
     * @param {number} count - 事件数量
     */
    updateEventsCount(count) {
        if (this.elements.countNumber) {
            this.elements.countNumber.textContent = count;
        }
    }

    /**
     * 显示空状态
     */
    showEmptyState() {
        if (this.elements.emptyState) {
            this.elements.emptyState.style.display = 'block';
        }
        if (this.elements.eventsContainer) {
            this.elements.eventsContainer.innerHTML = '';
        }
    }

    /**
     * 隐藏空状态
     */
    hideEmptyState() {
        if (this.elements.emptyState) {
            this.elements.emptyState.style.display = 'none';
        }
    }

    /**
     * 显示添加事件模态框
     */
    openAddModal() {
        this.state.editingEventId = null;
        this.showModal('event');
        this.resetForm();
        this.updateModalTitle('➕ 添加新事件');
        this.setDefaultDate();
    }

    /**
     * 显示编辑事件模态框
     * @param {string} eventId - 事件ID
     */
    openEditModal(eventId) {
        if (!window.storageManager) {
            console.error('存储管理器未找到');
            return;
        }

        const event = window.storageManager.getEventById(eventId);
        if (!event) {
            console.error('未找到要编辑的事件:', eventId);
            this.showToast('未找到要编辑的事件', 'error');
            return;
        }

        this.state.editingEventId = eventId;
        this.showModal('event');
        this.updateModalTitle('✏️ 编辑事件');
        this.populateForm(event);
    }

    /**
     * 显示删除确认模态框
     * @param {string} eventId - 事件ID
     */
    openDeleteModal(eventId) {
        this.state.deleteEventId = eventId;
        this.showModal('delete');
    }

    /**
     * 显示模态框
     * @param {string} type - 模态框类型 ('event' 或 'delete')
     */
    showModal(type) {
        const modal = type === 'event' ? this.elements.eventModal : this.elements.deleteModal;

        if (!modal) {
            console.error(`${type} 模态框未找到`);
            return;
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.state.isModalOpen = true;

        // 聚焦到第一个输入框（如果是事件模态框）
        if (type === 'event' && this.elements.eventTitle) {
            setTimeout(() => {
                this.elements.eventTitle.focus();
            }, 100);
        }

        console.log(`${type} 模态框已打开`);
    }

    /**
     * 关闭模态框
     * @param {string} type - 模态框类型 ('event' 或 'delete' 或 'all')
     */
    closeModal(type = 'all') {
        if (type === 'all' || type === 'event') {
            if (this.elements.eventModal) {
                this.elements.eventModal.classList.remove('active');
            }
        }

        if (type === 'all' || type === 'delete') {
            if (this.elements.deleteModal) {
                this.elements.deleteModal.classList.remove('active');
            }
        }

        document.body.style.overflow = '';
        this.state.isModalOpen = false;

        // 重置状态
        this.state.editingEventId = null;
        this.state.deleteEventId = null;

        // 重置表单
        this.resetForm();

        console.log(`${type} 模态框已关闭`);
    }

    /**
     * 更新模态框标题
     * @param {string} title - 新的标题
     */
    updateModalTitle(title) {
        const titleElement = document.getElementById('modalTitle');
        if (titleElement) {
            titleElement.textContent = title;
        }
    }

    /**
     * 重置表单
     */
    resetForm() {
        if (this.elements.eventForm) {
            this.elements.eventForm.reset();
        }
        this.updateCharCount();
    }

    /**
     * 填充表单数据
     * @param {Object} event - 事件对象
     */
    populateForm(event) {
        if (this.elements.eventTitle) {
            this.elements.eventTitle.value = event.title || '';
        }

        if (this.elements.eventDate) {
            this.elements.eventDate.value = event.date || '';
        }

        if (this.elements.eventCategory) {
            this.elements.eventCategory.value = event.category || '';
        }

        if (this.elements.eventDescription) {
            this.elements.eventDescription.value = event.description || '';
        }

        this.updateCharCount();
    }

    /**
     * 设置默认日期（明天）
     */
    setDefaultDate() {
        if (!this.elements.eventDate) return;

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        const year = tomorrow.getFullYear();
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const day = String(tomorrow.getDate()).padStart(2, '0');

        this.elements.eventDate.value = `${year}-${month}-${day}`;
    }

    /**
     * 更新字符计数
     */
    updateCharCount() {
        if (!this.elements.eventDescription || !this.elements.charCount) return;

        const currentLength = this.elements.eventDescription.value.length;
        this.elements.charCount.textContent = currentLength;

        // 根据字符数改变颜色
        if (currentLength > 180) {
            this.elements.charCount.style.color = 'var(--error-color)';
        } else if (currentLength > 150) {
            this.elements.charCount.style.color = 'var(--warning-color)';
        } else {
            this.elements.charCount.style.color = 'var(--text-light)';
        }
    }

    /**
     * 获取表单数据
     * @returns {Object} 表单数据对象
     */
    getFormData() {
        return {
            title: this.elements.eventTitle?.value || '',
            date: this.elements.eventDate?.value || '',
            category: this.elements.eventCategory?.value || '',
            description: this.elements.eventDescription?.value || ''
        };
    }

    /**
     * 显示消息提示
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 ('success', 'error', 'warning', 'info')
     * @param {number} duration - 显示时长（毫秒）
     */
    showToast(message, type = 'info', duration = 3000) {
        if (!this.elements.toastContainer) {
            console.error('消息容器未找到');
            return;
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${iconMap[type] || 'ℹ️'}</span>
                <span class="toast-message">${this.escapeHtml(message)}</span>
                <button class="toast-close">&times;</button>
            </div>
        `;

        this.elements.toastContainer.appendChild(toast);

        // 自动移除
        const removeToast = () => {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (toast.parentNode) {
                        toast.parentNode.removeChild(toast);
                    }
                }, 300);
            }
        };

        // 点击关闭按钮
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', removeToast);

        // 定时移除
        setTimeout(removeToast, duration);

        console.log(`显示${type}消息: ${message}`);
    }

    /**
     * 更新筛选按钮状态
     * @param {string} activeCategory - 当前激活的分类
     */
    updateFilterButtons(activeCategory) {
        const buttons = document.querySelectorAll('.filter-btn');

        buttons.forEach(btn => {
            const category = btn.dataset.category;
            if (category === activeCategory) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    /**
     * 处理文档点击事件
     * @param {Event} event - 点击事件
     */
    handleDocumentClick(event) {
        if (!this.state.isModalOpen) return;

        // 点击模态框外部关闭
        if (this.elements.eventModal?.classList.contains('active')) {
            const modalContent = this.elements.eventModal.querySelector('.modal-content');
            if (modalContent && !modalContent.contains(event.target)) {
                this.closeModal('event');
            }
        }

        if (this.elements.deleteModal?.classList.contains('active')) {
            const modalContent = this.elements.deleteModal.querySelector('.modal-content');
            if (modalContent && !modalContent.contains(event.target)) {
                this.closeModal('delete');
            }
        }
    }

    /**
     * 处理键盘事件
     * @param {Event} event - 键盘事件
     */
    handleKeyDown(event) {
        if (event.key === 'Escape' && this.state.isModalOpen) {
            this.closeModal();
        }
    }

    /**
     * 转义HTML特殊字符
     * @param {string} text - 要转义的文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 获取分类表情符号
     * @param {string} category - 分类名称
     * @returns {string} 表情符号
     */
    getCategoryEmoji(category) {
        const emojiMap = {
            birthday: '🎂',
            anniversary: '💕',
            holiday: '🎉',
            work: '💼',
            personal: '⭐'
        };
        return emojiMap[category] || '📅';
    }

    /**
     * 获取分类中文名称
     * @param {string} category - 分类名称
     * @returns {string} 中文名称
     */
    getCategoryName(category) {
        const nameMap = {
            birthday: '生日',
            anniversary: '纪念日',
            holiday: '节日',
            work: '工作',
            personal: '个人'
        };
        return nameMap[category] || '其他';
    }

    /**
     * 显示加载状态
     * @param {HTMLElement} element - 要显示加载状态的元素
     */
    showLoading(element) {
        if (!element) return;

        const originalContent = element.innerHTML;
        element.dataset.originalContent = originalContent;

        element.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p>加载中...</p>
            </div>
        `;

        element.style.opacity = '0.7';
        element.style.pointerEvents = 'none';
    }

    /**
     * 隐藏加载状态
     * @param {HTMLElement} element - 要隐藏加载状态的元素
     */
    hideLoading(element) {
        if (!element || !element.dataset.originalContent) return;

        element.innerHTML = element.dataset.originalContent;
        element.style.opacity = '';
        element.style.pointerEvents = '';

        delete element.dataset.originalContent;
    }

    /**
     * 销毁UI管理器
     */
    destroy() {
        // 移除所有事件监听器
        document.removeEventListener('click', this.handleDocumentClick);
        document.removeEventListener('keydown', this.handleKeyDown);

        if (this.elements.eventDescription) {
            this.elements.eventDescription.removeEventListener('input', this.updateCharCount);
        }

        // 关闭所有模态框
        this.closeModal();

        console.log('UI管理器已销毁');
    }
}

// 创建并导出UI管理器实例
const uiManager = new UIManager();

// 导出到全局作用域，供其他模块使用
if (typeof window !== 'undefined') {
    window.uiManager = uiManager;
}

// 如果是Node.js环境，使用module.exports
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}