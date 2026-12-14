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
    fallbackVersion: '5.0.9',
    fallbackDate: '2026-12-14',
    fallbackSizeBytes: 66545778,
    fallbackSha256: '6b5180e4078a331b29356338d865e51a080e042366c3fe3c2bbd414528edfc9b',
  },

  // 3C. FILE CÀI ĐẶT IOS (.IPA)
  ios: {
    ipaUrl:
      'https://github.com/Kang210706/khangamnhac-ios/releases/download/ios-latest/KhangMusic-iOS.ipa',
    fileName: 'KhangMusic-iOS.ipa',
    fallbackVersion: '5.0.9',
    fallbackDate: '2026-12-14',
    fallbackSizeBytes: 9717751,
    fallbackSha256: 'e1db9b535da1c0681163fea67575f5585dc6fe17c57c93f33af68e9793925456',
    altStoreSourceUrl: 'https://khangmusic-web.vercel.app/altstore.json',
  },

  // 4. HƯỚNG DẪN CÀI ĐẶT NHANH TRÊN WINDOWS
  installGuide: {
    title: 'Hướng dẫn cài đặt nhanh',
    installerFileName: 'Khang.Music.Setup.exe',
  },
};
