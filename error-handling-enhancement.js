/**
 * 错误处理增强模块
 * 增强倒数日网站的错误处理能力
 */

class ErrorHandlingEnhancement {
    constructor() {
        this.errorLog = [];
        this.errorHandlers = new Map();
        this.isInitialized = false;
    }

    /**
     * 初始化错误处理
     */
    init() {
        if (this.isInitialized) return;

        console.log('🚀 初始化错误处理增强模块...');

        // 全局错误处理
        this.setupGlobalErrorHandling();

        // 注册错误处理器
        this.registerErrorHandlers();

        // 增强现有模块
        this.enhanceExistingModules();

        this.isInitialized = true;
        console.log('✅ 错误处理增强模块初始化完成');
    }

    /**
     * 设置全局错误处理
     */
    setupGlobalErrorHandling() {
        // 未捕获的异常
        window.addEventListener('error', (event) => {
            this.handleGlobalError(event.error, 'window.error');
            event.preventDefault();
        });

        // 未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (event) => {
            this.handleGlobalError(event.reason, 'unhandledrejection');
            event.preventDefault();
        });

        // 资源加载错误
        window.addEventListener('error', (event) => {
            if (event.target && event.target.tagName) {
                this.handleResourceError(event);
            }
        }, true);

        console.log('✅ 全局错误处理设置完成');
    }

    /**
     * 注册错误处理器
     */
    registerErrorHandlers() {
        // 表单验证错误
        this.registerHandler('FORM_VALIDATION', (error, context) => {
            return {
                type: 'FORM_VALIDATION',
                message: '表单验证失败',
                details: error.message,
                context,
                userMessage: '请检查输入的数据格式是否正确'
            };
        });

        // 存储错误
        this.registerHandler('STORAGE_ERROR', (error, context) => {
            return {
                type: 'STORAGE_ERROR',
                message: '数据存储失败',
                details: error.message,
                context,
                userMessage: '数据存储失败，请检查浏览器存储空间或稍后重试'
            };
        });

        // 日期处理错误
        this.registerHandler('DATE_ERROR', (error, context) => {
            return {
                type: 'DATE_ERROR',
                message: '日期处理失败',
                details: error.message,
                context,
                userMessage: '日期格式不正确，请选择有效的日期'
            };
        });

        // UI渲染错误
        this.registerHandler('UI_ERROR', (error, context) => {
            return {
                type: 'UI_ERROR',
                message: '界面渲染失败',
                details: error.message,
                context,
                userMessage: '界面渲染出现问题，请刷新页面重试'
            };
        });

        // 网络错误
        this.registerHandler('NETWORK_ERROR', (error, context) => {
            return {
                type: 'NETWORK_ERROR',
                message: '网络连接失败',
                details: error.message,
                context,
                userMessage: '网络连接失败，请检查网络连接后重试'
            };
        });

        console.log('✅ 错误处理器注册完成');
    }

    /**
     * 注册错误处理器
     */
    registerHandler(errorType, handler) {
        this.errorHandlers.set(errorType, handler);
    }

    /**
     * 处理全局错误
     */
    handleGlobalError(error, source) {
        const errorInfo = {
            timestamp: new Date(),
            source,
            message: error?.message || '未知错误',
            stack: error?.stack,
            type: 'GLOBAL_ERROR'
        };

        this.errorLog.push(errorInfo);
        console.error('全局错误:', errorInfo);

        // 显示用户友好的错误信息
        this.showUserFriendlyError('程序出现意外错误，请刷新页面重试');

        // 限制错误日志大小
        if (this.errorLog.length > 100) {
            this.errorLog.shift();
        }
    }

    /**
     * 处理资源加载错误
     */
    handleResourceError(event) {
        const target = event.target;
        const errorInfo = {
            timestamp: new Date(),
            source: 'resource_error',
            tagName: target.tagName,
            src: target.src || target.href,
            type: 'RESOURCE_ERROR'
        };

        this.errorLog.push(errorInfo);
        console.warn('资源加载失败:', errorInfo);
    }

    /**
     * 统一错误处理
     */
    handleError(error, context = {}) {
        try {
            // 确定错误类型
            const errorType = this.determineErrorType(error, context);

            // 获取对应的处理器
            const handler = this.errorHandlers.get(errorType);
            const processedError = handler ?
                handler(error, context) :
                this.getDefaultErrorInfo(error, context);

            // 记录错误
            this.logError(processedError);

            // 显示用户友好的错误信息
            this.showUserFriendlyError(processedError.userMessage);

            return processedError;

        } catch (handlerError) {
            console.error('错误处理器自身出错:', handlerError);
            this.showUserFriendlyError('系统错误，请刷新页面重试');
        }
    }

    /**
     * 确定错误类型
     */
    determineErrorType(error, context) {
        const message = error?.message || '';

        if (message.includes('storage') || message.includes('localStorage')) {
            return 'STORAGE_ERROR';
        }

        if (message.includes('date') || message.includes('Date') || message.includes('invalid date')) {
            return 'DATE_ERROR';
        }

        if (message.includes('form') || message.includes('validation') || message.includes('required')) {
            return 'FORM_VALIDATION';
        }

        if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
            return 'NETWORK_ERROR';
        }

        if (context.module === 'ui' || context.operation === 'render') {
            return 'UI_ERROR';
        }

        return 'UNKNOWN_ERROR';
    }

    /**
     * 获取默认错误信息
     */
    getDefaultErrorInfo(error, context) {
        return {
            type: 'UNKNOWN_ERROR',
            message: '未知错误',
            details: error?.message || '无详细信息',
            context,
            userMessage: '操作失败，请稍后重试'
        };
    }

    /**
     * 记录错误
     */
    logError(errorInfo) {
        const logEntry = {
            ...errorInfo,
            timestamp: new Date(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        this.errorLog.push(logEntry);
        console.error('应用错误:', logEntry);

        // 限制错误日志大小
        if (this.errorLog.length > 100) {
            this.errorLog.shift();
        }

        // 可以在这里添加发送到服务器的逻辑
        this.sendErrorToServer(logEntry);
    }

    /**
     * 发送错误到服务器（模拟）
     */
    sendErrorToServer(errorInfo) {
        // 在实际应用中，这里会发送错误信息到服务器
        // 现在只是模拟
        if (Math.random() < 0.1) { // 10%的概率模拟发送
            console.log('错误信息已发送到服务器:', errorInfo.type);
        }
    }

    /**
     * 显示用户友好的错误信息
     */
    showUserFriendlyError(message) {
        if (window.uiManager) {
            window.uiManager.showToast(message, 'error');
        } else {
            // 如果UI管理器不可用，使用alert
            alert(message);
        }
    }

    /**
     * 增强现有模块
     */
    enhanceExistingModules() {
        this.enhanceStorageManager();
        this.enhanceCountdownCalculator();
        this.enhanceUIManager();
        this.enhanceApp();
    }

    /**
     * 增强存储管理器
     */
    enhanceStorageManager() {
        if (!window.storageManager) return;

        const storage = window.storageManager;

        // 增强addEvent方法
        const originalAddEvent = storage.addEvent.bind(storage);
        storage.addEvent = (eventData) => {
            try {
                return originalAddEvent(eventData);
            } catch (error) {
                this.handleError(error, {
                    module: 'storage',
                    operation: 'addEvent',
                    data: eventData
                });
                throw error;
            }
        };

        // 增强updateEvent方法
        const originalUpdateEvent = storage.updateEvent.bind(storage);
        storage.updateEvent = (eventId, eventData) => {
            try {
                return originalUpdateEvent(eventId, eventData);
            } catch (error) {
                this.handleError(error, {
                    module: 'storage',
                    operation: 'updateEvent',
                    eventId,
                    data: eventData
                });
                throw error;
            }
        };

        // 增强deleteEvent方法
        const originalDeleteEvent = storage.deleteEvent.bind(storage);
        storage.deleteEvent = (eventId) => {
            try {
                return originalDeleteEvent(eventId);
            } catch (error) {
                this.handleError(error, {
                    module: 'storage',
                    operation: 'deleteEvent',
                    eventId
                });
                throw error;
            }
        };

        console.log('✅ 存储管理器错误处理增强完成');
    }

    /**
     * 增强倒计时计算器
     */
    enhanceCountdownCalculator() {
        if (!window.countdownCalculator) return;

        const calculator = window.countdownCalculator;

        // 增强calculate方法
        const originalCalculate = calculator.calculate.bind(calculator);
        calculator.calculate = (targetDate) => {
            try {
                return originalCalculate(targetDate);
            } catch (error) {
                this.handleError(error, {
                    module: 'countdown',
                    operation: 'calculate',
                    targetDate
                });
                throw error;
            }
        };

        console.log('✅ 倒计时计算器错误处理增强完成');
    }

    /**
     * 增强UI管理器
     */
    enhanceUIManager() {
        if (!window.uiManager) return;

        const ui = window.uiManager;

        // 增强displayEvents方法
        const originalDisplayEvents = ui.displayEvents.bind(ui);
        ui.displayEvents = (events, filter) => {
            try {
                return originalDisplayEvents(events, filter);
            } catch (error) {
                this.handleError(error, {
                    module: 'ui',
                    operation: 'displayEvents',
                    eventCount: events?.length,
                    filter
                });
                throw error;
            }
        };

        // 增强表单验证
        const originalValidateFormData = ui.validateFormData?.bind(ui);
        if (originalValidateFormData) {
            ui.validateFormData = (formData) => {
                try {
                    return originalValidateFormData(formData);
                } catch (error) {
                    this.handleError(error, {
                        module: 'ui',
                        operation: 'validateFormData',
                        data: formData
                    });
                    throw error;
                }
            };
        }

        console.log('✅ UI管理器错误处理增强完成');
    }

    /**
     * 增强主应用
     */
    enhanceApp() {
        if (!window.CountdownApp) return;

        const app = window.CountdownApp;

        // 增强handleAddEvent方法
        const originalHandleAddEvent = app.handleAddEvent.bind(app);
        app.handleAddEvent = async (eventData) => {
            try {
                return await originalHandleAddEvent(eventData);
            } catch (error) {
                this.handleError(error, {
                    module: 'app',
                    operation: 'handleAddEvent',
                    data: eventData
                });
                throw error;
            }
        };

        // 增强handleEditEvent方法
        const originalHandleEditEvent = app.handleEditEvent.bind(app);
        app.handleEditEvent = async (eventId, eventData) => {
            try {
                return await originalHandleEditEvent(eventId, eventData);
            } catch (error) {
                this.handleError(error, {
                    module: 'app',
                    operation: 'handleEditEvent',
                    eventId,
                    data: eventData
                });
                throw error;
            }
        };

        // 增强handleDeleteEvent方法
        const originalHandleDeleteEvent = app.handleDeleteEvent.bind(app);
        app.handleDeleteEvent = async () => {
            try {
                return await originalHandleDeleteEvent();
            } catch (error) {
                this.handleError(error, {
                    module: 'app',
                    operation: 'handleDeleteEvent'
                });
                throw error;
            }
        };

        console.log('✅ 主应用错误处理增强完成');
    }

    /**
     * 获取错误统计
     */
    getErrorStats() {
        const stats = {
            total: this.errorLog.length,
            byType: {},
            bySource: {},
            recent: this.errorLog.slice(-10) // 最近10个错误
        };

        this.errorLog.forEach(error => {
            // 按类型统计
            stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;

            // 按来源统计
            stats.bySource[error.source] = (stats.bySource[error.source] || 0) + 1;
        });

        return stats;
    }

    /**
     * 清除错误日志
     */
    clearErrorLog() {
        this.errorLog = [];
        console.log('✅ 错误日志已清除');
    }

    /**
     * 导出错误报告
     */
    exportErrorReport() {
        const stats = this.getErrorStats();
        const report = {
            timestamp: new Date(),
            stats,
            errors: this.errorLog
        };

        return JSON.stringify(report, null, 2);
    }
}

// 创建错误处理增强实例
const errorHandler = new ErrorHandlingEnhancement();

// 导出到全局作用域
if (typeof window !== 'undefined') {
    window.errorHandler = errorHandler;

    // 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', () => {
        // 延迟初始化，确保其他模块已加载
        setTimeout(() => {
            errorHandler.init();
        }, 1000);
    });
}

// Node.js导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandlingEnhancement;
}

console.log('🛡️ 错误处理增强模块已加载');
console.log('使用方式:');
console.log('  - window.errorHandler - 错误处理增强实例');
console.log('  - window.errorHandler.getErrorStats() - 获取错误统计');
console.log('  - window.errorHandler.exportErrorReport() - 导出错误报告');