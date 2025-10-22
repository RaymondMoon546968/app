

class ThemeApplier {
    constructor() {
        this.targetElements = [
            
            {
                selector: '.header',
                property: 'backgroundColor',
                type: 'background'
            },
            
            {
                selector: '.category-section-icon',
                property: 'color',
                type: 'text'
            },
            
            {
                selector: '.footer-content',
                property: 'backgroundColor',
                type: 'background'
            },
            
            {
                selector: '.back-home-btn',
                property: 'backgroundColor',
                type: 'background'
            },
            
            {
                selector: '.back-to-top-btn',
                property: 'backgroundColor',
                type: 'background'
            },
            
            {
                selector: '#backToTopBtn',
                property: 'backgroundColor',
                type: 'background'
            },
            
            {
                selector: '#articleType',
                property: 'color',
                type: 'text'
            },
            
            {
                selector: '#articleTime',
                property: 'color',
                type: 'text'
            },
            
            {
                selector: '.article-detail-section',
                property: 'borderLeftColor',
                type: 'border'
            },
            
            {
                selector: '#articleContent h3, .article-detail-content h3',
                property: 'color',
                type: 'text'
            }
        ];
    }

    
    getCurrentThemeColor() {
        
        const rootStyles = getComputedStyle(document.documentElement);
        const cssVar = rootStyles.getPropertyValue('--primary-background').trim();
        if (cssVar && this.isValidColor(cssVar)) {
            return cssVar;
        }

        
        if (window.ThemeColors && window.ThemeColors.primary && window.ThemeColors.primary.background) {
            const color = window.ThemeColors.primary.background.trim();
            if (color && this.isValidColor(color)) {
                return color;
            }
        }

        
        return '#5C6BC0';
    }

    
    isValidColor(color) {
        if (!color) return false;
        const s = new Option().style;
        s.color = color;
        return s.color !== '';
    }

    
    applyThemeColor(color = null) {
        const themeColor = color || this.getCurrentThemeColor();
        
        if (!this.isValidColor(themeColor)) {
            return;
        }

        let appliedCount = 0;
        let foundCount = 0;

        this.targetElements.forEach((config, index) => {
            try {
                const elements = document.querySelectorAll(config.selector);
                foundCount += elements.length;

                if (elements.length > 0) {
                    elements.forEach(element => {
                        if (element && element.style) {
                            element.style[config.property] = themeColor;
                            appliedCount++;
                        }
                    });
                } else {
                    }
            } catch (error) {
                }
        });

        document.documentElement.style.setProperty('--primary-background', themeColor);
        
        
        const rgbaColor = this.hexToRgba(themeColor, 0.1);
        document.documentElement.style.setProperty('--primary-background-alpha-10', rgbaColor);
        
        return appliedCount;
    }

    
    startObserving() {
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.applyTheme(), 100);
            });
        } else {
            setTimeout(() => this.applyTheme(), 100);
        }

        
        const observer = new MutationObserver((mutations) => {
            let shouldReapply = false;
            
            mutations.forEach(mutation => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeType === 1) { 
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
                setTimeout(() => this.applyTheme(), 50);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        }

    
    applyTheme() {
        return this.applyThemeColor();
    }

    
    init() {
        this.startObserving();
    }

    
    updateTheme(newColor) {
        if (window.ThemeColors && window.ThemeColors.primary) {
            window.ThemeColors.primary.background = newColor;
        }
        
        return this.applyThemeColor(newColor);
    }

    /**
     * 
     * @param {string} hex 
     * @param {number} alpha 
     * @returns {string} 
     */
    hexToRgba(hex, alpha) {
        
        hex = hex.replace('#', '');
        
        
        if (hex.length === 3) {
            hex = hex.split('').map(char => char + char).join('');
        }
        
        
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
}


if (typeof window !== 'undefined') {
    window.ThemeApplier = ThemeApplier;
    
    
    window.themeApplier = new ThemeApplier();
}


if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeApplier;
}
