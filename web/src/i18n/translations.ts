import type { CloudCategory, Language, TabId } from '../types/radar';

export interface Translations {
  common: {
    loading: string;
    loadErrorTitle: string;
    loadErrorMessage: string;
    copy: string;
    copied: string;
    clearFilters: string;
    resetFilters: string;
    zeroPerMonth: string;
    footerLead: string;
    footerSub: string;
  };
  nav: {
    autoUpdated: string;
    syncing: string;
    updatedShort: string;
    share: string;
    linkCopied: string;
    shareTitle: string;
    telegram: string;
    telegramTitle: string;
    githubTitle: string;
    switchToDark: string;
    switchToLight: string;
    freeLlmStat: string;
    noCardCloudStat: string;
    tabs: Record<TabId, { label: string; shortLabel: string }>;
  };
  llm: {
    searchPlaceholder: string;
    clearSearch: string;
    allProviders: (count: number) => string;
    contextAll: string;
    toolsFilter: string;
    visionFilter: string;
    newOnlyFilter: string;
    showingCount: (shown: number, total: number) => string;
    emptyState: string;
    colModel: string;
    colProvider: string;
    colContext: string;
    colCapabilities: string;
    colRateLimit: string;
    colActions: string;
    copyConfig: string;
    openDocsTitle: string;
    docs: string;
  };
  modal: {
    close: string;
    copyOneClick: string;
    copied: string;
    envHintPrefix: string;
    rateLimitLabel: string;
    getKeyAndDocs: string;
  };
  cloud: {
    categories: Record<'ALL' | CloudCategory, string>;
    searchPlaceholder: string;
    noCardTitle: string;
    noCardDesc: string;
    noSleepTitle: string;
    noSleepDesc: string;
    postgresFilter: string;
    customDomainFilter: string;
    showingCount: (shown: number, total: number) => string;
    emptyState: string;
    statusOnline: string;
    statusCheck: string;
    statusDown: string;
    statusUnknown: string;
    badgeNoCard: string;
    badgeCardRequired: string;
    badgeNoSleep: string;
    badgeHasSleep: string;
    viewPricing: string;
  };
  laptop: {
    title: string;
    subtitle: string;
    ramHeading: string;
    vramHeading: string;
    noDiscreteGpu: string;
    filterAll: (count: number) => string;
    filterSmooth: (count: number) => string;
    filterPlayable: (count: number) => string;
    filterOverloaded: (count: number) => string;
    recommendedLabel: string;
    minVram: string;
    minRam: string;
    estSpeed: string;
    cloudFallbackCta: (name: string) => string;
  };
  composer: {
    selectorTitle: string;
    selectorSubtitle: string;
    stepFrontend: string;
    stepBackend: string;
    stepDatabase: string;
    stepLlm: string;
    hasSleepTag: string;
    noSleepTag: string;
    cardTag: string;
    presetsHeading: string;
    presetZeroSleep: string;
    presetFullstack: string;
    costBadge: string;
    blueprintTitle: string;
    optimalNoticeTitle: string;
    optimalNoticeDesc: string;
    sleepWarningTitle: (name: string) => string;
    cardWarningTitle: (name: string) => string;
    cardWarningDesc: string;
    rateLimitNoteTitle: string;
    rateLimitNoteBody: (name: string, limit: string) => string;
    downloadBtn: string;
    copyEnvBtn: string;
    copiedEnvBtn: string;
  };
  changelog: {
    emptyState: string;
    title: string;
    subtitle: string;
    eventCount: (count: number) => string;
    initialSyncBadge: string;
    autoDiffBadge: string;
    totalActive: string;
    initialAddedHeading: (count: number) => string;
    diffAddedHeading: (count: number) => string;
    removedHeading: (count: number) => string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    common: {
      loading: 'Loading Free AI & Cloud Radar datasets...',
      loadErrorTitle: 'Failed to load static JSON datasets',
      loadErrorMessage: 'Unable to load JSON files from ./data/. Run the Python data pipeline first.',
      copy: 'Copy',
      copied: 'Copied',
      clearFilters: 'Clear filters',
      resetFilters: 'Reset filters',
      zeroPerMonth: '$0/mo',
      footerLead: 'Free AI & Cloud Radar — 100% free ($0/month) automated via GitHub Actions + Static SPA.',
      footerSub: 'Data is refreshed daily. Spotted a dead link or new free model? Open an Issue or PR on GitHub.',
    },
    nav: {
      autoUpdated: 'Auto-synced:',
      syncing: 'Syncing...',
      updatedShort: 'Synced:',
      share: 'Share',
      linkCopied: 'Link copied',
      shareTitle: 'Copy shareable link with current tab & filters',
      telegram: 'Telegram',
      telegramTitle: 'Join Telegram Channel for daily free model alerts',
      githubTitle: 'View source code on GitHub',
      switchToDark: 'Switch to Dark mode',
      switchToLight: 'Switch to Light mode',
      freeLlmStat: 'Free LLM APIs',
      noCardCloudStat: 'Cloud & DB with No Credit Card',
      tabs: {
        llm: { label: 'Free LLM APIs', shortLabel: 'LLM APIs' },
        cloud: { label: 'Free Cloud & DB', shortLabel: 'Cloud & DB' },
        laptop: { label: 'Laptop Fit Check', shortLabel: 'Laptop AI' },
        composer: { label: '$0 Stack Composer', shortLabel: '$0 Stack' },
        changelog: { label: 'Live Changelog', shortLabel: 'Changelog' },
      },
    },
    llm: {
      searchPlaceholder: 'Search by model name, model_id, provider, or tag (e.g. coding, gemini, llama, qwen)...',
      clearSearch: 'Clear search',
      allProviders: (count) => `All Providers (${count})`,
      contextAll: 'Context: Any',
      toolsFilter: 'Supports Tools',
      visionFilter: 'Vision',
      newOnlyFilter: 'NEW only',
      showingCount: (shown, total) => `Showing ${shown} / ${total} models`,
      emptyState: 'No Free LLM models match your current filters.',
      colModel: 'Model & ID',
      colProvider: 'Provider',
      colContext: 'Context',
      colCapabilities: 'Capabilities',
      colRateLimit: 'Free Rate Limit',
      colActions: 'Actions',
      copyConfig: 'Copy Config',
      openDocsTitle: 'Open model documentation',
      docs: 'Docs',
    },
    modal: {
      close: 'Close modal',
      copyOneClick: '1-Click Copy',
      copied: 'Copied!',
      envHintPrefix: 'Create a free API key and set environment variable',
      rateLimitLabel: 'Rate limit:',
      getKeyAndDocs: 'Get API Key & Docs',
    },
    cloud: {
      categories: {
        ALL: 'All Services',
        'Frontend Hosting': 'Frontend',
        'Backend Hosting': 'Backend',
        Database: 'Database',
        'Storage & Auth': 'Storage & Auth',
      },
      searchPlaceholder: 'Search Postgres, Docker, S3, Auth...',
      noCardTitle: 'No Credit Card Required',
      noCardDesc: 'Sign up with email/GitHub without risking surprise billing',
      noSleepTitle: 'No Sleep (No Cold Start)',
      noSleepDesc: 'Avoid 30–50s spin-up delays during live demos or indie apps',
      postgresFilter: 'PostgreSQL',
      customDomainFilter: 'Free Custom Domain',
      showingCount: (shown, total) => `Showing ${shown} / ${total} services`,
      emptyState: 'No cloud services match all active filters.',
      statusOnline: 'Online',
      statusCheck: 'Check',
      statusDown: 'Down',
      statusUnknown: 'Link not checked yet',
      badgeNoCard: 'No-Card',
      badgeCardRequired: 'Card Required',
      badgeNoSleep: 'No-Sleep',
      badgeHasSleep: 'Auto-Sleep',
      viewPricing: 'View Pricing',
    },
    laptop: {
      title: 'Select Your Laptop / PC Hardware',
      subtitle: 'Auto-calculates optimal quantization (Q4_K_M / Q8_0), 1-click Ollama commands, and free Cloud API fallbacks.',
      ramHeading: 'System RAM',
      vramHeading: 'GPU VRAM (RTX / Apple Unified)',
      noDiscreteGpu: 'No discrete GPU',
      filterAll: (count) => `All (${count})`,
      filterSmooth: (count) => `Smooth GPU (${count})`,
      filterPlayable: (count) => `Playable CPU/RAM (${count})`,
      filterOverloaded: (count) => `Overloaded (${count})`,
      recommendedLabel: 'Recommended:',
      minVram: 'Min VRAM',
      minRam: 'Min RAM',
      estSpeed: 'Est. speed:',
      cloudFallbackCta: (name) => `Use Free Cloud instead: ${name}`,
    },
    composer: {
      selectorTitle: 'Compose Your $0/month Stack',
      selectorSubtitle: 'Every option is synced live from the Radar datasets.',
      stepFrontend: '1. Frontend Hosting',
      stepBackend: '2. Backend Hosting',
      stepDatabase: '3. Free-Tier Database',
      stepLlm: '4. Free LLM API',
      hasSleepTag: 'Auto-Sleep',
      noSleepTag: 'No-Sleep',
      cardTag: 'Card Required',
      presetsHeading: '1-Click Starter Presets',
      presetZeroSleep: 'Zero-Sleep & Zero-Card',
      presetFullstack: 'Full-Stack Postgres',
      costBadge: 'Estimated cost: $0 / month',
      blueprintTitle: 'Your Stack Architecture Card',
      optimalNoticeTitle: 'Survival-Optimized Stack:',
      optimalNoticeDesc: 'Zero components auto-sleep (No-Sleep) and zero components require a credit card (No-Card).',
      sleepWarningTitle: (name) => `Auto-Sleep Warning (${name}):`,
      cardWarningTitle: (name) => `Credit Card Required (${name}):`,
      cardWarningDesc: 'Requires card verification on signup. Switch to a No-Card alternative if you prefer cardless setup.',
      rateLimitNoteTitle: 'LLM Rate Limit Note:',
      rateLimitNoteBody: (name, limit) =>
        `${name} enforces ${limit}. Add retry/fallback to a secondary free provider to handle HTTP 429 bursts.`,
      downloadBtn: 'Download',
      copyEnvBtn: 'Copy .env.example',
      copiedEnvBtn: 'Copied .env.example',
    },
    changelog: {
      emptyState: 'No changelog events recorded yet. Run the automated pipeline to initialize data.',
      title: 'Live Changelog — Free LLM Model Updates',
      subtitle: 'Auto-diffed daily at 00:00 UTC via GitHub Actions (retains the latest 50 sync events).',
      eventCount: (count) => `${count} event${count === 1 ? '' : 's'}`,
      initialSyncBadge: 'Initial Sync',
      autoDiffBadge: 'Auto-Diff',
      totalActive: 'Total active:',
      initialAddedHeading: (count) => `Featured models at initialization (${count})`,
      diffAddedHeading: (count) => `Newly added free models (${count})`,
      removedHeading: (count) => `Removed or converted to paid (${count})`,
    },
  },
  vi: {
    common: {
      loading: 'Đang tải dữ liệu Free AI & Cloud Radar...',
      loadErrorTitle: 'Lỗi tải dữ liệu tĩnh',
      loadErrorMessage: 'Không thể tải dữ liệu JSON từ ./data/. Hãy chạy pipeline Python trước.',
      copy: 'Copy',
      copied: 'Đã copy',
      clearFilters: 'Xóa bộ lọc',
      resetFilters: 'Đặt lại bộ lọc',
      zeroPerMonth: '$0/tháng',
      footerLead: 'Free AI & Cloud Radar — Vận hành 100% miễn phí ($0/tháng) bằng GitHub Actions + Static SPA.',
      footerSub: 'Dữ liệu được kiểm tra tự động hằng ngày. Gặp link lỗi hoặc model mới? Mở Issue trên GitHub để đóng góp.',
    },
    nav: {
      autoUpdated: 'Cập nhật tự động:',
      syncing: 'Đang đồng bộ...',
      updatedShort: 'Cập nhật:',
      share: 'Chia sẻ',
      linkCopied: 'Đã copy link',
      shareTitle: 'Sao chép liên kết kèm tab và bộ lọc hiện tại',
      telegram: 'Telegram',
      telegramTitle: 'Nhận thông báo model miễn phí mới trên Telegram',
      githubTitle: 'Xem mã nguồn trên GitHub',
      switchToDark: 'Chuyển sang Dark mode',
      switchToLight: 'Chuyển sang Light mode',
      freeLlmStat: 'Free LLM APIs',
      noCardCloudStat: 'Cloud & DB không cần thẻ Visa',
      tabs: {
        llm: { label: 'Free LLM APIs', shortLabel: 'LLM APIs' },
        cloud: { label: 'Free Cloud & DB', shortLabel: 'Cloud & DB' },
        laptop: { label: 'Laptop Fit Check', shortLabel: 'Laptop AI' },
        composer: { label: '$0 Stack Composer', shortLabel: '$0 Stack' },
        changelog: { label: 'Live Changelog', shortLabel: 'Changelog' },
      },
    },
    llm: {
      searchPlaceholder: 'Tìm model theo tên, model_id, provider hoặc tag (vd: coding, gemini, llama, qwen)...',
      clearSearch: 'Xóa từ khóa',
      allProviders: (count) => `Tất cả Providers (${count})`,
      contextAll: 'Context: Tất cả',
      toolsFilter: 'Supports Tools',
      visionFilter: 'Vision (Ảnh)',
      newOnlyFilter: 'Chỉ hiện NEW',
      showingCount: (shown, total) => `Hiển thị ${shown} / ${total} models`,
      emptyState: 'Không tìm thấy Free LLM model nào khớp bộ lọc hiện tại.',
      colModel: 'Model & ID',
      colProvider: 'Provider',
      colContext: 'Context',
      colCapabilities: 'Khả năng',
      colRateLimit: 'Hạn mức (Free)',
      colActions: 'Hành động',
      copyConfig: 'Copy Config',
      openDocsTitle: 'Mở tài liệu model',
      docs: 'Docs',
    },
    modal: {
      close: 'Đóng modal',
      copyOneClick: 'Copy 1 chạm',
      copied: 'Đã copy!',
      envHintPrefix: 'Tạo khóa miễn phí và đặt biến môi trường',
      rateLimitLabel: 'Hạn mức:',
      getKeyAndDocs: 'Lấy API Key & Docs',
    },
    cloud: {
      categories: {
        ALL: 'Tất cả dịch vụ',
        'Frontend Hosting': 'Frontend',
        'Backend Hosting': 'Backend',
        Database: 'Database',
        'Storage & Auth': 'Storage & Auth',
      },
      searchPlaceholder: 'Tìm Postgres, Docker, S3, Auth...',
      noCardTitle: 'Chỉ hiện Không cần thẻ Visa',
      noCardDesc: 'Đăng ký bằng email/GitHub, không lo bị trừ tiền oan',
      noSleepTitle: 'Chỉ hiện Không ngủ đông (No Sleep)',
      noSleepDesc: 'Tránh cold start 30–50s khi demo đồ án hoặc chạy production nhỏ',
      postgresFilter: 'Hỗ trợ PostgreSQL',
      customDomainFilter: 'Custom Domain miễn phí',
      showingCount: (shown, total) => `Đang hiện ${shown} / ${total} dịch vụ`,
      emptyState: 'Không có dịch vụ nào thỏa mãn tất cả bộ lọc hiện tại.',
      statusOnline: 'Online',
      statusCheck: 'Check',
      statusDown: 'Down',
      statusUnknown: 'Chưa kiểm tra link',
      badgeNoCard: 'No-Card',
      badgeCardRequired: 'Cần thẻ Visa',
      badgeNoSleep: 'No-Sleep',
      badgeHasSleep: 'Có ngủ đông',
      viewPricing: 'Xem Pricing',
    },
    laptop: {
      title: 'Chọn cấu hình Laptop / PC của bạn',
      subtitle: 'Tự tính mức lượng tử hóa (Q4_K_M / Q8_0), lệnh Ollama 1 chạm và gợi ý Free Cloud API nếu quá tải.',
      ramHeading: 'Dung lượng RAM hệ thống',
      vramHeading: 'Dung lượng GPU VRAM (RTX / Apple Unified)',
      noDiscreteGpu: 'Không có GPU rời',
      filterAll: (count) => `Tất cả (${count})`,
      filterSmooth: (count) => `Chạy mượt GPU (${count})`,
      filterPlayable: (count) => `Chạy được CPU/RAM (${count})`,
      filterOverloaded: (count) => `Quá tải (${count})`,
      recommendedLabel: 'Gợi ý:',
      minVram: 'VRAM tối thiểu',
      minRam: 'RAM tối thiểu',
      estSpeed: 'Tốc độ ước tính:',
      cloudFallbackCta: (name) => `Dùng Free Cloud thay thế: ${name}`,
    },
    composer: {
      selectorTitle: 'Chọn 4 mảnh ghép cho Stack $0/tháng',
      selectorSubtitle: 'Tất cả lựa chọn được đồng bộ trực tiếp từ dữ liệu thật của Radar.',
      stepFrontend: '1. Frontend Hosting',
      stepBackend: '2. Backend Hosting',
      stepDatabase: '3. Database Free Tier',
      stepLlm: '4. Free LLM API',
      hasSleepTag: 'Có ngủ đông',
      noSleepTag: 'No-Sleep',
      cardTag: 'Cần thẻ',
      presetsHeading: 'Combo gợi ý 1 chạm',
      presetZeroSleep: 'Zero-Sleep & Zero-Card',
      presetFullstack: 'Full-Stack Postgres',
      costBadge: 'Chi phí ước tính: $0 / tháng',
      blueprintTitle: 'Thẻ Kiến Trúc Stack của bạn',
      optimalNoticeTitle: 'Kiến trúc tối ưu sinh tồn:',
      optimalNoticeDesc: 'Không thành phần nào bị ngủ đông (No-Sleep) và hoàn toàn không yêu cầu thẻ tín dụng (No-Card).',
      sleepWarningTitle: (name) => `Cảnh báo ngủ đông (${name}):`,
      cardWarningTitle: (name) => `Yêu cầu thẻ Visa/Master (${name}):`,
      cardWarningDesc: 'Cần xác minh thẻ khi khởi tạo tài khoản. Đổi sang dịch vụ No-Card nếu không muốn gắn thẻ.',
      rateLimitNoteTitle: 'Lưu ý Rate Limit AI:',
      rateLimitNoteBody: (name, limit) =>
        `${name} có giới hạn ${limit}. Nên thêm retry/fallback sang provider miễn phí thứ 2 nếu gặp HTTP 429.`,
      downloadBtn: 'Tải file',
      copyEnvBtn: 'Copy .env.example',
      copiedEnvBtn: 'Đã copy .env.example',
    },
    changelog: {
      emptyState: 'Chưa có sự kiện biến động nào trong changelog.json. Hãy chạy pipeline tự động để khởi tạo dữ liệu.',
      title: 'Live Changelog — Biến động Free LLM Models',
      subtitle: 'Tự động so sánh dữ liệu mỗi ngày lúc 00:00 UTC bởi GitHub Actions (lưu tối đa 50 đợt gần nhất).',
      eventCount: (count) => `${count} sự kiện`,
      initialSyncBadge: 'Khởi tạo Radar',
      autoDiffBadge: 'Auto-Diff',
      totalActive: 'Tổng hoạt động:',
      initialAddedHeading: (count) => `Model nổi bật lúc khởi tạo (${count})`,
      diffAddedHeading: (count) => `Model miễn phí vừa thêm (${count})`,
      removedHeading: (count) => `Model vừa gỡ / chuyển sang thu phí (${count})`,
    },
  },
};
