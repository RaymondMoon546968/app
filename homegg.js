// 自动生成的首页广告配置文件 - 生成时间: 2025/10/14 15:44:55

// 横幅广告配置列表
const bannerAdList = [
  {
    id: "div-gpt-ad-1760165076901-0",
    size: [300, 250],
    slot: "/23314467909/laotime.top_1003/laotime.top_1003_home1",
    divId: "div-gpt-ad-1760165076901-0"
  },
  {
    id: "div-gpt-ad-1760165094117-0",
    size: [300, 250],
    slot: "/23314467909/laotime.top_1003/laotime.top_1003_home2",
    divId: "div-gpt-ad-1760165094117-0"
  },
  {
    id: "div-gpt-ad-1760165133088-0",
    size: [300, 250],
    slot: "/23314467909/laotime.top_1003/laotime.top_1003_home3",
    divId: "div-gpt-ad-1760165133088-0"
  }
];

// 锚点广告配置列表
const anchorAdList = [
  {
    slot: "/23314467909/laotime.top_1003/laotime.top_1003_home_anchor"
  }
];

// 插页广告配置列表
const interstitialAdList = [
  {
    slot: "/23314467909/laotime.top_1003/laotime.top_1003_inter"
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

  // 直接加载首页锚点广告
  anchorAdList.forEach(ad => loadAnchorAd(ad.slot));
  
  // 加载插页广告
  interstitialAdList.forEach(ad => loadInterstitialAd(ad.slot));
  
  window.googletag.pubads().enableSingleRequest();
  window.googletag.enableServices();
  
  // 只显示DOM中已存在的广告位（首页通常广告位已预先插入）
  bannerAdList.forEach(ad => {
    const element = document.getElementById(ad.id);
    if (element) {
      try {
        window.googletag.display(ad.id);
        console.log("✅ 显示首页广告:", ad.id);
      } catch (error) {
        console.error("Error displaying home ad:", ad.id, error);
      }
    } else {
      console.log("⏳ 跳过不存在的首页广告容器:", ad.id);
    }
  });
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
