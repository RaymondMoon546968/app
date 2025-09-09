const fs = require('fs');
const path = require('path');

// 读取 bannerAdList 数据 - 支持从 homegg.js 和 detailgg.js 读取
function readBannerAdList() {
    try {
        let ggContent = '';
        
        // 尝试读取 homegg.js
        const homeggPath = path.join(__dirname, 'homegg.js');
        if (fs.existsSync(homeggPath)) {
            ggContent = fs.readFileSync(homeggPath, 'utf8');
            console.log('📖 从 homegg.js 读取广告数据');
        } else {
            // 尝试读取 detailgg.js
            const detailggPath = path.join(__dirname, 'detailgg.js');
            if (fs.existsSync(detailggPath)) {
                ggContent = fs.readFileSync(detailggPath, 'utf8');
                console.log('📖 从 detailgg.js 读取广告数据');
            } else {
                throw new Error('无法找到 homegg.js 或 detailgg.js 文件');
            }
        }
        
        // 使用正则表达式提取 bannerAdList 数组
        const bannerAdListMatch = ggContent.match(/const bannerAdList = \[([\s\S]*?)\];/);
        if (!bannerAdListMatch) {
            throw new Error('无法找到 bannerAdList 数组');
        }
        
        // 解析数组内容
        const arrayContent = bannerAdListMatch[1];
        const objects = [];
        
        // 使用正则表达式匹配每个对象，包含 id 和 slot
        const objectRegex = /\{\s*id:\s*"([^"]+)"[\s\S]*?slot:\s*"([^"]+)"[\s\S]*?\}/g;
        let match;
        
        while ((match = objectRegex.exec(arrayContent)) !== null) {
            objects.push({
                id: match[1],
                slot: match[2]
            });
        }
        
        return objects;
    } catch (error) {
        console.error('读取 bannerAdList 失败:', error.message);
        return [];
    }
}

// 移除现有的静态广告位和旧的动态脚本
function removeStaticAds(content) {
    console.log('移除现有的静态广告位和旧脚本...');
    
    // 移除所有的广告位块（包括注释和div）
    const adBlockRegex = /\s*<!-- 第\d+个广告位 -->\s*<div class="ads">\s*<div id="[^"]*"><\/div>\s*<\/div>\s*/g;
    let cleanContent = content.replace(adBlockRegex, '\n');
    
    // 移除所有旧的动态广告插入脚本
    const scriptRegex = /<script>\s*\/\/ 动态广告插入脚本[\s\S]*?<\/script>\s*/g;
    cleanContent = cleanContent.replace(scriptRegex, '');
    
    console.log('✓ 已移除静态广告位和旧脚本');
    return cleanContent;
}

// 生成动态广告插入的 JavaScript 代码（文章间隔插入）
function generateDynamicAdScript(remainingAds) {
    return `
<script>
// 动态广告插入脚本 - 文章间隔插入
function insertArticleIntervalAds() {
    const remainingAds = ${JSON.stringify(remainingAds)};
    
    // 添加广告样式
    const adStyles = \`
        .ads {
            width: 100%;
            text-align: center;
            margin: 20px 0;
            padding: 10px;
        }
        .ads > div {
            max-width: 336px;
            margin: 0 auto;
        }
    \`;
    
    // 添加样式到页面
    if (!document.querySelector('#dynamic-ad-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'dynamic-ad-styles';
        styleElement.textContent = adStyles;
        document.head.appendChild(styleElement);
    }
    
    // 等待文章加载完成
    const checkArticles = () => {
        const articlesGrid = document.querySelector('.articles-grid');
        if (!articlesGrid) {
            console.log('未找到 .articles-grid，稍后重试...');
            setTimeout(checkArticles, 500);
            return;
        }
        
        const articleCards = articlesGrid.querySelectorAll('.article-card-overlay, .article-card');
        if (articleCards.length === 0) {
            console.log('文章尚未加载，稍后重试...');
            setTimeout(checkArticles, 500);
            return;
        }
        
        console.log(\`找到 \${articleCards.length} 篇文章，开始插入广告\`);
        
        // 从第2个广告位开始，每隔2个文章插入一个广告
        // 插入位置：第2个文章后（索引1），第5个文章后（索引4），第8个文章后（索引7）...
        let insertPosition = 2; // 从第2个文章后开始插入
        
        remainingAds.forEach((ad, index) => {
            if (insertPosition <= articleCards.length) {
                const adHtml = \`
                    <div class="ads">
                        <div id="\${ad.id}"></div>
                    </div>
                \`;
                
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = adHtml;
                const adElement = tempDiv.firstElementChild;
                
                // 在指定位置插入广告
                if (insertPosition <= articleCards.length) {
                    // 在第insertPosition个文章后插入
                    const targetArticle = articleCards[insertPosition - 1];
                    targetArticle.parentNode.insertBefore(adElement, targetArticle.nextSibling);
                    console.log(\`✓ 已插入第\${index + 2}个广告位: \${ad.id} (在第\${insertPosition}个文章后)\`);
                }
                
                insertPosition += 3; // 下一个广告位置：当前位置 + 3（间隔2个文章）
            }
        });
        
        // 触发 Google AdSense 初始化
        setTimeout(() => {
            if (window.adsbygoogle) {
                remainingAds.forEach(() => {
                    try {
                        window.adsbygoogle.push({});
                    } catch (e) {
                        console.log('AdSense 初始化:', e.message);
                    }
                });
            }
        }, 1000);
    };
    
    checkArticles();
}

// DOM加载完成后开始检查并插入广告
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', insertArticleIntervalAds);
} else {
    insertArticleIntervalAds();
}

// 监听文章更新（如搜索、分类切换等）
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && 
            mutation.target.classList.contains('articles-grid')) {
            console.log('检测到文章列表更新，重新插入广告');
            // 清理现有广告
            document.querySelectorAll('.articles-grid .ads').forEach(ad => ad.remove());
            // 重新插入广告
            setTimeout(insertArticleIntervalAds, 100);
        }
    });
});

// 开始观察文章容器
const startObserver = () => {
    const articlesGrid = document.querySelector('.articles-grid');
    if (articlesGrid) {
        observer.observe(articlesGrid, { childList: true });
    } else {
        setTimeout(startObserver, 500);
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
} else {
    startObserver();
}
</script>`;
}

function processIndexFile() {
    try {
        const indexPath = path.join(__dirname, 'index.html');
        let indexContent = fs.readFileSync(indexPath, 'utf8');
        
        // 读取 bannerAdList 数据
        const bannerAdList = readBannerAdList();
        
        if (bannerAdList.length === 0) {
            console.error('没有找到有效的广告数据');
            return;
        }

        console.log('找到的广告位 ID:');
        bannerAdList.slice(0, 5).forEach((ad, index) => {
            console.log(`${index + 1}. ${ad.id}`);
        });

        // 移除现有的静态广告位和动态广告脚本
        indexContent = removeStaticAds(indexContent);
        
        // 移除旧的动态广告脚本
        const scriptRegex = /<script>\s*\/\/ 动态广告插入脚本[\s\S]*?<\/script>\s*/g;
        indexContent = indexContent.replace(scriptRegex, '');

        // 获取第一个广告位的ID - 静态插入到 .articles-container 上面
        const firstAdId = bannerAdList[0].id;
        
        // 创建第一个静态广告代码
        const firstAdHtml = `
        <!-- 第1个广告位 -->
        <div class="ads">
            <div id="${firstAdId}"></div>
        </div>

        `;

        // 在 .articles-container 上面插入第一个广告代码
        const articlesContainerPattern = /<div class="articles-container">/;
        const articlesContainerMatch = indexContent.match(articlesContainerPattern);
        
        if (articlesContainerMatch) {
            indexContent = indexContent.replace(articlesContainerPattern, firstAdHtml + articlesContainerMatch[0]);
            console.log(`✓ 已在 .articles-container 上面插入第1个广告位: ${firstAdId}`);
        } else {
            console.warn('未找到 .articles-container 元素');
            return;
        }

        // 生成从第2个广告位开始的动态广告插入脚本
        const remainingAds = bannerAdList.slice(1, 5); // 取第2-5个广告位
        if (remainingAds.length > 0) {
            const dynamicAdScript = generateDynamicAdScript(remainingAds);
            
            // 在</body>标签前插入动态广告脚本
            const bodyEndPattern = /<\/body>/;
            if (indexContent.match(bodyEndPattern)) {
                indexContent = indexContent.replace(bodyEndPattern, dynamicAdScript + '\n</body>');
                console.log(`✓ 已添加动态广告脚本，将在文章间隔插入 ${remainingAds.length} 个广告位`);
            }
        }

        // 写入更新后的内容
        fs.writeFileSync(indexPath, indexContent, 'utf8');
        console.log('\n✅ index.html 已成功更新为混合广告模式!');
        console.log(`💡 静态广告: ${firstAdId} (插入到 .articles-container 上面)`);
        console.log(`💡 动态广告: ${remainingAds.length} 个广告位将间隔插入到文章列表中`);
        
    } catch (error) {
        console.error('处理文件失败:', error.message);
    }
}

function processDetailFile() {
    try {
        const detailPath = path.join(__dirname, 'detail.html');
        let detailContent = fs.readFileSync(detailPath, 'utf8');
        
        // 读取 bannerAdList 数据
        const bannerAdList = readBannerAdList();
        
        if (bannerAdList.length === 0) {
            console.error('没有找到有效的广告数据');
            return;
        }

        // 筛选包含 'detail' 的广告位
        const detailAds = bannerAdList.filter(ad => 
            ad.slot.toLowerCase().includes('detail')
        );

        console.log('找到包含 detail 的广告位:');
        detailAds.forEach((ad, index) => {
            console.log(`${index + 1}. ID: ${ad.id}, Slot: ${ad.slot}`);
        });

        if (detailAds.length === 0) {
            console.log('没有找到适用于 detail.html 的广告位');
            return;
        }

        // 移除现有的静态广告位
        detailContent = removeStaticAds(detailContent);

        // 选择第一个detail广告位静态插入到main前
        const firstDetailAd = detailAds[0];
        
        console.log(`\n将插入 1 个静态广告位:`);
        console.log(`- 广告位 1: ${firstDetailAd.id} (插入到main 标签前)`);
        
        // 创建静态广告代码
        const adHtml = `
        <!-- 第1个广告位 -->
        <div class="ads">
            <div id="${firstDetailAd.id}"></div>
        </div>

        `;

        // 在 main 标签前插入广告代码
        const mainPattern = /<main\s*[^>]*>/;
        const mainMatch = detailContent.match(mainPattern);
        
        if (mainMatch) {
            detailContent = detailContent.replace(mainPattern, adHtml + mainMatch[0]);
        } else {
            console.warn('未找到 main 元素，尝试插入到 body 开始处');
            const bodyPattern = /<body\s*[^>]*>/;
            const bodyMatch = detailContent.match(bodyPattern);
            if (bodyMatch) {
                detailContent = detailContent.replace(bodyPattern, bodyMatch[0] + adHtml);
            }
        }

        // 写入更新后的内容
        fs.writeFileSync(detailPath, detailContent, 'utf8');
        console.log('\n✅ detail.html 已成功更新为静态广告模式!');
        console.log(`💡 已直接在 HTML 中插入 1 个静态广告位`);
        console.log(`   - 广告位1: ${firstDetailAd.id} (main 标签前)`);
        
    } catch (error) {
        console.error('处理 detail.html 文件失败:', error.message);
    }
}

// 主函数
function main() {
    const args = process.argv.slice(2);
    
    console.log('=== 动态广告插入工具 ===\n');
    
    if (args.length === 0 || args.includes('all')) {
        console.log('🚀 全量模式：同时处理 index.html 和 detail.html 文件\n');
        
        console.log('📄 步骤 1/2: 开始处理 index.html...\n');
        processIndexFile();
        
        console.log('\n' + '='.repeat(50));
        console.log('📄 步骤 2/2: 开始处理 detail.html...\n');
        processDetailFile();
        
        console.log('\n' + '='.repeat(50));
        console.log('🎉 全部完成！两个文件都已成功处理');
        console.log('💡 现在 index.html 使用混合广告模式（静态+动态间隔插入）');
        
    } else if (args.includes('index')) {
        console.log('📄 处理 index.html 文件\n');
        processIndexFile();
        
    } else if (args.includes('detail')) {
        console.log('📄 处理 detail.html 文件\n');
        processDetailFile();
        
    } else {
        console.log('❌ 无效参数。使用: node TransformationID.js [index|detail|all]');
    }
}

// 运行主函数
if (require.main === module) {
    main();
}

// 导出函数供其他脚本使用
module.exports = {
    processIndexFile,
    processDetailFile,
    readBannerAdList,
    generateDynamicAdScript
};
