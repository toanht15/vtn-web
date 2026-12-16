# Font của site

`app/layout.tsx` nạp Roboto bằng `next/font/local` từ thư mục này, nên `next build` (CI, Docker, VPS)
không cần mạng tới `fonts.googleapis.com` / `fonts.gstatic.com`.

| File | Là gì |
|---|---|
| `Roboto-latin-vietnamese.woff2` | Roboto 3.015, variable font trục `wght` 100–900 (`wdth` cố định 100), cắt theo subset latin + latin-ext + vietnamese (+ ≈ ≤ ≥ ≠) |
| `OFL.txt` | Giấy phép SIL Open Font License 1.1 của Roboto — phải đi kèm file font |
| `build-roboto.py` | Script dựng lại file woff2 từ file gốc |

## Nguồn và giấy phép

- Nguồn: [google/fonts](https://github.com/google/fonts) — `ofl/roboto/Roboto[wdth,wght].ttf`,
  commit `1c627bfa375fc51cf86fabeca4f6e08a95f0aa5c` (27/04/2026), Version 3.015 — cùng phiên bản
  Google Fonts đang phục vụ (`fonts.gstatic.com/s/roboto/v51`).
  SHA-256 file gốc: `d7598e12c5dbef095ff8272cfc55da0250bd07fbdecbac8a530b9b277872a134`.
- Tác giả: The Roboto Project Authors (Christian Robertson, ParaType, Font Bureau) —
  <https://github.com/googlefonts/roboto-classic>.
- Giấy phép: **SIL Open Font License 1.1** (`OFL.txt`). Được dùng, nhúng vào web và phân phối lại
  bản đã cắt subset; không được bán riêng file font.

## Dựng lại / thêm ký tự

Chỉ cần khi đổi phiên bản Roboto hoặc thêm subset. Sửa `RANGES` trong `build-roboto.py` rồi:

```bash
curl -L -o /tmp/Roboto-VF.ttf "https://github.com/google/fonts/raw/main/ofl/roboto/Roboto%5Bwdth,wght%5D.ttf"
python3 -m venv /tmp/venv-font && /tmp/venv-font/bin/pip install fonttools==4.69.1 brotli==1.2.1
/tmp/venv-font/bin/python app/fonts/build-roboto.py /tmp/Roboto-VF.ttf app/fonts/Roboto-latin-vietnamese.woff2
```

Script cho ra đúng từng byte với cùng file gốc và cùng phiên bản fonttools/brotli: bản hiện tại có
SHA-256 `e89c15bb19a5d6546233ba8c71a61f4787cff1ee73d356bbef80d1d368964642`. Đổi file thì ghi lại commit
và hai SHA-256 mới ở đây. Các ký tự Roboto không có (mũi tên ← →, ✓, emoji)
vẫn rơi về font dự phòng của hệ thống như trước.
