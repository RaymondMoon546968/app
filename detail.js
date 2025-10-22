
class ArticleDetailPage {
  constructor() {
    this.articleId = this.getUrlParam("id");

   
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
     
      const healthsUrl = `healths/${this.articleId}/data.json`;

      const healthsResponse = await fetch(healthsUrl);

      if (healthsResponse.ok) {
        const healthsArticle = await healthsResponse.json();

        this.renderArticle(healthsArticle);
        this.renderRecommendedArticles();
        return;
      }

     
      const dbResponse = await fetch("public/data/db.json");

      if (!dbResponse.ok) {
        throw new Error(`Failed to load db.json: ${dbResponse.status}`);
      }

      const dbData = await dbResponse.json();

      const dbArticle = dbData.find((a) => a.id === this.articleId);

      if (!dbArticle) {
        this.showError("Article Not Found");
        return;
      }

     
      this.renderArticle(dbArticle, true);
      this.renderRecommendedArticles();
    } catch (error) {
      this.showError("Failed to Load Article: " + error.message);
    }
  }

  renderArticle(article, isDbArticle = false) {
   
    document.title = `${article.title} - Health News`;

   
    document.getElementById("articleTitle").textContent = article.title;

   
    const articleType = document.getElementById("articleType");
    if (article.type) {
      articleType.textContent = this.decodeUnicode(article.type);
    } else {
      articleType.textContent = "-";
    }

    const articleTime = document.getElementById("articleTime");
    if (article.create_time) {
      articleTime.textContent = this.formatTime(article.create_time);
    } else {
      articleTime.textContent = "-";
    }

   
    const articleSection = document.getElementById("articleSection");
    const sectionText = document.getElementById("sectionText");
    if (article.section) {
      sectionText.textContent = this.decodeUnicode(article.section);
      articleSection.style.display = "block";
    } else {
      articleSection.style.display = "none";
    }

   
    this.renderArticleContent(article, isDbArticle);
  }

  renderArticleContent(article, isDbArticle = false) {
    const contentContainer = document.getElementById("articleContent");

    if (isDbArticle) {
     
      contentContainer.innerHTML = `
                        <p>This article is available in the healths folder. Please check the corresponding data.json file for full content.</p>
                        <p>Article Type: ${
                          this.decodeUnicode(article.type) || "Unknown"
                        }</p>
                        <p>Created: ${
                          article.create_time
                            ? this.formatTime(article.create_time)
                            : "Unknown"
                        }</p>
                    `;
      return;
    }

   
    if (article.content && Array.isArray(article.content)) {
     
      const htmlContent = article.content
        .map((contentItem) => {
         
          const decodedContent = this.decodeUnicode(contentItem);
          return decodedContent;
        })
        .join("");

     
      const loading = contentContainer.querySelector(".loading");
      if (loading) {
        loading.style.display = "none";
      }

     
      this.distributeContentToArticleItems(contentContainer, htmlContent);

     
      this.wrapTablesResponsive(contentContainer);
    } else if (article.section) {
     
      const sectionContent = `
                        <p>${this.decodeUnicode(article.section)}</p>
                        <p>Full content is being loaded...</p>
                    `;

     
      const processedSectionContent = insertAdsAfterPTags(sectionContent);
      contentContainer.innerHTML = processedSectionContent;
    } else {
      contentContainer.innerHTML = "<p>Content not available</p>";
    }
  }

 
  distributeContentToArticleItems(contentContainer, htmlContent) {
   
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlContent;

   
    const fullText = this.extractFullText(tempDiv);

   
    const images = this.extractImages(tempDiv);

   
    const textChunks = this.splitTextIntoParagraphs(fullText, 270, 300);

   
    const finalChunks = this.combineImagesWithParagraphs(textChunks, images);

   
    const articleItems = Array.from(
      contentContainer.querySelectorAll(".article-item")
    );

   
    while (articleItems.length < finalChunks.length) {
      const newArticleItem = document.createElement("div");
      newArticleItem.className = "article-item";
      contentContainer.appendChild(newArticleItem);
      articleItems.push(newArticleItem);
    }

   
    finalChunks.forEach((chunk, index) => {
      if (index < articleItems.length) {
        articleItems[index].innerHTML = "";

        chunk.elements.forEach((element) => {
          articleItems[index].appendChild(element);
        });
      }
    });

    }

 
  extractFullText(htmlElement) {
    let text = "";

    function extractText(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        node.tagName !== "IMG"
      ) {
       
        if (
          ["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6"].includes(
            node.tagName
          )
        ) {
          if (text && !text.endsWith(" ")) {
            text += " ";
          }
        }

        for (let child of node.childNodes) {
          extractText(child);
        }

        if (
          ["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6"].includes(
            node.tagName
          )
        ) {
          if (text && !text.endsWith(" ")) {
            text += " ";
          }
        }
      }
    }

    extractText(htmlElement);
    return text.replace(/\s+/g, " ").trim();
  }

 
  extractImages(htmlElement) {
    const images = [];
    const imgElements = htmlElement.querySelectorAll("img");

    imgElements.forEach((img, index) => {
      images.push({
        element: img.cloneNode(true),
        originalIndex: index,
      });
    });

    return images;
  }

 
  splitTextIntoParagraphs(text, minLength = 270, maxLength = 300) {
    const paragraphs = [];
    let currentText = text;

    while (currentText.length > 0) {
      if (currentText.length <= maxLength) {
       
        if (currentText.trim()) {
          const p = document.createElement("p");
          p.textContent = currentText.trim();
          paragraphs.push(p);
        }
        break;
      }

     
      const splitResult = this.findBestSplitPoint(
        currentText,
        minLength,
        maxLength
      );

      if (splitResult.beforeSplit.trim()) {
        const p = document.createElement("p");
        p.textContent = splitResult.beforeSplit.trim();
        paragraphs.push(p);
      }

      currentText = splitResult.afterSplit;
    }

    return paragraphs;
  }

 
  findBestSplitPoint(text, minLength, maxLength) {
    const punctuationRegex = /[。！？；，、：\.\!\?\;\,]/;

    if (text.length <= maxLength) {
      return { beforeSplit: text, afterSplit: "" };
    }

   
    let bestSplitIndex = -1;
    for (
      let i = Math.min(maxLength - 1, text.length - 1);
      i >= minLength;
      i--
    ) {
      if (punctuationRegex.test(text[i])) {
        bestSplitIndex = i + 1;
        break;
      }
    }

    if (bestSplitIndex > 0) {
      return {
        beforeSplit: text.substring(0, bestSplitIndex),
        afterSplit: text.substring(bestSplitIndex),
      };
    } else {
     
      return {
        beforeSplit: text.substring(0, maxLength),
        afterSplit: text.substring(maxLength),
      };
    }
  }

 
  combineImagesWithParagraphs(paragraphs, images) {
    const chunks = [];

    paragraphs.forEach((paragraph, index) => {
      if (index === 0) {
       
        const firstChunk = { elements: [] };

       
        images.forEach((image) => {
          firstChunk.elements.push(image.element);
        });

       
        firstChunk.elements.push(paragraph);

        chunks.push(firstChunk);
      } else {
       
        chunks.push({
          elements: [paragraph],
        });
      }
    });

    return chunks;
  }

 
  extractMixedContent(htmlElement) {
    const mixedContent = [];

    function extractContent(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.trim();
        if (text) {
          mixedContent.push({
            type: "text",
            content: text,
          });
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName === "IMG") {
         
          mixedContent.push({
            type: "img",
            element: node,
            content: "",
          });
        } else {
         
          if (
            ["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6"].includes(
              node.tagName
            )
          ) {
            if (
              mixedContent.length > 0 &&
              mixedContent[mixedContent.length - 1].type === "text"
            ) {
              mixedContent[mixedContent.length - 1].content += " ";
            }
          }

         
          for (let child of node.childNodes) {
            extractContent(child);
          }

         
          if (
            ["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6"].includes(
              node.tagName
            )
          ) {
            if (
              mixedContent.length > 0 &&
              mixedContent[mixedContent.length - 1].type === "text"
            ) {
              mixedContent[mixedContent.length - 1].content += " ";
            }
          }
        }
      }
    }

    extractContent(htmlElement);

   
    const consolidated = [];
    for (let i = 0; i < mixedContent.length; i++) {
      const current = mixedContent[i];
      if (current.type === "text") {
       
        if (
          consolidated.length > 0 &&
          consolidated[consolidated.length - 1].type === "text"
        ) {
          consolidated[consolidated.length - 1].content +=
            " " + current.content;
        } else {
          consolidated.push({
            type: "text",
            content: current.content.replace(/\s+/g, " ").trim(),
          });
        }
      } else {
        consolidated.push(current);
      }
    }

    return consolidated;
  }

 
  smartSplitMixedContent(mixedContent, minLength = 270, maxLength = 300) {
    const chunks = [];
    let currentChunk = [];
    let currentTextLength = 0;

    for (let i = 0; i < mixedContent.length; i++) {
      const item = mixedContent[i];

      if (item.type === "img") {
       
        currentChunk.push(item);
      } else if (item.type === "text") {
        const text = item.content;

       
        if (
          currentTextLength + text.length > maxLength &&
          currentTextLength >= minLength
        ) {
         
          const splitResult = this.splitTextAtPunctuation(
            text,
            maxLength - currentTextLength
          );

          if (splitResult.beforeSplit.trim()) {
            currentChunk.push({
              type: "text",
              content: splitResult.beforeSplit.trim(),
            });
          }

         
          if (currentChunk.length > 0) {
            chunks.push({ content: currentChunk });
          }

         
          currentChunk = [];
          currentTextLength = 0;

          if (splitResult.afterSplit.trim()) {
            currentChunk.push({
              type: "text",
              content: splitResult.afterSplit.trim(),
            });
            currentTextLength = splitResult.afterSplit.length;
          }
        } else {
         
          currentChunk.push(item);
          currentTextLength += text.length;
        }
      }
    }

   
    if (currentChunk.length > 0) {
      chunks.push({ content: currentChunk });
    }

    return chunks;
  }

 
  splitTextAtPunctuation(text, maxLength) {
    const punctuationRegex = /[。！？；，、：\.\!\?\;\,]/;

    if (text.length <= maxLength) {
      return { beforeSplit: text, afterSplit: "" };
    }

   
    let bestSplitIndex = -1;
    for (let i = Math.min(maxLength - 1, text.length - 1); i >= 0; i--) {
      if (punctuationRegex.test(text[i])) {
        bestSplitIndex = i + 1;
        break;
      }
    }

    if (bestSplitIndex > 0) {
      return {
        beforeSplit: text.substring(0, bestSplitIndex),
        afterSplit: text.substring(bestSplitIndex),
      };
    } else {
     
      return {
        beforeSplit: text.substring(0, maxLength),
        afterSplit: text.substring(maxLength),
      };
    }
  }

 
  wrapTablesResponsive(container) {
    const tables = container.querySelectorAll("table");
    tables.forEach((table) => {
     
      if (!table.parentElement.classList.contains("table-responsive")) {
       
        const wrapper = document.createElement("div");
        wrapper.classList.add("table-responsive");

       
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
    });
  }

  renderRecommendedArticles() {
    try {
     
      if (
        window.healthNewsApp &&
        window.healthNewsApp.articles &&
        window.healthNewsApp.articles.length > 0
      ) {
        this.renderDetailPageRecommendedArticles(this.articleId);
      } else {
       
        setTimeout(() => {
          this.renderRecommendedArticles();
        }, 1000);
      }
    } catch (error) {
     
    }
  }

 
  renderDetailPageRecommendedArticles(currentId) {
    const recommendedContainer = document.querySelector("#recommendedArticles");
    if (!recommendedContainer) return;

    const recommended = window.healthNewsApp.getRecommendedArticles(
      currentId,
      4
    );

    recommendedContainer.innerHTML = recommended
      .map(
        (article) => `
                    <div class="article-card-simple" data-id="${article.id}">
                        <div class="article-image-simple">
                            <img src="${window.healthNewsApp.getArticleImage(
                              article
                            )}" alt="${
          article.title
        }" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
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
                        <h3 class="article-title-simple">${this.truncateTextToLines(
                          article.title,
                          3
                        )}</h3>
                    </div>
                `
      )
      .join("");

   
    this.bindDetailPageRecommendedEvents();
  }

  bindDetailPageRecommendedEvents() {
    const recommendedCards = document.querySelectorAll(".article-card-simple");
    recommendedCards.forEach((card) => {
      card.addEventListener("click", (e) => {
        const articleId = card.dataset.id;
        window.location.href =
          `detail.html?id=${articleId}` +
          (window.channel ? "?channel=" + window.channel : "");
      });
    });
  }

  truncateTextToLines(text, maxLines = 3) {
    if (!text) return "";
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = text;
    const plainText = tempDiv.textContent || tempDiv.innerText || "";
    const avgCharsPerLine = 25;
    const maxChars = avgCharsPerLine * maxLines;
    if (plainText.length <= maxChars) {
      return text;
    }
    const truncated = plainText.substring(0, maxChars - 3);
    return truncated + "...";
  }

  formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }

  getUrlParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  }

 
  generateRandomArticleId() {
   
    const randomId = Math.floor(Math.random() * 130) + 1;
    return randomId.toString();
  }

  decodeUnicode(str) {
    if (!str) return "";

   
    const textarea = document.createElement("textarea");
    textarea.innerHTML = str;
    let decoded = textarea.value;

   
    decoded = decoded.replace(/\\u0026/g, "&");
    decoded = decoded.replace(/\\u0020/g, " ");
    decoded = decoded.replace(/\\u00A0/g, " ");

   
    decoded = decoded.replace(/\\u003c/g, "<");
    decoded = decoded.replace(/\\u003e/g, ">");
    decoded = decoded.replace(/\\u003d/g, "=");
    decoded = decoded.replace(/\\u0022/g, '"');
    decoded = decoded.replace(/\\u0027/g, "'");
    decoded = decoded.replace(/\\u002f/g, "/");
    decoded = decoded.replace(/\\u005c/g, "\\");
    decoded = decoded.replace(/\\u002d/g, "-");
    decoded = decoded.replace(/\\u005f/g, "_");
    decoded = decoded.replace(/\\u0028/g, "(");
    decoded = decoded.replace(/\\u0029/g, ")");
    decoded = decoded.replace(/\\u005b/g, "[");
    decoded = decoded.replace(/\\u005d/g, "]");
    decoded = decoded.replace(/\\u007b/g, "{");
    decoded = decoded.replace(/\\u007d/g, "}");
    decoded = decoded.replace(/\\u003a/g, ":");
    decoded = decoded.replace(/\\u003b/g, ";");
    decoded = decoded.replace(/\\u002c/g, ",");
    decoded = decoded.replace(/\\u002e/g, ".");
    decoded = decoded.replace(/\\u0021/g, "!");
    decoded = decoded.replace(/\\u003f/g, "?");
    decoded = decoded.replace(/\\u0040/g, "@");
    decoded = decoded.replace(/\\u0023/g, "#");
    decoded = decoded.replace(/\\u0024/g, "$");
    decoded = decoded.replace(/\\u0025/g, "%");
    decoded = decoded.replace(/\\u005e/g, "^");
    decoded = decoded.replace(/\\u0026/g, "&");
    decoded = decoded.replace(/\\u002a/g, "*");
    decoded = decoded.replace(/\\u002b/g, "+");
    decoded = decoded.replace(/\\u007c/g, "|");
    decoded = decoded.replace(/\\u007e/g, "~");
    decoded = decoded.replace(/\\u0060/g, "`");

   
    decoded = decoded.replace(/\?nbsp;/g, " ");
    decoded = decoded.replace(/\?lt;/g, "<");
    decoded = decoded.replace(/\?gt;/g, ">");
    decoded = decoded.replace(/\?amp;/g, "&");
    decoded = decoded.replace(/\?quot;/g, '"');
    decoded = decoded.replace(/\?39;/g, "'");

   
    decoded = decoded.replace(/\uFFFD/g, "");
    decoded = decoded.replace(/\uFFFE/g, "");
    decoded = decoded.replace(/\uFEFF/g, "");

   
    decoded = decoded.replace(/&nbsp;/g, " ");
    decoded = decoded.replace(/&lt;/g, "<");
    decoded = decoded.replace(/&gt;/g, ">");
    decoded = decoded.replace(/&amp;/g, "&");
    decoded = decoded.replace(/&quot;/g, '"');
    decoded = decoded.replace(/&#39;/g, "'");
    decoded = decoded.replace(/&#160;/g, " ");
    decoded = decoded.replace(/&#xa0;/g, " ");

   
    decoded = decoded.replace(/\?\/span>/g, "</span>");
    decoded = decoded.replace(/\?\/div>/g, "</div>");
    decoded = decoded.replace(/\?\/p>/g, "</p>");
    decoded = decoded.replace(/\?\/h[1-6]>/g, "</h$1>");
    decoded = decoded.replace(/\?\/strong>/g, "</strong>");
    decoded = decoded.replace(/\?\/em>/g, "</em>");
    decoded = decoded.replace(/\?\/b>/g, "</b>");
    decoded = decoded.replace(/\?\/i>/g, "</i>");
    decoded = decoded.replace(/\?\/u>/g, "</u>");

   
    decoded = decoded.replace(/\?span/g, "<span");
    decoded = decoded.replace(/\?div/g, "<div");
    decoded = decoded.replace(/\?p/g, "<p");
    decoded = decoded.replace(/\?h([1-6])/g, "<h$1");
    decoded = decoded.replace(/\?strong/g, "<strong");
    decoded = decoded.replace(/\?em/g, "<em>");
    decoded = decoded.replace(/\?b/g, "<b");
    decoded = decoded.replace(/\?i/g, "<i");
    decoded = decoded.replace(/\?u/g, "<u");

   
    decoded = decoded.replace(/\?=/g, "=");
    decoded = decoded.replace(/\?>/g, ">");

   
    decoded = decoded.replace(/\?[a-zA-Z0-9#\/]+/g, " ");

   
    decoded = decoded.replace(/[\uFFFD\uFFFE\uFEFF]/g, "");

    return decoded;
  }

  showError(message) {
    const contentContainer = document.getElementById("articleContent");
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
   
    this.initSidebar();

   
    this.bindSmartBackButton();

    // 初始化任务计时器
    this.initTaskTimer();
  }

 
  initSidebar() {
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarMenu = document.getElementById("sidebarMenu");
    const sidebarClose = document.getElementById("sidebarClose");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (sidebarToggle) {
      sidebarToggle.addEventListener("click", () => {
        this.openSidebar();
      });
    }

    if (sidebarClose) {
      sidebarClose.addEventListener("click", () => {
        this.closeSidebar();
      });
    }

    if (sidebarOverlay) {
      sidebarOverlay.addEventListener("click", () => {
        this.closeSidebar();
      });
    }

   
    this.bindSidebarNavigation();
  }

 
  bindSidebarNavigation() {
    const sidebarItems = document.querySelectorAll(".sidebar-item");

    sidebarItems.forEach((item) => {
      const href = item.getAttribute("href");

      item.addEventListener("click", (e) => {
        e.preventDefault();

       
        if (href) {
          window.location.href = href;
        }

       
        setTimeout(() => {
          this.closeSidebar();
        }, 100);
      });
    });
  }

 
  openSidebar() {
    const sidebarMenu = document.getElementById("sidebarMenu");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    if (sidebarMenu) {
      sidebarMenu.classList.add("active");
      document.body.style.overflow = "hidden";
    }
    if (sidebarOverlay) {
      sidebarOverlay.classList.add("active");
    }
   
    this.bindEscToClose();
  }

 
  closeSidebar() {
    const sidebarMenu = document.getElementById("sidebarMenu");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    if (sidebarMenu) {
      sidebarMenu.classList.remove("active");
      document.body.style.overflow = "";
    }
    if (sidebarOverlay) {
      sidebarOverlay.classList.remove("active");
    }
   
    this.unbindEscToClose();
  }

  bindEscToClose() {
    if (this._escHandler) return;
    this._escHandler = (e) => {
      if (e.key === "Escape") {
        this.closeSidebar();
      }
    };
    document.addEventListener("keydown", this._escHandler);
  }

  unbindEscToClose() {
    if (!this._escHandler) return;
    document.removeEventListener("keydown", this._escHandler);
    this._escHandler = null;
  }

 
  bindSmartBackButton() {
    const backButton = document.getElementById("smartBackButton");
    if (backButton) {
      backButton.addEventListener("click", (e) => {
        e.preventDefault();
        this.handleSmartBack();
      });
    }
  }

 
  handleSmartBack() {
    const referrer = document.referrer;
    const currentUrl = window.location.href;

   
    if (referrer.includes("category.html")) {
     
      window.location.href = referrer;
      return;
    }

   
    if (
      referrer.includes("index.html") ||
      referrer.includes("localhost") ||
      referrer.includes("127.0.0.1")
    ) {
     
      window.location.href =
        "index.html?fromDetail=true" +
        (window.channel ? "&channel=" + window.channel : "");
      return;
    }

   
    const urlParams = new URLSearchParams(currentUrl);
    const fromPage = urlParams.get("from");

    if (fromPage === "category") {
     
      window.location.href =
        "pages/category.html" +
        (window.channel ? "?channel=" + window.channel : "");
      return;
    }

   
    window.location.href =
      "index.html?fromDetail=true" +
      (window.channel ? "&channel=" + window.channel : "");
  }

  // 任务计时器功能
  initTaskTimer() {
    this.timerDuration = 15; // 15秒倒计时
    this.currentTime = this.timerDuration;
    this.isScrolledToBottom = false;
    this.timerStarted = false;
    this.timerCompleted = false;
    
    // 获取元素
    this.timerWidget = document.getElementById('taskTimerWidget');
    this.timerCount = document.getElementById('timerCount');
    this.progressText = document.getElementById('progressText');
    this.scrollHint = document.getElementById('scrollHint');
    this.taskComplete = document.getElementById('taskComplete');
    this.completeButton = document.getElementById('completeButton');
    this.progressCircle = document.querySelector('.progress-ring-circle');
    
    // 计算进度条相关 (r=12)
    this.circumference = 2 * Math.PI * 12;
    this.progressCircle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
    this.progressCircle.style.strokeDashoffset = 0;
    
    // 启动计时器
    this.startTimer();
    
    // 监听滚动
    this.setupScrollDetection();
    
    // 完成按钮点击事件
    this.completeButton.addEventListener('click', () => {
      this.handleTaskComplete();
    });
  }

  startTimer() {
    if (this.timerStarted) return;
    this.timerStarted = true;
    
    this.timerInterval = setInterval(() => {
      this.currentTime--;
      
      // 更新显示
      this.timerCount.textContent = `${this.currentTime}s`;
      this.progressText.textContent = this.currentTime;
      
      // 更新进度圆环
      const progress = this.currentTime / this.timerDuration;
      const offset = this.circumference * (1 - progress);
      this.progressCircle.style.strokeDashoffset = offset;
      
      // 时间到
      if (this.currentTime <= 0) {
        clearInterval(this.timerInterval);
        this.checkTaskCompletion();
      }
    }, 1000);
  }

  setupScrollDetection() {
    let scrollTimeout;
    
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      
      scrollTimeout = setTimeout(() => {
        this.checkIfScrolledToBottom();
      }, 100);
    });
  }

  checkIfScrolledToBottom() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    
    // 允许一些误差范围（50像素）
    const isAtBottom = (scrollTop + windowHeight) >= (documentHeight - 50);
    
    if (isAtBottom && !this.isScrolledToBottom) {
      this.isScrolledToBottom = true;
      
      // 更新滚动提示样式
      this.scrollHint.classList.add('completed');
      this.scrollHint.querySelector('.scroll-hint-text').textContent = 'Scrolled to bottom ✓';
      
      // 检查任务是否完成
      this.checkTaskCompletion();
    }
  }

  checkTaskCompletion() {
    // 只有当时间结束且滚动到底部时才显示完成
    if (this.currentTime <= 0 && this.isScrolledToBottom && !this.timerCompleted) {
      this.timerCompleted = true;
      this.showTaskComplete();
    } else if (this.currentTime <= 0 && !this.isScrolledToBottom) {
      // 时间到了但没滚动到底部，显示警告
      this.timerWidget.classList.add('timer-warning');
      this.scrollHint.classList.remove('completed');
      this.scrollHint.querySelector('.scroll-hint-text').textContent = 'Please scroll to bottom!';
      this.scrollHint.querySelector('.scroll-hint-text').style.color = '#fbbf24';
      this.scrollHint.querySelector('.scroll-hint-icon').style.background = 'rgba(251, 191, 36, 0.3)';
      
      // 添加震动效果
      setTimeout(() => {
        this.timerWidget.classList.remove('timer-warning');
      }, 500);
    }
  }

  showTaskComplete() {
    // 隐藏计时器内容和滚动提示
    this.timerWidget.querySelector('.timer-content').style.display = 'none';
    this.scrollHint.style.display = 'none';
    
    // 显示完成界面
    this.taskComplete.style.display = 'block';
    
    // 添加庆祝动画
    this.timerWidget.style.background = 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
  }

  handleTaskComplete() {
    // 获取下一个跳转链接（这里可以根据你的积分墙配置）
    const nextUrl = this.getNextRedirectUrl();
    
    // 可以在这里添加积分墙跳转逻辑
    if (nextUrl) {
      window.location.href = nextUrl;
    } else {
      // 如果没有配置跳转链接，回到首页
      window.location.href = 'index.html';
    }
  }

  getNextRedirectUrl() {
    // 从URL参数获取跳转链接
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirect');
    
    // 或者从某个配置文件/API获取
    // 这里返回null表示使用默认行为
    return redirectUrl;
  }
}


document.addEventListener("DOMContentLoaded", () => {
  new ArticleDetailPage();
});
