/**
 * 动态主题色应用脚本
 * 仅对指定的元素应用主题色，其他元素保持固定颜色
 */

class ThemeApplier {
    constructor() {
        this.targetElements = [
            // 1. index.html页面的.header的background
            {
                selector: '.header',
                property: 'backgroundColor',
                type: 'background'
            },
            // 2. class为.category-section-icon元素的 color
            {
                selector: '.category-section-icon',
                property: 'color',
                type: 'text'
            },
            // 3. class为.footer-content元素的background
            {
                selector: '.footer-content',
                property: 'backgroundColor',
                type: 'background'
            },
            // 4. class为.back-home-btn 元素的background
            {
                selector: '.back-home-btn',
                property: 'backgroundColor',
                type: 'background'
            },
            // 5. class为.back-to-top-btn 元素的background
            {
                selector: '.back-to-top-btn',
                property: 'backgroundColor',
                type: 'background'
            },
            // 5.1. ID为backToTopBtn的background (detail.html特定)
            {
                selector: '#backToTopBtn',
                property: 'backgroundColor',
                type: 'background'
            },
            // 6. ID为articleType的标签的color
            {
                selector: '#articleType',
                property: 'color',
                type: 'text'
            },
            // 7. ID为articleTime的标签的color
            {
                selector: '#articleTime',
                property: 'color',
                type: 'text'
            },
            // 8. class为.article-detail-section 中 border-left的颜色
            {
                selector: '.article-detail-section',
                property: 'borderLeftColor',
                type: 'border'
            },
            // 9. detail.html中ID为articleContent下面的H3标签的color颜色值
            {
                selector: '#articleContent h3, .article-detail-content h3',
                property: 'color',
                type: 'text'
            }
        ];
    }

    /**
     * 获取当前主题色
     */
    getCurrentThemeColor() {
        // 优先从 CSS 变量获取（这是最直接的方式）
        const rootStyles = getComputedStyle(document.documentElement);
        const cssVar = rootStyles.getPropertyValue('--primary-background').trim();
        if (cssVar && this.isValidColor(cssVar)) {
            console.log(`🎨 从CSS变量获取主题色: ${cssVar}`);
            return cssVar;
        }

        // 其次从 theme-colors.js 获取
        if (window.ThemeColors && window.ThemeColors.primary && window.ThemeColors.primary.background) {
            const color = window.ThemeColors.primary.background.trim();
            if (color && this.isValidColor(color)) {
                console.log(`🎨 从theme-colors.js获取主题色: ${color}`);
                return color;
            }
        }

        // 最后使用默认颜色
        console.log(`🎨 使用默认主题色: #5C6BC0`);
        return '#5C6BC0';
    }

    /**
     * 验证颜色值是否有效
     */
    isValidColor(color) {
        if (!color) return false;
        const s = new Option().style;
        s.color = color;
        return s.color !== '';
    }

    /**
     * 应用主题色到指定元素
     */
    applyThemeColor(color = null) {
        const themeColor = color || this.getCurrentThemeColor();
        
        if (!this.isValidColor(themeColor)) {
            console.error(`❌ 无效的主题色: ${themeColor}`);
            return;
        }

        console.log(`🎨 开始应用主题色: ${themeColor}`);
        
        let appliedCount = 0;
        let foundCount = 0;

        this.targetElements.forEach((config, index) => {
            try {
                const elements = document.querySelectorAll(config.selector);
                foundCount += elements.length;

                if (elements.length > 0) {
                    console.log(`✓ 找到 ${elements.length} 个元素: ${config.selector}`);
                    
                    elements.forEach(element => {
                        if (element && element.style) {
                            element.style[config.property] = themeColor;
                            appliedCount++;
                        }
                    });
                } else {
                    console.log(`- 未找到元素: ${config.selector}`);
                }
            } catch (error) {
                console.error(`❌ 应用主题色失败 [${config.selector}]:`, error);
            }
        });

        console.log(`🎯 主题色应用完成: ${appliedCount}/${foundCount} 个元素`);
        
        // 更新 CSS 变量
        document.documentElement.style.setProperty('--primary-background', themeColor);
        
        // 设置带透明度的CSS变量
        const rgbaColor = this.hexToRgba(themeColor, 0.1);
        document.documentElement.style.setProperty('--primary-background-alpha-10', rgbaColor);
        
        return appliedCount;
    }

    /**
     * 开始监听DOM变化
     */
    startObserving() {
        // 页面加载完成后立即应用一次
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.applyTheme(), 100);
            });
        } else {
            setTimeout(() => this.applyTheme(), 100);
        }

        // 创建 MutationObserver 监听DOM变化
        const observer = new MutationObserver((mutations) => {
            let shouldReapply = false;
            
            mutations.forEach(mutation => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    // 检查新添加的节点是否包含目标元素
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeType === 1) { // Element node
                            const hasTargetElements = this.targetElements.some(config => {
                                return node.matches && (node.matches(config.selector) || node.querySelector(config.selector));
                            });
                            
                            if (hasTargetElements) {
                                shouldReapply = true;
                            }
                        }
                    });
                }
            });
            
            if (shouldReapply) {
                console.log('🔄 检测到目标元素变化，重新应用主题色...');
                setTimeout(() => this.applyTheme(), 50);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        console.log('👀 开始监听DOM变化...');
    }

    /**
     * 应用主题 (主要方法)
     */
    applyTheme() {
        return this.applyThemeColor();
    }

    /**
     * 初始化主题应用器
     */
    init() {
        console.log('🚀 ThemeApplier 初始化...');
        this.startObserving();
    }

    /**
     * 更新主题色
     */
    updateTheme(newColor) {
        if (window.ThemeColors && window.ThemeColors.primary) {
            window.ThemeColors.primary.background = newColor;
        }
        
        return this.applyThemeColor(newColor);
    }

    /**
     * 将十六进制颜色转换为RGBA格式
     * @param {string} hex - 十六进制颜色值，如 '#ff0000' 或 'ff0000'
     * @param {number} alpha - 透明度值，0-1之间
     * @returns {string} RGBA颜色字符串
     */
    hexToRgba(hex, alpha) {
        // 移除 # 号（如果存在）
        hex = hex.replace('#', '');
        
        // 如果是3位短格式，转换为6位
        if (hex.length === 3) {
            hex = hex.split('').map(char => char + char).join('');
        }
        
        // 解析RGB值
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
}

// 自动初始化（如果在浏览器环境中）
if (typeof window !== 'undefined') {
    window.ThemeApplier = ThemeApplier;
    
    // 创建全局实例
    window.themeApplier = new ThemeApplier();
}

// 导出类（如果在 Node.js 环境中）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeApplier;
}
