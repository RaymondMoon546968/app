// 公共JavaScript功能

// 从 detailgg.js 获取的广告配置 - 自动生成于 2025/9/9 13:57:09
window.bannerAdList = [
  {
    "id": "div-gpt-ad-1756867140947-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_detail1",
    "divId": "div-gpt-ad-1756867140947-0"
  },
  {
    "id": "div-gpt-ad-1756867155577-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_detail2",
    "divId": "div-gpt-ad-1756867155577-0"
  },
  {
    "id": "div-gpt-ad-1756867169581-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_detail3",
    "divId": "div-gpt-ad-1756867169581-0"
  },
  {
    "id": "div-gpt-ad-1756867184207-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_detail4",
    "divId": "div-gpt-ad-1756867184207-0"
  },
  {
    "id": "div-gpt-ad-1756867219637-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_detail5",
    "divId": "div-gpt-ad-1756867219637-0"
  }
];
console.log('📋 已加载 ' + window.bannerAdList.length + ' 个广告配置');

// 从 homegg.js 获取的首页广告配置 - 自动生成于 2025/9/9 13:57:09
window.bannerAdListbyhome = [
  {
    "id": "div-gpt-ad-1756867109173-0",
    "size": [
      300,
      250
    ],
    "slot": "/23311061561/xsgread.top_1005/xsgread.top_1005_home1",
    "divId": "div-gpt-ad-1756867109173-0"
  }
];
console.log('🏠 已加载 ' + window.bannerAdListbyhome.length + ' 个首页广告配置');


//查看URL参数是否含有channel字段，有的话就设置全局变量channel
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('channel')) {
  window.channel = urlParams.get('channel');
}

class HealthNewsApp {
  constructor() {
    this.currentCategory = 'all';
    this.articles = [];
    this.categories = [];
    this.init();
  }

  async init() {
    await this.loadData();
    this.setupEventListeners();
    this.initSidebar();
    this.renderCategories();
    this.renderArticles();
  }

  async loadData() {
    try {
      const response = await fetch('public/data/db.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      this.articles = data || [];
      
      // 从文章的type字段动态生成分类
      this.generateCategoriesFromArticles();
      
      // 隐藏加载状态并渲染文章
      this.hideLoading();
      this.renderArticles();
    } catch (error) {
      console.error('Error loading data:', error);
      // 设置默认数据以防加载失败
      this.articles = [];
      this.categories = [];
      
      // 隐藏加载状态并显示空状态
      this.hideLoading();
      this.showEmptyState();
    }
  }

  showEmptyState() {
    const emptyState = document.getElementById('emptyState');
    if (emptyState) {
      emptyState.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-text">No related articles found</div>
          <div class="empty-state-subtext">Try other search keywords or categories</div>
        </div>
      `;
      emptyState.classList.remove('dsn');
    }
  }

  hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.classList.add('dsn');
    }
  }

  showEmptyState() {
    const emptyState = document.getElementById('emptyState');
    if (emptyState) {
      emptyState.classList.remove('dsn');
    }
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

    generateCategoriesFromArticles() {
    // 从文章的type字段提取唯一的分类
    const typeSet = new Set();
    this.articles.forEach(article => {
      if (article.type) {
        typeSet.add(article.type);
      }
    });
    
    // 生成分类数组，包含"Suggest"分类
    this.categories = [
      {
        id: 'all',
        name: 'Suggest',
        icon: ''
      },
      ...Array.from(typeSet).map(type => ({
        id: type.toLowerCase().replace(/\s+/g, '-').replace(/[&]/g, ''),
        name: type,
        icon: ''
      }))
    ];
    
  }

  setupEventListeners() {
    // 搜索功能
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    
    if (searchInput) {
      // 使用防抖搜索
      const debouncedSearch = this.debounce((query) => {
        this.handleSearch(query);
      }, 300);
      
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        this.updateSearchUI(query);
        debouncedSearch(query);
      });
      
      // 添加搜索框清空事件
      searchInput.addEventListener('search', () => {
        this.handleSearch('');
      });
      
      // 添加回车键搜索
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleSearch(e.target.value);
        }
      });
    }
    
    // 搜索清除按钮事件
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        this.clearSearch();
      });
    }
    
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        this.clearSearch();
      });
    }

    // 滚动时固定搜索框
    window.addEventListener('scroll', () => this.handleScroll());

    // 侧边栏切换
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarMenu = document.getElementById('sidebarMenu');
    const sidebarClose = document.getElementById('sidebarClose');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    
    if (sidebarToggle && sidebarMenu && sidebarClose) {
      sidebarToggle.addEventListener('click', () => {
        sidebarMenu.classList.add('active');
        if (sidebarOverlay) {
          sidebarOverlay.classList.add('active');
        }
        document.body.style.overflow = 'hidden';
        // 绑定Esc关闭
        this.bindEscToClose();
      });
      
      sidebarClose.addEventListener('click', () => {
        sidebarMenu.classList.remove('active');
        if (sidebarOverlay) {
          sidebarOverlay.classList.remove('active');
        }
        document.body.style.overflow = '';
        // 解绑Esc
        this.unbindEscToClose();
      });
      
      // 点击遮罩层关闭
      if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
          sidebarMenu.classList.remove('active');
          sidebarOverlay.classList.remove('active');
          document.body.style.overflow = '';
          // 解绑Esc
          this.unbindEscToClose();
        });
      }
      
      // 点击侧边栏外部关闭
      document.addEventListener('click', (e) => {
        if (!sidebarMenu.contains(e.target) && !sidebarToggle.contains(e.target)) {
          sidebarMenu.classList.remove('active');
          if (sidebarOverlay) {
            sidebarOverlay.classList.remove('active');
          }
          document.body.style.overflow = '';
          // 解绑Esc
          this.unbindEscToClose();
        }
      });
    }

    // 移动端菜单切换
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuClose = document.getElementById('menuClose');
    
    if (menuToggle && mobileMenu && menuClose) {
      menuToggle.addEventListener('click', () => {
        mobileMenu.classList.remove('dsn');
        mobileMenu.classList.add('active');
      });
      
      menuClose.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        mobileMenu.classList.add('dsn');
      });
      
      // 点击菜单外部关闭
      mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu) {
          mobileMenu.classList.remove('active');
          mobileMenu.classList.add('dsn');
        }
      });
    }
  }

  handleSearch(query) {
    if (!query.trim()) {
      this.renderArticles();
      this.hideSearchResults();
      return;
    }

    const filteredArticles = this.articles.filter(article => {
      const searchTerm = query.toLowerCase();
      const title = (article.title || '').toLowerCase();
      const type = (article.type || '').toLowerCase();
      const section = (article.section || '').toLowerCase();
      
      return title.includes(searchTerm) || 
             type.includes(searchTerm) || 
             section.includes(searchTerm);
    });

    this.renderArticles(filteredArticles);
    this.showSearchResults(filteredArticles.length, query);
  }

  showSearchResults(count, query) {
    const searchResultsBar = document.getElementById('searchResultsBar');
    const searchResultsCount = document.getElementById('searchResultsCount');
    const searchQuery = document.getElementById('searchQuery');
    const emptyState = document.getElementById('emptyState');
    
    if (searchResultsBar && searchResultsCount && searchQuery) {
      searchResultsCount.textContent = count;
      searchQuery.textContent = query;
      searchResultsBar.style.display = 'flex';
    }
    
    if (count === 0) {
      // 显示无结果状态
      if (emptyState) {
        emptyState.classList.remove('dsn');
        emptyState.querySelector('.empty-state-text').textContent = `No articles found for "${query}"`;
      }
    } else {
      // 隐藏状态提示
      if (emptyState) emptyState.classList.add('dsn');
    }
  }
  
  hideSearchResults() {
    const searchResultsBar = document.getElementById('searchResultsBar');
    if (searchResultsBar) {
      searchResultsBar.style.display = 'none';
    }
  }
  
  updateSearchUI(query) {
    const searchClear = document.getElementById('searchClear');
    const searchIcon = document.querySelector('.search-icon');
    
    if (searchClear) {
      searchClear.style.display = query.trim() ? 'block' : 'none';
    }
    
    if (searchIcon) {
      searchIcon.style.opacity = query.trim() ? '0' : '1';
    }
  }
  
  clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.value = '';
      this.updateSearchUI('');
      this.handleSearch('');
    }
    // 确保回到首页分类分组视图
    this.currentCategory = 'all';
    this.renderArticles();
  }

  switchCategory(category) {
    this.currentCategory = category;

    // 更新侧边栏分类状态
    document.querySelectorAll('.sidebar-category').forEach(cat => {
      cat.classList.remove('active');
      if (cat.dataset.category === category) {
        cat.classList.add('active');
      }
    });

    // 渲染对应分类的文章
    this.renderArticles();
  }

  renderCategories() {
    // 只渲染侧边栏分类
    this.renderSidebarCategories();
  }

  renderSidebarCategories() {
    const sidebarCategories = document.querySelector('.sidebar-categories');
    if (!sidebarCategories) {
      return;
    }
    
    // 确保有分类数据
    if (!this.categories || this.categories.length === 0) {
      sidebarCategories.innerHTML = '<div class="sidebar-category">Loading categories...</div>';
      return;
    }
    
    // 渲染侧边栏分类，排除"all"分类
    const sidebarCategoriesHtml = this.categories
      .filter(category => category.id !== 'all')
      .map(category => `
        <div class="sidebar-category" data-category="${category.id}">
          <span class="category-name">${category.name}</span>
        </div>
      `).join('');
    
    sidebarCategories.innerHTML = sidebarCategoriesHtml;

    // 绑定侧边栏分类事件
    this.bindSidebarCategoryEvents();
  }

  bindSidebarCategoryEvents() {
    const sidebarCategories = document.querySelectorAll('.sidebar-category');
    
    sidebarCategories.forEach(category => {
      category.addEventListener('click', (e) => {
        const categoryId = e.currentTarget.dataset.category;
        
        // 切换到对应分类
        this.switchCategory(categoryId);
        
        // 更新侧边栏选中状态
        sidebarCategories.forEach(cat => cat.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });
  }

  // 截断文本到指定行数
  truncateTextToLines(text, maxLines = 3) {
    if (!text) return '';
    
    // 移除HTML标签，只保留纯文本
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = text;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    
    // 根据字符数估算行数（这是一个近似值）
    const avgCharsPerLine = 25; // 根据实际显示调整
    const maxChars = avgCharsPerLine * maxLines;
    
    if (plainText.length <= maxChars) {
      return text;
    }
    
    // 截断到合适的长度并添加省略号
    const truncated = plainText.substring(0, maxChars - 3);
    return truncated + '...';
  }

  decodeUnicode(str) {
    if (!str) return '';
    
    // 创建临时DOM元素来解码HTML实体
    const textarea = document.createElement('textarea');
    textarea.innerHTML = str;
    let decoded = textarea.value;
    
    // 解码Unicode字符
    decoded = decoded.replace(/\\u0026/g, '&');
    decoded = decoded.replace(/\\u0020/g, ' ');
    decoded = decoded.replace(/\\u00A0/g, ' ');
    
    // 解码更多Unicode字符
    decoded = decoded.replace(/\\u003c/g, '<');
    decoded = decoded.replace(/\\u003e/g, '>');
    decoded = decoded.replace(/\\u003d/g, '=');
    decoded = decoded.replace(/\\u0022/g, '"');
    decoded = decoded.replace(/\\u0027/g, "'");
    decoded = decoded.replace(/\\u002f/g, '/');
    decoded = decoded.replace(/\\u005c/g, '\\');
    decoded = decoded.replace(/\\u002d/g, '-');
    decoded = decoded.replace(/\\u005f/g, '_');
    decoded = decoded.replace(/\\u0028/g, '(');
    decoded = decoded.replace(/\\u0029/g, ')');
    decoded = decoded.replace(/\\u005b/g, '[');
    decoded = decoded.replace(/\\u005d/g, ']');
    decoded = decoded.replace(/\\u007b/g, '{');
    decoded = decoded.replace(/\\u007d/g, '}');
    decoded = decoded.replace(/\\u003a/g, ':');
    decoded = decoded.replace(/\\u003b/g, ';');
    decoded = decoded.replace(/\\u002c/g, ',');
    decoded = decoded.replace(/\\u002e/g, '.');
    decoded = decoded.replace(/\\u0021/g, '!');
    decoded = decoded.replace(/\\u003f/g, '?');
    decoded = decoded.replace(/\\u0040/g, '@');
    decoded = decoded.replace(/\\u0023/g, '#');
    decoded = decoded.replace(/\\u0024/g, '$');
    decoded = decoded.replace(/\\u0025/g, '%');
    decoded = decoded.replace(/\\u005e/g, '^');
    decoded = decoded.replace(/\\u0026/g, '&');
    decoded = decoded.replace(/\\u002a/g, '*');
    decoded = decoded.replace(/\\u002b/g, '+');
    decoded = decoded.replace(/\\u007c/g, '|');
    decoded = decoded.replace(/\\u007e/g, '~');
    decoded = decoded.replace(/\\u0060/g, '`');
    
    // 处理编码问题：?nbsp; 等
    decoded = decoded.replace(/\?nbsp;/g, ' ');
    decoded = decoded.replace(/\?lt;/g, '<');
    decoded = decoded.replace(/\?gt;/g, '>');
    decoded = decoded.replace(/\?amp;/g, '&');
    decoded = decoded.replace(/\?quot;/g, '"');
    decoded = decoded.replace(/\?39;/g, "'");
    
    // 处理三角形问号和其他特殊字符
    decoded = decoded.replace(/\uFFFD/g, ''); // 移除替换字符
    decoded = decoded.replace(/\uFFFE/g, ''); // 移除BOM标记
    decoded = decoded.replace(/\uFEFF/g, ''); // 移除零宽不换行空格
    
    // 额外处理一些常见的HTML实体
    decoded = decoded.replace(/&nbsp;/g, ' ');
    decoded = decoded.replace(/&lt;/g, '<');
    decoded = decoded.replace(/&gt;/g, '>');
    decoded = decoded.replace(/&amp;/g, '&');
    decoded = decoded.replace(/&quot;/g, '"');
    decoded = decoded.replace(/&#39;/g, "'");
    decoded = decoded.replace(/&#160;/g, ' ');
    decoded = decoded.replace(/&#xa0;/g, ' ');
    
    // 处理HTML标签中的编码问题
    decoded = decoded.replace(/\?\/span>/g, '</span>');
    decoded = decoded.replace(/\?\/div>/g, '</div>');
    decoded = decoded.replace(/\?\/p>/g, '</p>');
    decoded = decoded.replace(/\?\/h[1-6]>/g, '</h$1>');
    decoded = decoded.replace(/\?\/strong>/g, '</strong>');
    decoded = decoded.replace(/\?\/em>/g, '</em>');
    decoded = decoded.replace(/\?\/b>/g, '</b>');
    decoded = decoded.replace(/\?\/i>/g, '</i>');
    decoded = decoded.replace(/\?\/u>/g, '</u>');
    
    // 处理开始标签的编码问题
    decoded = decoded.replace(/\?span/g, '<span');
    decoded = decoded.replace(/\?div/g, '<div');
    decoded = decoded.replace(/\?p/g, '<p');
    decoded = decoded.replace(/\?h([1-6])/g, '<h$1');
    decoded = decoded.replace(/\?strong/g, '<strong');
    decoded = decoded.replace(/\?em/g, '<em');
    decoded = decoded.replace(/\?b/g, '<b');
    decoded = decoded.replace(/\?i/g, '<i');
    decoded = decoded.replace(/\?u/g, '<u');
    
    // 处理属性中的编码问题
    decoded = decoded.replace(/\?=/g, '=');
    decoded = decoded.replace(/\?>/g, '>');
    
    // 最后清理：移除任何剩余的编码问题
    decoded = decoded.replace(/\?[a-zA-Z0-9#\/]+/g, ' ');
    
    // 移除任何剩余的无效Unicode字符
    decoded = decoded.replace(/[\uFFFD\uFFFE\uFEFF]/g, '');
    
    return decoded;
  }

  getCategoryIconByType(type) {
    // 使用Mental Health的图标作为所有分类的统一图标
    const mentalHealthIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" stroke-width="2"/></svg>';
    
    const iconMap = {
      'Health Management': mentalHealthIcon,
      'Beauty & Wellness': mentalHealthIcon,
      'Beauty \\u0026 Wellness': mentalHealthIcon,
      'Emergency & Safety': mentalHealthIcon,
      'Emergency \\u0026 Safety': mentalHealthIcon,
      'Lifestyle': mentalHealthIcon,
      'Medical Care': mentalHealthIcon,
      'Technology': mentalHealthIcon,
      'Mental Health': mentalHealthIcon,
      'Nutrition': mentalHealthIcon,
      'Environment': mentalHealthIcon
    };
    
    return iconMap[type] || mentalHealthIcon;
  }

  getCategoryIcon(categoryId) {
    const iconMap = {
      'all': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="currentColor"/></svg>',
      'health': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 14C19 16.7614 16.7614 19 14 19H10C7.23858 19 5 16.7614 5 14V10C5 7.23858 7.23858 5 10 5H14C16.7614 5 19 7.23858 19 10V14Z" stroke="currentColor" stroke-width="2"/><path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="2"/></svg>',
      'beauty': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="currentColor"/></svg>',
      'environment': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg>',
      'lifestyle': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" stroke-width="2"/><path d="M9 22V12H15V22" stroke="currentColor" stroke-width="2"/></svg>',
      'medical': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 14C19 16.7614 16.7614 19 14 19H10C7.23858 19 5 16.7614 5 14V10C5 7.23858 7.23858 5 10 5H14C16.7614 5 19 7.23858 19 10V14Z" stroke="currentColor" stroke-width="2"/><path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="2"/></svg>',
      'technology': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg>',
      'mental': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" stroke-width="2"/></svg>',
      'nutrition': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="currentColor"/></svg>'
    };
    return iconMap[categoryId] || iconMap['all'];
  }

  renderArticles(articlesToRender = null) {
    const articlesContainer = document.getElementById('articlesContainer');
    const categoriesContainer = document.getElementById('categoriesContainer');
    
    if (articlesToRender) {
      // 搜索模式：显示搜索结果
      if (articlesContainer) {
        articlesContainer.style.display = 'block';
      }
      if (categoriesContainer) {
        categoriesContainer.style.display = 'none';
      }
      
      this.renderSearchResults(articlesToRender);
    } else if (this.currentCategory === 'all') {
      // 首页模式：显示分类分组
      if (articlesContainer) {
        articlesContainer.style.display = 'none';
      }
      if (categoriesContainer) {
        categoriesContainer.style.display = 'block';
      }
      
      this.renderCategoriesSections();
    } else {
      // 分类页面模式：显示该分类的所有文章
      if (articlesContainer) {
        articlesContainer.style.display = 'block';
      }
      if (categoriesContainer) {
        categoriesContainer.style.display = 'none';
      }
      
      const articles = this.articles.filter(article => {
        const articleTypeId = article.type ? 
          article.type.toLowerCase().replace(/\s+/g, '-').replace(/[&]/g, '') : '';
        return articleTypeId === this.currentCategory;
      });
      
      this.renderSearchResults(articles);
    }
  }

  renderSearchResults(articles) {
    const articlesGrid = document.getElementById('articlesGrid');
    if (!articlesGrid) return;
    
    // 按分类组织搜索结果
    const articlesByCategory = {};
    articles.forEach(article => {
      const categoryName = article.type || 'Other';
      if (!articlesByCategory[categoryName]) {
        articlesByCategory[categoryName] = [];
      }
      articlesByCategory[categoryName].push(article);
    });
    
    // 生成分类分组的HTML
    const categoriesHtml = Object.keys(articlesByCategory).map(categoryName => {
      const categoryArticles = articlesByCategory[categoryName];
      
      return `
        <div class="category-section">
          <div class="category-section-header">
            <div class="category-section-icon">
              ${this.getCategoryIconByType(categoryName)}
            </div>
            <h2 class="category-section-title">${categoryName}</h2>
          </div>
          <div class="category-section-articles">
            ${categoryArticles.map(article => `
              <div class="article-card-simple" data-id="${article.id}">
                <div class="article-image-simple">
                  <img src="${article.img}" alt="${article.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                  <div class="placeholder-image" style="display: none; width: 100%; height: 100%; background: linear-gradient(135deg, #746097 0%, #7bb3d4 100%); color: white; align-items: center; justify-content: center; font-size: 14px; text-align: center; padding: 10px;">
                    <div>
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 8px;">
                        <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C21 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="currentColor"/>
                      </svg>
                      <div>Image</div>
                      <div style="font-size: 12px; opacity: 0.8;">Not Available</div>
                    </div>
                  </div>
                </div>
                <h3 class="article-title-simple">${this.truncateTextToLines(article.title, 3)}</h3>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    articlesGrid.innerHTML = categoriesHtml;

    // 绑定文章点击事件
    this.bindArticleEvents();
  }

  renderCategoriesSections() {
    const categoriesContainer = document.getElementById('categoriesContainer');
    if (!categoriesContainer) return;

    // 获取除"all"外的所有分类
    const categories = this.categories.filter(cat => cat.id !== 'all');
    
    // 检查是否存在首页广告配置
    const hasHomeBannerAds = window.bannerAdListbyhome && window.bannerAdListbyhome.length > 0;
    let adIndex = 0;
    
    categoriesContainer.innerHTML = categories.map(category => {
      if (this.getArticlesByCategory(category.id, 4).length === 0) return '';
      
      // 获取当前分类的广告配置（循环使用广告列表）
      let adHtml = '';
      if (hasHomeBannerAds) {
        const ad = window.bannerAdListbyhome[adIndex % window.bannerAdListbyhome.length];
        adHtml = `
          <div id="${ad.id}" class="ad-slot">
            <script>
              window.googletag.cmd.push(function() {
                window.googletag.display('${ad.id}');
              });
            </script>
          </div>
        `;
        adIndex++;
      }
      
      return `
        <div class="category-section">
          ${adHtml}
          <div class="category-section-header" data-category="${category.name}" style="cursor: pointer;">
            <div class="category-section-icon">
              ${this.getCategoryIconByType(category.name)}
            </div>
            <h2 class="category-section-title">${category.name}</h2>
          </div>
          <div class="category-section-articles">
            ${this.getArticlesByCategory(category.id, 4).map(article => `
              <div class="article-card-simple" data-id="${article.id}">
                <div class="article-image-simple">
                  <img src="${article.img}" alt="${article.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                  <div class="placeholder-image" style="display: none; width: 100%; height: 100%; background: linear-gradient(135deg, #746097 0%, #7bb3d4 100%); color: white; align-items: center; justify-content: center; font-size: 14px; text-align: center; padding: 10px;">
                    <div>
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 8px;">
                        <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C21 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="currentColor"/>
                      </svg>
                      <div>Image</div>
                      <div style="font-size: 12px; opacity: 0.8;">Not Available</div>
                    </div>
                  </div>
                </div>
                <h3 class="article-title-simple">${this.truncateTextToLines(article.title, 3)}</h3>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    // 绑定文章点击事件
    this.bindArticleEvents();
    
    // 绑定分类标题点击事件
    this.bindCategoryTitleEvents();
  }

  getArticlesByCategory(categoryId, limit = 4) {
    return this.articles
      .filter(article => {
        const articleTypeId = article.type ? 
          article.type.toLowerCase().replace(/\s+/g, '-').replace(/[&]/g, '') : '';
        return articleTypeId === categoryId;
      })
      .sort(() => Math.random() - 0.5) // 随机排序
      .slice(0, limit);
  }

  // 获取每个分类的前N个文章
  getTopArticlesByCategory(limit = 2) {
    const topArticles = [];
    const categoryIds = this.categories.filter(cat => cat.id !== 'all').map(cat => cat.id);
    
    categoryIds.forEach(categoryId => {
      const categoryArticles = this.articles
        .filter(article => {
          // 将文章的type字段转换为分类ID格式进行比较
          const articleTypeId = article.type ? 
            article.type.toLowerCase().replace(/\s+/g, '-').replace(/[&]/g, '') : '';
          return articleTypeId === categoryId;
        })
        .sort((a, b) => a.create_time - b.create_time) // 按时间正序排列
        .slice(2, 4); // 取第3、4篇（索引2、3）
      
      topArticles.push(...categoryArticles);
    });
    
    // 按时间正序排列最终结果
    return topArticles.sort((a, b) => a.create_time - b.create_time);
  }

  bindArticleEvents() {
    const articleCards = document.querySelectorAll('.article-card-simple');
    
    articleCards.forEach(card => {
      card.addEventListener('click', (e) => {
        const articleId = card.dataset.id;
        // 直接跳转到详情页
        if (articleId) {
          const detailUrl = `./detail.html?id=${articleId}` + (window.channel ? ('&channel=' + window.channel) : '');
          window.location.href = detailUrl;
        }
      });
    });
  }

  bindCategoryTitleEvents() {
    const categoryHeaders = document.querySelectorAll('.category-section-header');
    categoryHeaders.forEach(header => {
      header.addEventListener('click', (e) => {
        const categoryName = header.dataset.category;
        if (categoryName) {
          // 构建分类页面的URL，使用URL编码处理特殊字符
          const encodedCategoryName = encodeURIComponent(categoryName);
          const categoryUrl = `./pages/category.html?type=${encodedCategoryName}` + (window.channel ? ('&channel=' + window.channel) : '');
          window.location.href = categoryUrl;
        }
      });
    });
  }

  formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  handleScroll() {
    const header = document.querySelector('.header');
    const searchBar = document.querySelector('.search-bar');
    
    if (!header || !searchBar) return;

    if (window.scrollY > 100) {
      header.classList.add('scrolled');
      searchBar.classList.add('fixed');
    } else {
      header.classList.remove('scrolled');
      searchBar.classList.remove('fixed');
    }
  }

  // 获取文章详情
  getArticleById(id) {
    return this.articles.find(article => article.id === id);
  }

  // 获取推荐文章
  getRecommendedArticles(currentId, limit = 3) {
    return this.articles
      .filter(article => article.id !== currentId)
      .sort(() => Math.random() - 0.5)
      .slice(0, limit);
  }

  // 渲染推荐文章
  renderRecommendedArticles(currentId) {
    const recommendedContainer = document.querySelector('.recommended-articles');
    if (!recommendedContainer) return;

    const recommended = this.getRecommendedArticles(currentId, 3);
    
    recommendedContainer.innerHTML = recommended.map(article => `
      <div class="recommended-card" data-id="${article.id}">
        <div class="recommended-image-overlay">
          <img src="${this.getArticleImage(article)}" alt="${article.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
           <div class="placeholder-image" style="display: none; width: 100%; height: 100%; background: linear-gradient(135deg, #746097 0%, #7bb3d4 100%); color: white; align-items: center; justify-content: center; font-size: 12px; text-align: center; padding: 5px;">
             <div>
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 4px;">
                 <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="currentColor"/>
               </svg>
               <div style="font-size: 10px;">Image</div>
             </div>
           </div>
        </div>
        <div class="recommended-overlay-content">
          <div class="recommended-overlay-type">${this.decodeUnicode(article.type) || 'Unknown Type'}</div>
          <h4 class="recommended-overlay-title">${article.title}</h4>
        </div>
      </div>
    `).join('');

    // 绑定推荐文章点击事件
    this.bindRecommendedEvents();
  }

  // 获取文章图片（首页和推荐文章使用data.json的img字段）
  getArticleImage(article) {
    // 直接返回data.json的img字段
    return article.img || '';
  }

  bindRecommendedEvents() {
    const recommendedCards = document.querySelectorAll('.recommended-card');
    recommendedCards.forEach(card => {
      card.addEventListener('click', (e) => {
        const articleId = card.dataset.id;
        window.location.href = `./detail.html?id=${articleId}` + (window.channel ? ('&channel=' + window.channel) : '');
      });
    });
  }

  // 初始化侧边菜单
  initSidebar() {
    // 延迟执行，确保DOM完全加载
    setTimeout(() => {
      const sidebarToggle = document.getElementById('sidebarToggle');
      const sidebarMenu = document.getElementById('sidebarMenu');
      const sidebarClose = document.getElementById('sidebarClose');
      const sidebarOverlay = document.getElementById('sidebarOverlay');

      if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
          this.openSidebar();
        });
      }

      if (sidebarClose) {
        sidebarClose.addEventListener('click', () => {
          this.closeSidebar();
        });
      }

      if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
          this.closeSidebar();
        });
      }

      // 绑定侧边栏导航项点击事件
      this.bindSidebarNavigation();
    }, 100);

    // 按ESC键关闭侧边菜单
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeSidebar();
      }
    });
  }

  // 绑定侧边栏导航事件
  bindSidebarNavigation() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    
    sidebarItems.forEach((item, index) => {
      const href = item.getAttribute('href');
      const dataPage = item.getAttribute('data-page');
      
      item.addEventListener('click', (e) => {
        e.preventDefault(); // 阻止默认行为
        
        // 立即跳转
        if (href) {
          window.location.href = href;
        }
        
        // 延迟关闭侧边栏，确保跳转优先执行
        setTimeout(() => {
          this.closeSidebar();
        }, 100);
      });
    });
  }

  // 打开侧边菜单
  openSidebar() {
    const sidebarMenu = document.getElementById('sidebarMenu');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    if (sidebarMenu) {
      sidebarMenu.classList.add('active');
      document.body.style.overflow = 'hidden'; // 防止背景滚动
    }
    if (sidebarOverlay) {
      sidebarOverlay.classList.add('active');
    }
  }

  // 关闭侧边菜单
  closeSidebar() {
    const sidebarMenu = document.getElementById('sidebarMenu');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    if (sidebarMenu) {
      sidebarMenu.classList.remove('active');
      document.body.style.overflow = ''; // 恢复背景滚动
    }
    if (sidebarOverlay) {
      sidebarOverlay.classList.remove('active');
    }
  }

  bindEscToClose() {
    if (this._escHandler) return;
    this._escHandler = (e) => {
      if (e.key === 'Escape') {
        this.closeSidebar();
      }
    };
    document.addEventListener('keydown', this._escHandler);
  }

  unbindEscToClose() {
    if (!this._escHandler) return;
    document.removeEventListener('keydown', this._escHandler);
    this._escHandler = null;
  }
}

// 全局侧边栏点击处理函数
function handleSidebarClick(element) {
  const href = element.getAttribute('href');
  const dataPage = element.getAttribute('data-page');
  
  if (href) {
    window.location.href = href;
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  window.healthNewsApp = new HealthNewsApp();
});

// 工具函数
const Utils = {
  // 获取URL参数
  getUrlParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  },

  // 防抖函数
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // 节流函数
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }
  }
};

// 导出到全局
window.Utils = Utils;

// 回到顶部功能
class BackToTop {
  constructor() {
    this.backToTopBtn = document.getElementById('backToTopBtn');
    this.init();
  }

  init() {
    if (this.backToTopBtn) {
      this.bindEvents();
      this.checkScrollPosition();
    }
  }

  bindEvents() {
    // 绑定点击事件
    this.backToTopBtn.addEventListener('click', () => {
      this.scrollToTop();
    });

    // 绑定滚动事件
    window.addEventListener('scroll', Utils.throttle(() => {
      this.checkScrollPosition();
    }, 100));
  }

  checkScrollPosition() {
    if (window.pageYOffset > 300) {
      this.backToTopBtn.classList.add('show');
    } else {
      this.backToTopBtn.classList.remove('show');
    }
  }

  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}

// 页面加载完成后初始化回到顶部功能
document.addEventListener('DOMContentLoaded', () => {
  // 如果已经初始化了HealthNewsApp，则等待它完成后再初始化回到顶部
  if (window.healthNewsApp) {
    new BackToTop();
  } else {
    // 延迟初始化，等待HealthNewsApp完成
    setTimeout(() => {
      new BackToTop();
    }, 100);
  }
  
  // 初始化搜索功能
  initSearchFunctionality();
});

// 搜索功能初始化
function initSearchFunctionality() {
  const searchToggleBtn = document.getElementById('searchToggleBtn');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  const searchBackBtn = document.getElementById('searchBackBtn');
  
  if (!searchToggleBtn || !searchBar || !searchInput) return;
  
  // 点击搜索图标显示搜索框
  searchToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // 阻止事件冒泡
    searchBar.style.display = 'block';
    searchInput.focus();
  });
  
  // 点击返回按钮隐藏搜索框
  if (searchBackBtn) {
    searchBackBtn.addEventListener('click', () => {
      searchBar.style.display = 'none';
      searchInput.value = ''; // 清空搜索内容
      if (searchClear) {
        searchClear.style.display = 'none'; // 隐藏清除按钮
      }
      // 清除搜索结果
      if (window.healthNewsApp) {
        window.healthNewsApp.clearSearch();
      }
    });
  }
  
  // 点击搜索框外部隐藏搜索框
  document.addEventListener('click', (e) => {
    if (!searchBar.contains(e.target) && !searchToggleBtn.contains(e.target)) {
      searchBar.style.display = 'none';
    }
  });
  
  // 搜索输入处理
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (query.length > 0) {
      searchClear.style.display = 'block';
      // 如果有搜索功能，在这里触发搜索
      if (window.healthNewsApp) {
        window.healthNewsApp.handleSearch(query);
      }
    } else {
      searchClear.style.display = 'none';
      // 清除搜索结果
      if (window.healthNewsApp) {
        window.healthNewsApp.clearSearch();
      }
    }
  });
  
  // 清除搜索
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.style.display = 'none';
    searchInput.focus();
    // 清除搜索结果
    if (window.healthNewsApp) {
      window.healthNewsApp.clearSearch();
    }
  });
  
  // ESC键隐藏搜索框
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchBar.style.display = 'none';
      searchToggleBtn.focus();
    }
  });
}
