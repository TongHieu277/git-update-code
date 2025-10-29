This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

1.Code hiện tại đang chạy sử dụng chính
là ant design,redux/tookit,taiwind,fortawesome,react-markdown và dùng yarn để chạy

    - ant design: giúp lập trình viên nhanh chóng xây dựng giao diện người dùng chuyên nghiệp, hiện đại, và nhất quán với bộ component dựng sẵn.
    - taiwind: Tailwind CSS là một CSS framework dạng utility-first. Tức là thay vì viết các class CSS tùy chỉnh rồi gán vào HTML, bạn dùng luôn các class dựng sẵn để styling trực tiếp vào element.
    - redux/tookit: + Redux là một thư viện quản lý state cho JavaScript/React
                    + Redux Toolkit (RTK) là phiên bản cải tiến chính thức của Redux, được chính đội Redux phát triển.
    - fortawesome là một bộ icon phổ biến dành cho web và ứng dụng, cung cấp hàng nghìn icon dạng vector (SVG hoặc font icon).
    - react-markdown là một thư viện React giúp bạn hiển thị nội dung Markdown dưới dạng HTML trong giao diện React một cách an toàn và tiện lợi.

2. Cấu trúc thư mục code

   - public: Lưu file tĩnh (ảnh, icon, font, file JSON, manifest…)
   - src/api : Các hàm gọi REST API từ backend ngoài + actions.ts: Khai báo các action creator (hoặc thunk action) + reducer.ts: Khai báo slice reducer (Redux Toolkit) + selectors.ts: Khai báo slice reducer (Redux Toolkit) + index.ts: Khai báo slice reducer (Redux Toolkit)
   - src/app/ : (Next.js App Router - từ v13) Khai báo route theo folder structure
   - components/: Component React dùng chung trong nhiều trang
   - src/assets/: thường được dùng để lưu các tài nguyên nội bộ mà bạn cần import trực tiếp vào project qua import
   - src/config/: Nơi chứa các file cấu hình cho ứng dụng, các biến cấu hình (constants), và config cho thư viện dùng chung.
   - src/hooks/: Chứa các hook dùng lại nhiều nơi trong ứng dụng (custom hook)
   - src/store/: Tạo một Redux store trung tâm để quản lý state toàn cục của toàn bộ ứng dụng.
   - src/i18n/ : Quản lý đa ngôn ngữ (internationalization)
   - src/styles/: Quản lý CSS / SCSS / Tailwind config

   - src/types/: + Khai báo TypeScript type và interface + Nơi tập trung các type, interface dùng chung toàn dự án.
   - src/utils/: + Chứa các hàm tiện ích (utility functions) + Nơi để các hàm nhỏ, dùng lại nhiều nơi (ví dụ format date, xử lý số, validate email…)
   - src/views/: Chứa các màn (views) giao diện theo page
   - src/middleware/: + Middleware logic chạy trước route + Dùng để xử lý các tác vụ ở cấp middleware server (ví dụ auth, redirect, validate request…)
   - next.config.js: Cấu hình nâng cao cho Next.js
   - .env: Chứa biến môi trường (API URL, secret key…)
   - .prettierrc: Quy định format code (dấu nháy, dấu chấm phẩy, khoảng trắng…)
   - eslint.config.mjs: Cấu hình rule check lỗi code với ESLint
   - postcss.config.mjs: Cấu hình cho PostCSS (dùng chung với TailwindCSS)
   - tailwind.config.ts: Khai báo màu sắc, font, breakpoints, extend class cho TailwindCSS
   - tsconfig.json: Cấu hình TypeScript cho dự án (path alias, strict mode…)
   - next.config.mjs (tuỳ chọn): Cấu hình nâng cao cho Next.js (redirect, webpack custom, images…)
   - package.json: Là file mô tả thông tin dự án và quản lý: + Tên project, phiên bản, script chạy app + Các dependency (thư viện bên ngoài) + Các devDependency (thư viện chỉ dùng khi dev hoặc build) + Cấu hình npm scripts để start, build, lint, format…

3. Cách build:chạy lệnh yarn build rồi sau đó chạy yarn start
4. Chạy bản Dev:chạy lệnh yarn dev

trong file package.json có scripts nếu muốn đổi port chạy dev , start thì chỉ cần ghi --port rồi ghi số gì cũng được
Lưu ý:là phải ghi sau lệnh yarn dev hoặc yarn start
