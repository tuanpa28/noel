# Thiệp Noel – Chiếc đèn ông sao

Một tấm thiệp Giáng sinh tương tác. Người nhận thắp đèn ông sao, mở năm lời chúc,
trang trí cây thông và nhận quà từ ông già Noel chạy xe Cub.

HTML/CSS/JS thuần, không cần cài đặt hay build. Mở `index.html` là chạy.

## Đưa lên GitHub Pages

1. Tạo repository công khai trên GitHub và push nhánh `main` lên.
2. Vào **Settings → Pages → Source**, chọn **GitHub Actions**.
3. Vào tab **Actions**, chạy lại workflow nếu lần đầu báo lỗi. Trang có địa chỉ
   `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

## Gửi thiệp

Kéo xuống cuối trang, điền tên người nhận, lời nhắn, người gửi rồi bấm **Tạo link thiệp**.
Nội dung nằm ngay trong link (sau dấu `#`), không lưu trên máy chủ nào.
Ai có link đều đọc được, nên đừng viết điều bí mật.

## Chỉnh sửa

| Muốn đổi | Ở đâu |
| --- | --- |
| Năm lời chúc | `WISHES` trong `js/main.js` |
| Lá thư mặc định | `paragraphs` trong `js/main.js` |
| Màu sắc, phông chữ | đầu file `css/style.css` |
| Hình vẽ | `js/art.js` |
| Nhạc | `js/audio.js` ("Đêm thánh vô cùng", 1818) |
