# Odometer Animation Creator

Ứng dụng Electron để tạo animation số quay (odometer) và xuất video WebM có alpha channel (nền trong suốt).

## Tính năng

- Preview animation trong thời gian thực
- Tùy chỉnh thông số: số bắt đầu, số kết thúc, thời lượng, kích thước font, màu sắc, easing
- Thanh timeline cuộn ngang đồng bộ
- Xuất video WebM với codec VP9 + yuva420p (alpha channel)
- Export 60 FPS

## Cài đặt

```bash
cd odometer-app
npm install
```

## Chạy ứng dụng

```bash
npm start
```

## Sử dụng

1. **Nhập thông số:**
   - Start Number: Số bắt đầu
   - End Number: Số kết thúc
   - Duration: Thời gian animation (giây)
   - Font Size: Kích thước chữ (px)
   - Color: Màu sắc
   - Easing: Kiểu chuyển động (linear, power1.inOut, power2.inOut, elastic.out)
   - Unit Label: Nhãn đơn vị (ví dụ: mya, km, years ago)

2. **Preview:** Click nút "Preview" để xem animation

3. **Render Video:** Click "Render Video" để xuất file .webm có alpha channel

## Yêu cầu hệ thống

- Node.js 16+
- FFmpeg (tự động cài qua ffmpeg-static)

## Công nghệ sử dụng

- Electron Forge
- React + TypeScript
- Tailwind CSS
- GSAP (animation)
- FFmpeg (encoding video)
