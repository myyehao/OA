# 交接：oa-portal → Vue + Vite（跟项目一样）

> 给写代码的模型看：照这份把设计稿做成真页面。设计稿就是源码——每屏一个 HTML，样式在 tokens.css 等样式表里；元素上的行内 `style="…"` 多半是用户在工作台里手调的，值以它为准（做成组件时并进组件的样式）。先读源文件（现在的，别照你之前写过的内容），截图只用来对照，别凭截图猜数值。

## 做什么

- 设计目录：`D:\Dev\OA\yudao-ui-admin-vben\design\oa-portal`（4 屏，web 1440×900）
- 做到：`D:\Dev\OA\yudao-ui-admin-vben`（现有项目 vben-admin-monorepo：Vue + Vite + Tailwind，TypeScript，包管理 pnpm）
- 框架：Vue + Vite（跟项目一样）
- 生成时间：2026-12-17 16:16（UTC+8）

## 屏幕和路由

| 屏 | 设计文件 | 建议路由 | 截图（handoff/shots/） | 跳到 |
| --- | --- | --- | --- | --- |
| 门户首页 · 冈好通协同办公 | index.html | `/` | index-1.jpg、index-2.jpg、index-mobile.jpg | profile、login |
| 个人中心 · 冈好通协同办公 | profile.html | `/profile` | profile-1.jpg、profile-mobile.jpg | index、login、admin |
| 登录日志 · 管理后台 | admin.html | `/admin` | admin-1.jpg、admin-2.jpg、admin-mobile.jpg | profile |
| 登录 · 冈好通协同办公 | login.html | `/login` | login-1.jpg、login-mobile.jpg | — |

## 设计变量

`tokens.css` 里 35 个变量（颜色 23 个：`--brand: #0e76d8`、`--brand-hover: #0a68c0`、`--brand-deep: #1b62ad`、`--brand-ink: #0d5fa8`、`--brand-soft: #eaf3ff`、`--brand-line: #c9dff8`、`--bg: #f1f4f9`、`--surface: #ffffff`、`--surface-2: #f7f9fc`、`--text: #1d2a38` …）。

- 把 tokens.css 原样放进项目的全局样式并在入口引入；Tailwind 的 theme.extend 里把颜色、圆角、字号、阴影映射到这些变量（如 `primary: 'var(--color-primary)'`），类名里别写死色值。
- 别的样式表：`admin.css`、`app.css`（公共样式，拆进对应组件或全局样式）

## 几屏共用的部分（做成组件）

- `.toast`：4 屏都有（index、profile、admin、login）→ `Toast` 组件
- `.brand-mark`：3 屏都有（index、profile、admin）→ `BrandMark` 组件
- `.card`：2 屏都有（index、profile）→ `Card` 组件
- `.dd-head`：2 屏都有（index、profile）→ `DdHead` 组件
- `.dropdown`：2 屏都有（index、profile）→ `Dropdown` 组件
- `.nav`：2 屏都有（index、profile）→ `Nav` 组件
- `.tool`：2 屏都有（index、profile）→ `Tool` 组件
- `.top-tools`：2 屏都有（index、profile）→ `TopTools` 组件
- `.topbar`：2 屏都有（index、profile）→ `Topbar` 组件
- `.user-chip`：2 屏都有（index、profile）→ `UserChip` 组件
- `.wrap`：2 屏都有（index、profile）→ `Wrap` 组件
- `icons.svg`：30 个图标（<symbol id>）→ 一个 `Icon` 组件按 id 取，或拆成单个 SVG 组件

## 交互和状态

- index.html：1 段脚本（改成框架里的状态和事件）；1 个输入控件（做成受控组件、加校验和出错状态）
- profile.html：1 段脚本（改成框架里的状态和事件）
- admin.html：1 段脚本（改成框架里的状态和事件）；5 个输入控件（做成受控组件、加校验和出错状态）
- login.html：1 段脚本（改成框架里的状态和事件）；4 个输入控件（做成受控组件、加校验和出错状态）
- profile.html 有 2 个状态：`admin`（已授权账号）·默认，样式 1 处；`member`（普通账号），样式 1 处。是同一个页面的几种样子：做成一个组件 + 状态（如 `status: 'admin' | 'member'`），按 `[data-state="…"]` 那几条样式显示 / 隐藏，别拆成几个页面。
- 悬停 / 聚焦 / 按下的样式 36 处：照搬，别丢。

## 图片和字体

- 没有单独的图片、字体文件（图形都写在 HTML / SVG 里）。

## 做法和验收

1. 搭骨架：在现有项目里加页面和路由（看清它现有的目录结构、样式写法、组件库再动手）（这像是 monorepo 根目录：先看根目录和 apps/ 之类的子包里有没有现成的前端应用，有就加进去；没有再新建一个子包，别把页面散放在根目录）；把 tokens.css（和公共样式表）搬进去。
2. 一屏一个页面，路由照上面的表；先抽几屏共用的组件，再拼页面。
3. 结构、文案、数字、图标照设计稿的 HTML 搬；class 名可以改成项目的习惯，样式值（间距、字号、颜色、圆角、阴影）一律用设计变量。
4. 每做完一屏：把开发服务器跑起来，调 `compare_design`（screen 填设计文件名，url 填这一屏在开发服务器上的地址），照差异图把不一样的地方改掉，直到差异在 3% 以内，或者剩下的差别说得出理由（比如真实数据、系统字体）。
5. 全部做完：每屏再对一遍；告诉用户做了哪些页面、怎么跑起来（命令和地址）、还有哪里和设计稿不一样。

别做：改设计（配色、文案、布局）、加设计稿里没有的功能、引入新的 UI 组件库（项目已经在用的除外）。
