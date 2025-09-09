// 自动生成的详情页广告配置文件 - 生成时间: 2025/9/9 13:57:09

// 横幅广告配置列表
const bannerAdList = [
  {
    id: "div-gpt-ad-1756867140947-0",
    size: [300, 250],
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail1",
    divId: "div-gpt-ad-1756867140947-0"
  },
  {
    id: "div-gpt-ad-1756867155577-0",
    size: [300, 250],
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail2",
    divId: "div-gpt-ad-1756867155577-0"
  },
  {
    id: "div-gpt-ad-1756867169581-0",
    size: [300, 250],
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail3",
    divId: "div-gpt-ad-1756867169581-0"
  },
  {
    id: "div-gpt-ad-1756867184207-0",
    size: [300, 250],
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail4",
    divId: "div-gpt-ad-1756867184207-0"
  },
  {
    id: "div-gpt-ad-1756867219637-0",
    size: [300, 250],
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail5",
    divId: "div-gpt-ad-1756867219637-0"
  }
];

// 锚点广告配置列表
const anchorAdList = [
  {
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_detail_anchor"
  }
];

// 插页广告配置列表
const interstitialAdList = [
  {
    slot: "/23311061561/xsgread.top_1005/xsgread.top_1005_inter"
  }
];

// 广告管理代码
const checkGoogleAdSenseLoaded = () => {
  return window.googletag &&
    typeof window.googletag.defineSlot === 'function' &&
    typeof window.googletag.pubads === 'function' &&
    typeof window.googletag.enableServices === 'function' &&
    typeof window.googletag.display === 'function';
};

// 其他广告管理函数...
const loadBannerAd = (slotName, size, divId) => {
  try {
    console.log("Loading banner ad:", divId);
    if (!slotName) return;
    const slot = window.googletag.defineSlot(slotName, size, divId);
    if (slot) {
      slot.addService(window.googletag.pubads());
    }
  } catch (error) {
    console.error("Error loading banner ad:", error);
  }
};

const loadAnchorAd = (slotName) => {
  if (!slotName) return;
  try {
    const anchorSlot = googletag.defineOutOfPageSlot(slotName, googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
    if (anchorSlot) {
      anchorSlot.setTargeting("test", "anchor").addService(googletag.pubads());
    }
  } catch (error) {
    console.error("Error loading anchor ad:", error);
  }
};

const loadInterstitialAd = (slotName) => {
  if (!slotName) return;
  try {
    const interstitialSlot = window.googletag.defineOutOfPageSlot(slotName, googletag.enums.OutOfPageFormat.INTERSTITIAL);
    if (interstitialSlot) {
      interstitialSlot.addService(googletag.pubads()).setConfig({
        interstitial: { triggers: { navBar: true, unhideWindow: true } }
      });
    }
  } catch (error) {
    console.error("Error loading interstitial ad:", error);
  }
};

const initializeAllAds = () => {
  if (!checkGoogleAdSenseLoaded()) {
    setTimeout(initializeAllAds, 100);
    return;
  }
  
  bannerAdList.forEach(ad => loadBannerAd(ad.slot, ad.size, ad.divId));

  // 直接加载详情页锚点广告
  anchorAdList.forEach(ad => loadAnchorAd(ad.slot));
  
  // 加载插页广告
  interstitialAdList.forEach(ad => loadInterstitialAd(ad.slot));
  
  window.googletag.pubads().enableSingleRequest();
  window.googletag.enableServices();
  
  console.log("✅ 所有广告位定义完成。");
  console.log("🔍 正在检查并显示已存在的静态广告...");

  // 仅显示页面加载时已存在的广告（静态广告）
  googletag.cmd.push(function() {
    bannerAdList.forEach(ad => {
        const element = document.getElementById(ad.id);
        if (element) {
         //   console.log(`🎯 发现静态广告，立即显示: ${ad.id}`);
            googletag.display(ad.id);
        } else {
         //   console.log(`⏳ 跳过不存在的动态广告容器: ${ad.id}`);
        }
    });
  });
};

// 全局函数：显示单个动态广告
window.displayDynamicAd = (adId) => {
    googletag.cmd.push(function() {
        console.log(`📡 接收到显示请求，准备显示动态广告: ${adId}`);
        const element = document.getElementById(adId);
        if (element) {
            try {
                googletag.display(adId);
                console.log(`✅ 成功显示动态广告: ${adId}`);
            } catch (error) {
                console.error(`❌ 显示动态广告失败: ${adId}`, error);
            }
        } else {
            console.error(`❌ 找不到动态广告容器: ${adId}`);
        }
    });
};

// 全局函数：显示所有动态广告
window.displayAllDynamicAds = () => {
  if (!checkGoogleAdSenseLoaded() || !window.googletag) {
    console.log("⏳ Google GPT未准备好，100ms后重试批量显示");
    setTimeout(window.displayAllDynamicAds, 100);
    return;
  }
  
  let displayedCount = 0;
  bannerAdList.forEach(ad => {
    const element = document.getElementById(ad.id);
    if (element) {
      try {
        window.googletag.display(ad.id);
        displayedCount++;
        console.log("🎯 批量显示广告成功:", ad.id);
      } catch (error) {
        console.error("❌ 批量显示广告失败:", ad.id, error);
      }
    }
  });
  console.log(`📊 批量显示完成，成功显示 ${displayedCount}/${bannerAdList.length} 个广告`);
};

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAllAds);
  } else {
    initializeAllAds();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { bannerAdList, anchorAdList, interstitialAdList };
}
