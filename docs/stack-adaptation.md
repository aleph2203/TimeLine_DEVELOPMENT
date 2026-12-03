# Thích ứng kiến trúc: từ Figma Make sang cấu trúc rubric

Dự án tồn tại ở **hai bản** song song, dùng chung dữ liệu và hợp đồng API.

## 1. Vì sao có hai bản?

- **Yêu cầu sản phẩm:** giữ nguyên giao diện thiết kế trên **Figma Make** (React Vite). Bản này đối chiếu pixel-perfect và là "nguồn sự thật" về UI.
- **Yêu cầu môn học (CSE122):** nộp một website cấu trúc `pages/*.html`, `css/style.css`, `css/responsive.css`, `js/main.js`, `js/api.js`, `js/modules/*`, `db.json`. Bản này **tái hiện đúng giao diện Figma** bằng HTML/CSS/JS thuần để chấm theo rubric.

Hai bản **không mâu thuẫn**: cùng token màu/font, cùng bố cục, cùng luồng nghiệp vụ, cùng dữ liệu.

## 2. Sơ đồ tổng thể

```text
                    ┌──────────────────────────┐
                    │        db.json           │  dữ liệu mẫu
                    └─────────────┬────────────┘
                                  │ scripts/build-site.mjs
              ┌───────────────────┴───────────────────┐
              │                                       │
   ┌──────────▼──────────┐                 ┌──────────▼──────────┐
   │  shared/api.js      │                 │  site/js/seed.js    │
   │  (mock API nguồn)   │                 │  (db nhúng cho web) │
   └──────────┬──────────┘                 └──────────┬──────────┘
              │                                       │
   ┌──────────▼──────────┐                 ┌──────────▼──────────┐
   │  React app (src/)   │                 │  Static site (site/)│
   │  Figma Make UI      │                 │  HTML/CSS/JS thuần  │
   └─────────────────────┘                 └─────────────────────┘
```

## 3. Bảng đối chiếu công nghệ

| Khía cạnh | Bản React (Figma) | Bản static (rubric) |
| --- | --- | --- |
| Markup | JSX | HTML5 ngữ nghĩa |
| Styling | Tailwind 4 | CSS thuần + design tokens (`site/css/style.css`) |
| Logic | TypeScript component | ES Module (`site/js/modules/*.js`) |
| Dữ liệu | `shared/api.js` (LocalStorage) | `site/js/api.js` (bản sinh tự động) |
| Điều hướng | State/route trong `App.tsx` | Đa trang HTML + `mountHeader` |
| Build | Vite | Không build (chạy trực tiếp) |
| Chạy | `pnpm dev` (cổng 8443) | `node scripts/serve-site.mjs 8450` |

## 4. Tầng runtime dùng chung (`site/js/main.js`)

Cung cấp cho mọi trang:

- **API & tiện ích:** `api, ApiError, toMessage, busy`.
- **DOM:** `$, $$, setHtml, view`.
- **Định dạng:** `esc, fmtDate, fmtDateTime, relativeTime, initials`.
- **Nhãn:** `roleLabels, statusLabels, relationLabels, badge`.
- **Trạng thái UI:** `loadingHtml, errorHtml, emptyHtml, renderError`.
- **Bố cục:** `mountHeader({area, active, guest}), mountFooter`.
- **Bảo vệ & phiên:** `guard(roles), currentUser, logout, homeFor, theme`.
- **Tương tác:** `toast, openModal, closeModal, bindModal`.
- **Trực quan hóa:** `eventVisual(event), AREAS`.

`site/css/style.css` chứa toàn bộ tokens và component; `site/css/responsive.css` chứa breakpoints 1100/900/720/480px. **Không dùng `style="..."` inline** — mọi độ rộng thanh tiến trình dùng lớp `w-0 … w-100` (bước 5%).

## 5. Quy tắc giữ nguyên giao diện Figma

1. Không đổi bảng màu, typography, khoảng cách, thứ tự thành phần.
2. Mọi màn hình static phải khớp màn hình React tương ứng về bố cục.
3. Khi thêm hành vi (trạng thái, validation) → chỉ bổ sung phần tử ẩn/hiện sẵn có trong thiết kế, không phá layout.
4. Token CSS đặt trong `:root` và `[data-theme="dark"]` để dark mode khớp Figma.

## 6. Sinh mã

`scripts/build-site.mjs` đọc `db.json` + `shared/api.js` và sinh:

- `site/js/seed.js` — gán `window.SU_VIET_SEED`.
- `site/js/api.js` — bản đóng gói API cho môi trường static.

Chạy lại khi sửa dữ liệu mẫu:

```bash
ELECTRON_RUN_AS_NODE=1 "<đường-dẫn-Qoder>" scripts/build-site.mjs
```

(`node` không có trong PATH ở máy phát triển; dùng Electron ở chế độ Node.)
