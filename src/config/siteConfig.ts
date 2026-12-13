/**
 * ============================================================================
 * KHANG MUSIC WEB — FILE CẤU HÌNH DUY NHẤT (SITE CONFIG)
 * ============================================================================
 * Mọi nội dung chữ, link tải Windows (.exe), hướng dẫn cài đặt và thông số
 * hiệu ứng nền động đều tập trung tại đây để bạn chỉnh sửa nhanh trong 10 giây.
 * ============================================================================
 */

export const siteConfig = {
  // 1. NHẬN DIỆN THƯƠNG HIỆU
  brand: {
    wordmark: 'KHANG MUSIC',
    badge: 'WINDOWS • ANDROID • IOS',
    title: 'Khang Music',
    subtitle: 'Trải nghiệm nghe nhạc không quảng cáo trên Windows, Android & iOS.',
    author: 'Nguyễn Trọng Khang',
    email: 'khang.nguyen.eng@gmail.com',
    githubUrl: 'https://github.com/Kang210706/KhangMusic',
    releasesUrl: 'https://github.com/Kang210706/KhangMusic/releases',
  },

  // 2. ĐỒNG BỘ TỰ ĐỘNG GITHUB RELEASES & GHI ĐÈ LINK THỦ CÔNG
  github: {
    /** Repo chứa bản cài Windows (.exe) */
    desktopRepo: 'Kang210706/KhangMusic',
    /** Thời gian cache kết quả GitHub API (phút) — giữ ngắn để bản mới lên nhanh */
    cacheMinutes: 1,

    /**
     * GHI ĐÈ LINK TẢI THỦ CÔNG:
     * - Để chuỗi rỗng "" để tự động lấy link .exe mới nhất từ GitHub Releases.
     * - Điền link trực tiếp (Google Drive, GitHub, Cloudflare...) nếu muốn ghi đè.
     */
    manualOverrides: {
      version: '',
      windowsUrl: '',
    },
  },

  // 3. DỮ LIỆU DỰ PHÒNG KHI OFFLINE HOẶC GITHUB CHƯA PHẢN HỒI
  fallback: {
    version: '',
    windowsUrl: 'https://github.com/Kang210706/KhangMusic/releases/latest',
  },

  // 3B. FILE CÀI ĐẶT ANDROID (.APK)
  android: {
    apkUrl:
      'https://github.com/Kang210706/khangamnhac-ios/releases/download/android-latest/KhangMusic.apk',
    fileName: 'KhangMusic.apk',
    fallbackVersion: '5.0.2',
    fallbackDate: '2026-12-13',
    fallbackSizeBytes: 66381938,
    fallbackSha256: 'cc90d9c3e0ed872032abd8c826dda2c2a1e15b42eb989a6a5e99500d0527d286',
  },

  // 3C. FILE CÀI ĐẶT IOS (.IPA)
  ios: {
    ipaUrl:
      'https://github.com/Kang210706/khangamnhac-ios/releases/download/ios-latest/KhangMusic-iOS.ipa',
    fileName: 'KhangMusic-iOS.ipa',
    fallbackVersion: '5.0.2',
    fallbackDate: '2026-12-13',
    fallbackSizeBytes: 9691608,
    fallbackSha256: 'e6aed4c7f47ac1f59eb3f6fa4bd2ca94603c9f91fff06f35d931b5a9c6ce6da6',
    altStoreSourceUrl: 'https://khangmusic-web.vercel.app/altstore.json',
  },

  // 4. HƯỚNG DẪN CÀI ĐẶT NHANH TRÊN WINDOWS
  installGuide: {
    title: 'Hướng dẫn cài đặt nhanh',
    installerFileName: 'Khang.Music.Setup.exe',
  },
};
