// 主题颜色配置文件
const ThemeColors = {
   
    primary: {
        background: '#bdeae5'      // 主背景色 - 橙色
    },
    
    // Logo生成配置
    logo: {
        // Logo背景色配置 - 固定使用当前主题色
        // 直接引用primary.background变量，确保logo底色与主题色一致
        get backgroundColor() {
            return ThemeColors.primary.background;  // 动态获取primary.background的值
        },
        
        // Logo文件名配置（不包含.png扩展名）
        fileName: 'logo',
        
        // Logo生成模式配置
        mode: 'random', // 'random': 随机选择, 'fixed': 固定颜色, 'sequence': 按顺序选择
        
        // 当mode为'sequence'时的索引控制
        sequenceIndex: 0
    }
};

// 导出主题颜色配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeColors;
} else if (typeof window !== 'undefined') {
    window.ThemeColors = ThemeColors;
}
 