# Hướng dẫn sửa web Khang Music (Nhanh trong 10 giây)

Mọi nội dung đều nằm trong **1 file duy nhất**: `src/config/siteConfig.ts`.

1. **Đổi tiêu đề, phụ đề, tên tác giả hoặc link GitHub:** sửa mục `brand`.
2. **Đổi repo GitHub tự động lấy file `.exe` mới nhất:** sửa `github.desktopRepo`.
3. **Gắn link tải `.exe` thủ công (ghi đè GitHub):** điền URL vào `github.manualOverrides.windowsUrl` (để `""` sẽ tự lấy từ GitHub Releases).
4. **Sửa tên file trong hướng dẫn cài đặt:** sửa `installGuide.installerFileName`.
5. **Chỉnh số lượng hạt electron hoặc nhịp đập loa:** sửa mục `canvasEffects`.
6. **Chạy thử & đóng gói:** `npm run dev` để xem trực tiếp, `npm run build` để tạo bản phát hành `dist/`.
