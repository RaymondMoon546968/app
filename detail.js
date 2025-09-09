        // 在P标签后插入广告
        function insertAdsAfterPTags(content) {

        console.log('🎯 开始处理广告插入...');

        // 从第二个广告开始使用（跳过第一个静态广告）
        const availableAds = window.bannerAdList.slice(1);
        console.log('📋 可用的动态广告配置:', availableAds);
        
        if (availableAds.length === 0) {
            console.warn('⚠️ 没有可用的动态广告配置');
            return content;
        }
        
        // 使用正则表达式找到所有P标签及其内容
        const pTagPattern = /<p[^>]*>([\s\S]*?)<\/p>/gi;
        const allMatches = [];
        let match;

        
        // 收集所有P标签的信息（包括内容）
        while ((match = pTagPattern.exec(content)) !== null) {
            const pContent = match[1]; // P标签内的内容
            const textContent = pContent.replace(/<[^>]*>/g, ''); // 移除HTML标签，只保留文本
            const charCount = textContent.length;
            
            allMatches.push({
            fullMatch: match[0], // 完整的P标签
            content: pContent, // P标签内的内容
            textContent: textContent, // 纯文本内容
            charCount: charCount, // 字符数
            startIndex: match.index,
            endIndex: match.index + match[0].length,
            tagNumber: allMatches.length + 1
            });
        }
        
        console.log(`📊 找到 ${allMatches.length} 个P标签`);
        
        // 筛选符合条件的P标签（字符数大于200）
        const validMatches = [];
        for (let i = 0; i < allMatches.length && validMatches.length < 4; i++) {
            const pTag = allMatches[i];
        console.log(`📝 检查第${pTag.tagNumber}个P标签: ${pTag.charCount} 字符`);
            
            if (pTag.charCount > 200) {
            validMatches.push(pTag);
          console.log(`✅ 第${pTag.tagNumber}个P标签符合条件 (${pTag.charCount} 字符)`);
            } else {
          console.log(`⏭️  第${pTag.tagNumber}个P标签字符数不足 (${pTag.charCount} < 200)`);
            }
        }
        
        console.log(`📊 找到 ${validMatches.length} 个符合条件的P标签`);
        
        if (validMatches.length === 0) {
          console.warn('⚠️ 没有找到符合条件的P标签（字符数>200），跳过广告插入');
            return content;
        }
        
        // 限制最多插入4个广告（对应符合条件的P标签）
        const maxAdsToInsert = Math.min(4, validMatches.length, availableAds.length);
         console.log(`🎯 计划插入 ${maxAdsToInsert} 个广告`);
        
        // 从后往前插入广告，避免位置偏移
        let modifiedContent = content;
        let insertedCount = 0;

        for (let i = maxAdsToInsert - 1; i >= 0; i--) {
            const adConfig = availableAds[i];
            const pTagInfo = validMatches[i]; // 使用符合条件的P标签信息

            // 生成广告HTML代码
            const adHTML = "<div class=\"ads\"><div id=\"" + adConfig.id + "\"> <script>googletag.cmd.push(function () { googletag.display('" + adConfig.id + "'); });</script></div></div>";

            // 插入广告代码到P标签后
            modifiedContent = modifiedContent.slice(0, pTagInfo.endIndex) + 
                            adHTML + 
                            modifiedContent.slice(pTagInfo.endIndex);
            
            insertedCount++;
            //console.log(`✅ 已在第${pTagInfo.tagNumber}个P标签后插入广告: ${adConfig.id} (${pTagInfo.charCount}字符)`);
        }
        
        console.log(`🎉 广告插入完成！总共插入了 ${insertedCount} 个广告`);
        
        // 延迟显示动态广告，等待googletag完全加载
        setTimeout(() => {
         console.log('🚀 开始显示动态插入的广告...');
            for (let i = 0; i < insertedCount; i++) {
            const adConfig = availableAds[i];
            if (window.displayDynamicAd && typeof window.displayDynamicAd === 'function') {
                // 检查googletag是否已加载
                if (window.googletag) {
                window.displayDynamicAd(adConfig.id);
              console.log(`📺 显示广告: ${adConfig.id}`);
                } else {
               console.warn(`⚠️ googletag 未加载，延迟显示广告: ${adConfig.id}`);
                // 如果googletag未加载，再次延迟尝试
                setTimeout(() => {
                    if (window.googletag && window.displayDynamicAd) {
                    window.displayDynamicAd(adConfig.id);
                  console.log(`📺 延迟显示广告: ${adConfig.id}`);
                    } else {
                  console.error(`❌ googletag 加载超时，无法显示广告: ${adConfig.id}`);
                    }
                }, 1000);
                }
            } else {
               console.error(`❌ displayDynamicAd 函数不存在`);
            }
            }
        }, 500);
        
        return modifiedContent;
        }


         // 详情页特定脚本
        class ArticleDetailPage {
            constructor() {
                this.articleId = this.getUrlParam('id');
                
                 // 如果没有指定ID，生成一个有效的随机ID
    if (!this.articleId) {
        this.articleId = this.generateRandomArticleId();
    }
    
                
                this.init();
            }

            async init() {
                await this.loadArticleDetail();
                this.setupEventListeners();
            }

            async loadArticleDetail() {
                try {
                    // 首先尝试从healths文件夹加载文章详情
                    const healthsUrl = `healths/${this.articleId}/data.json`;
                    
                    const healthsResponse = await fetch(healthsUrl);
                    
                    if (healthsResponse.ok) {
                        const healthsArticle = await healthsResponse.json();
                        
                        this.renderArticle(healthsArticle);
                        this.renderRecommendedArticles();
                        return;
                    }

                    // 如果healths中没有找到，尝试从db.json加载基本信息
                    const dbResponse = await fetch('public/data/db.json');
                    
                    if (!dbResponse.ok) {
                        throw new Error(`Failed to load db.json: ${dbResponse.status}`);
                    }
                    
                    const dbData = await dbResponse.json();
                    
                    const dbArticle = dbData.find(a => a.id === this.articleId);
                    
                    if (!dbArticle) {
                        this.showError('Article Not Found');
                        return;
                    }

                    // 使用db.json的基本信息，但内容为空
                    this.renderArticle(dbArticle, true);
                    this.renderRecommendedArticles();

                } catch (error) {
                    this.showError('Failed to Load Article: ' + error.message);
                }
            }

            renderArticle(article, isDbArticle = false) {
                // 设置页面标题
                document.title = `${article.title} - Health News`;

                // 渲染文章标题
                document.getElementById('articleTitle').textContent = article.title;

                // 渲染文章元信息
                const articleType = document.getElementById('articleType');
                if (article.type) {
                    articleType.textContent = this.decodeUnicode(article.type);
                } else {
                    articleType.textContent = '-';
                }

                const articleTime = document.getElementById('articleTime');
                if (article.create_time) {
                    articleTime.textContent = this.formatTime(article.create_time);
                } else {
                    articleTime.textContent = '-';
                }

                // 渲染文章摘要section
                const articleSection = document.getElementById('articleSection');
                const sectionText = document.getElementById('sectionText');
                if (article.section) {
                    sectionText.textContent = this.decodeUnicode(article.section);
                    articleSection.style.display = 'block';
                } else {
                    articleSection.style.display = 'none';
                }

                // 渲染文章内容
                this.renderArticleContent(article, isDbArticle);
            }
        
             
             

            renderArticleContent(article, isDbArticle = false) {
                const contentContainer = document.getElementById('articleContent');
                
                if (isDbArticle) {
                    // 如果是db.json的文章，显示基本信息
                    contentContainer.innerHTML = `
                        <p>This article is available in the healths folder. Please check the corresponding data.json file for full content.</p>
                        <p>Article Type: ${this.decodeUnicode(article.type) || 'Unknown'}</p>
                        <p>Created: ${article.create_time ? this.formatTime(article.create_time) : 'Unknown'}</p>
                    `;
                    return;
                }

                // 如果是healths文章，渲染content内容
                if (article.content && Array.isArray(article.content)) {
                    // 处理HTML内容
                    const htmlContent = article.content.map(contentItem => {
                        // 解码Unicode字符
                        const decodedContent = this.decodeUnicode(contentItem);
                        return decodedContent;
                    }).join('');
                    
                    // 调用广告插入方法处理内容
                    const processedContent = insertAdsAfterPTags(htmlContent);
                    
                    // 将处理后的内容插入DOM
                    contentContainer.innerHTML = processedContent;
                    
                    // 为表格添加响应式包装器
                    this.wrapTablesResponsive(contentContainer);
                } else if (article.section) {
                    // 如果有section字段，使用section作为内容
                    const sectionContent = `
                        <p>${this.decodeUnicode(article.section)}</p>
                        <p>Full content is being loaded...</p>
                    `;
                    
                    // 也对section内容进行广告插入处理
                    const processedSectionContent = insertAdsAfterPTags(sectionContent);
                    contentContainer.innerHTML = processedSectionContent;
                } else {
                    contentContainer.innerHTML = '<p>Content not available</p>';
                }
            }

            // 为表格添加响应式包装器
            wrapTablesResponsive(container) {
                const tables = container.querySelectorAll('table');
                tables.forEach(table => {
                    // 检查表格是否已经被包装
                    if (!table.parentElement.classList.contains('table-responsive')) {
                        // 创建包装器
                        const wrapper = document.createElement('div');
                        wrapper.classList.add('table-responsive');
                        
                        // 将表格包装在响应式容器中
                        table.parentNode.insertBefore(wrapper, table);
                        wrapper.appendChild(table);
                    }
                });
            }

            renderRecommendedArticles() {
                try {
                    // 等待healthNewsApp初始化完成
                    if (window.healthNewsApp && window.healthNewsApp.articles && window.healthNewsApp.articles.length > 0) {
                        this.renderDetailPageRecommendedArticles(this.articleId);
                    } else {
                        // 延迟重试
                        setTimeout(() => {
                            this.renderRecommendedArticles();
                        }, 1000);
                    }
                } catch (error) {
                    // 错误处理
                }
            }

            // 详情页专用的推荐文章渲染（显示图片）
            renderDetailPageRecommendedArticles(currentId) {
                const recommendedContainer = document.querySelector('#recommendedArticles');
                if (!recommendedContainer) return;

                const recommended = window.healthNewsApp.getRecommendedArticles(currentId, 4);
                
                recommendedContainer.innerHTML = recommended.map(article => `
                    <div class="article-card-simple" data-id="${article.id}">
                        <div class="article-image-simple">
                            <img src="${window.healthNewsApp.getArticleImage(article)}" alt="${article.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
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
                `).join('');

                // 绑定推荐文章点击事件
                this.bindDetailPageRecommendedEvents();
            }

            bindDetailPageRecommendedEvents() {
                const recommendedCards = document.querySelectorAll('.article-card-simple');
                recommendedCards.forEach(card => {
                    card.addEventListener('click', (e) => {
                        const articleId = card.dataset.id;
                        window.location.href = `detail.html?id=${articleId}`;
                    });
                });
            }

            truncateTextToLines(text, maxLines = 3) {
                if (!text) return '';
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = text;
                const plainText = tempDiv.textContent || tempDiv.innerText || '';
                const avgCharsPerLine = 25; // Estimated average characters per line
                const maxChars = avgCharsPerLine * maxLines;
                if (plainText.length <= maxChars) {
                    return text;
                }
                const truncated = plainText.substring(0, maxChars - 3);
                return truncated + '...';
            }

            formatTime(timestamp) {
                const date = new Date(timestamp * 1000);
                return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                });
            }

            getUrlParam(name) {
                const urlParams = new URLSearchParams(window.location.search);
                return urlParams.get(name);
            }
            
           // 生成有效的随机文章ID
generateRandomArticleId() {
    // 生成1-130的随机ID
    const randomId = Math.floor(Math.random() * 130) + 1;
    console.log('生成随机文章ID:', randomId);
    return randomId.toString();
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
                decoded = decoded.replace(/\?em/g, '<em>');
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

            showError(message) {
                const contentContainer = document.getElementById('articleContent');
                contentContainer.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-text">${message}</div>
                        <div class="empty-state-subtext">
                            <a href="index.html" >Back</a>
                        </div>
                    </div>
                `;
            }

            setupEventListeners() {
                // 初始化侧边栏功能
                this.initSidebar();
                
                // 绑定智能返回按钮
                this.bindSmartBackButton();
            }
            
            // 初始化侧边栏
            initSidebar() {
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
                
                // 绑定侧边栏导航事件
                this.bindSidebarNavigation();
            }
            
            // 绑定侧边栏导航事件
            bindSidebarNavigation() {
                const sidebarItems = document.querySelectorAll('.sidebar-item');
                
                sidebarItems.forEach((item) => {
                    const href = item.getAttribute('href');
                    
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
                // 绑定Esc关闭
                this.bindEscToClose();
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
                // 解绑Esc
                this.unbindEscToClose();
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
            
            // 绑定智能返回按钮
            bindSmartBackButton() {
                const backButton = document.getElementById('smartBackButton');
                if (backButton) {
                    backButton.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.handleSmartBack();
                    });
                }
            }
            
            // 智能返回逻辑
            handleSmartBack() {
                const referrer = document.referrer;
                const currentUrl = window.location.href;
                
                // 检查是否从分类页面来的
                if (referrer.includes('category.html')) {
                    // 从分类页面来的，返回到分类页面
                    window.location.href = referrer;
                    return;
                }
                
                // 检查是否从首页来的
                if (referrer.includes('index.html') || referrer.includes('localhost') || referrer.includes('127.0.0.1')) {
                    // 从首页来的，返回到首页
                    window.location.href = 'index.html?fromDetail=true'+ (window.channel ? ('&channel=' + window.channel) : '');
                    return;
                }
                
                // 检查URL参数，看是否有来源信息
                const urlParams = new URLSearchParams(currentUrl);
                const fromPage = urlParams.get('from');
                
                if (fromPage === 'category') {
                    // 从分类页面来的，返回到分类页面
                    window.location.href = 'pages/category.html' + (window.channel ? ('?channel=' + window.channel) : '')
                    return;
                }
                
                // 默认返回首页
                window.location.href = 'index.html?fromDetail=true'+ (window.channel ? ('&channel=' + window.channel) : '');
            }
        }

        // 页面加载完成后初始化
        document.addEventListener('DOMContentLoaded', () => {
            new ArticleDetailPage();
        });