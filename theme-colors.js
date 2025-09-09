// 主题颜色配置文件
const ThemeColors = {
    // 主要背景色 - 用于以下指定元素：
    // 1. index.html页面的.header的background
    // 2. detail.html页面的.header的background
    // 3. class为.category-section-icon元素的 color
    // 4. class为.footer-content元素的background (所有页面)
    // 5. class为.back-home-btn 元素的background (所有页面)
    // 6. class为.back-to-top-btn 元素的background (所有页面)
    // 6.1. ID为backToTopBtn的background (detail.html特定)
    // 7. ID为articleType的标签的color
    // 8. ID为articleTime的标签的color
    // 9. class为.article-detail-section 中 border-left：4px solid #xxxxxx 的颜色
    // 10. detail.html中ID为articleContent下面的H3标签的color颜色值
    // 11. .table-responsive::-webkit-scrollbar-thumb 的background (表格滚动条)
    // 12. index.html页面的.search-back-btn的color
    // 13. index.html页面的.search-input的border颜色（原本为 #746097）
    // 14. index.html页面的.clear-search-btn的background
    // 
    // 支持的页面：
    // - index.html (首页)
    // - detail.html (详情页)
    // - pages/category.html (分类页)
    // - pages/privacy.html (隐私政策页)
    // - pages/about.html (关于我们页)

    //
    // 使用说明：
    // - 如果 background 有值（如 '#5C6BC0'），则使用该固定颜色
    // - 如果 background 为空（''），则从Excel文件中随机选择颜色
    primary: {
        background: '#ba55d3'      // 主背景色 - 橙色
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
 