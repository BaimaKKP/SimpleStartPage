# SimpleStartPage

一个简洁、可配置的个人导航起始页。匿名访客直接浏览站点分组与卡片；管理员登录后可配置站点 Logo、分组、网站卡片与主题。

技术栈刻意保持简单：**Vue 3 + Element Plus + Express + SQLite**，单个 Node 进程即可部署，数据与图片都保存在本机。

## 功能

- **前台**：Logo / 站点名称、分组标题、分割线、网站卡片（图标、标题、说明、外链）
- **固定网格**：卡片使用固定比例列，宽屏每行最多 6 张，数量变少也不会拉伸占满整行
- **后台**：站点设置、分组管理、卡片管理、三套主题切换
- **图片上传**：本地磁盘存储，限制大小与真实文件类型
- **安全**：单管理员、bcrypt 密码哈希、HttpOnly Cookie、登录限流、参数校验、URL 协议白名单、SQL 预编译
- **数据**：SQLite 单文件数据库，首次启动自动建表、创建管理员并写入示例数据
- **响应式**：桌面、平板、手机均可使用

## 主题预览

| 晨雾白 | 深空黑 | 海岸蓝 |
| --- | --- | --- |
| ![晨雾白](docs/screenshots/public-light.png) | ![深空黑](docs/screenshots/public-dark.png) | ![海岸蓝](docs/screenshots/public-coast.png) |

| 后台登录 | 后台站点设置 | 后台卡片管理 |
| --- | --- | --- |
| ![后台登录](docs/screenshots/admin-login.png) | ![后台站点设置](docs/screenshots/admin-settings.png) | ![后台卡片管理](docs/screenshots/admin-cards.png) |

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | Vue 3、Vite、Vue Router、Element Plus、Axios |
| 后端 | Node.js、Express 4 |
| 数据库 | SQLite（better-sqlite3，WAL 模式） |
| 认证 | bcryptjs + JWT（HttpOnly Cookie） |
| 上传 | multer + file-type |
| 校验 | zod |

## 快速开始

要求：Node.js **≥ 20.19**（推荐 22 LTS 或 24），npm ≥ 10。

```bash
git clone <your-repo-url>
cd SimpleStartPage
npm install
```

复制环境变量文件：

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

编辑 `.env`，至少设置：

```dotenv
JWT_SECRET=<至少 32 个字符的随机字符串>
ADMIN_PASSWORD=<至少 10 个字符的强密码>
```

生成随机 JWT 密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

启动开发环境（前端 5173，API 3000，Vite 自动代理）：

```bash
npm run dev
```

打开 <http://localhost:5173>，后台入口为 <http://localhost:5173/admin>。

首次启动会自动完成：

1. 创建 `server/data/app.db`
2. 执行 `server/src/schema.sql` 建表
3. 使用 `.env` 中的账号创建管理员（仅当管理员表为空）
4. 写入示例分组与卡片（可用 `SEED_DEMO=false` 关闭）

> 管理员创建后，再修改 `.env` 里的 `ADMIN_PASSWORD` 不会改变已有密码。如需重置，可删除 `server/data/app.db` 后重启（会丢失全部配置），或手动更新数据库中的 `password_hash`。

## 生产运行

```bash
npm run build
npm start
```

访问 <http://localhost:3000>。Express 会同时托管前端构建产物、API 和上传文件。

### 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | 服务端口 |
| `JWT_SECRET` | 无 | 必填，至少 32 字符，用于签发登录 Cookie |
| `ADMIN_USERNAME` | `admin` | 首次启动创建的管理员用户名 |
| `ADMIN_PASSWORD` | 无 | 首次启动创建管理员时必填，至少 10 字符 |
| `COOKIE_SECURE` | `false` | 生产环境使用 HTTPS 时设为 `true` |
| `SEED_DEMO` | `true` | 首次建库是否写入示例分组和卡片 |
| `TRUST_PROXY` | `false` | 部署在 Nginx/Caddy 等反向代理后时设为 `true` |

## 项目结构

```text
SimpleStartPage/
├─ server/
│  ├─ data/                # SQLite 数据库（运行时生成，不入库）
│  ├─ uploads/             # 上传的 Logo / 图标（不入库）
│  └─ src/
│     ├─ index.js          # 启动、静态托管、SPA 回退、错误处理
│     ├─ config.js         # 环境变量与路径
│     ├─ db.js             # 建表、首次种子数据
│     ├─ schema.sql        # 数据库结构
│     ├─ auth.js           # JWT 与登录中间件
│     ├─ http.js           # 统一响应、校验、错误
│     ├─ file-storage.js   # 上传校验、落盘、清理
│     └─ routes/           # public / auth / admin 接口
├─ web/
│  ├─ public/              # favicon
│  └─ src/
│     ├─ views/            # 前台 PublicPage、后台 AdminPage
│     ├─ components/       # 卡片、Logo、上传、主题选择等
│     ├─ styles/           # 基础样式与三套主题变量
│     ├─ api/              # Axios 封装
│     └─ utils/theme.js    # 主题定义与应用
├─ docs/
│  ├─ screenshots/         # README 截图
│  └─ GIT_GUIDE.md         # Git 初始化、推送、更新与部署流程
├─ .env.example
├─ .gitignore
└─ README.md
```

## 数据库设计

完整结构见 [`server/src/schema.sql`](server/src/schema.sql)。

| 表 | 作用 | 关键字段 |
| --- | --- | --- |
| `admin_users` | 管理员账号 | `username` 唯一、`password_hash` |
| `settings` | 键值配置 | `site_name`、`logo_path`、`theme`、`demo_seeded`（内部标记） |
| `groups` | 前台分组 | `title`、`sort_order` |
| `cards` | 网站卡片 | `group_id`（级联删除）、`title`、`description`、`url`、`icon_path`、`sort_order` |

- 开启 WAL 与外键约束
- `cards.group_id` 删除分组时级联删除卡片；后端同时清理对应图标文件
- 卡片 URL 在数据库层也有 `CHECK` 约束（仅 http/https）
- 排序使用整数 `sort_order`，后台通过上移/下移重写顺序

## API 概览

所有接口以 `/api` 为前缀，响应格式为 `{ ok: true, data }` 或 `{ ok: false, error: { code, message } }`。

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| GET | `/site` | 公开 | 站点配置、分组与卡片 |
| POST | `/auth/login` | 公开 | 登录并写入 Cookie |
| POST | `/auth/logout` | 公开 | 清除 Cookie |
| GET | `/auth/me` | 登录 | 当前登录状态 |
| PUT | `/admin/settings` | 登录 | 保存站点名称、Logo、主题 |
| POST | `/admin/upload` | 登录 | 上传图片，返回 `/uploads/xxx` |
| POST/PUT/DELETE | `/admin/groups[/:id]` | 登录 | 分组增删改 |
| PUT | `/admin/groups/order` | 登录 | 分组排序 |
| POST/PUT/DELETE | `/admin/cards[/:id]` | 登录 | 卡片增删改 |
| PUT | `/admin/cards/order` | 登录 | 组内卡片排序 |

## 安全设计

这是一个单管理员、自托管的小型站点，安全措施以“必要且不复杂”为原则：

- 密码使用 bcrypt 哈希，登录失败统一提示；同一 IP 15 分钟内最多 5 次失败
- JWT 放在 `HttpOnly`、`SameSite=Strict` Cookie 中，有效期 2 小时；生产 HTTPS 时启用 `Secure`
- 未开启 CORS，前后端同源；后台接口全部经过 JWT 中间件
- 上传只接受 PNG / JPG / WebP / GIF，**以文件头真实类型为准**，不信任扩展名和 MIME；单文件上限 2MB；文件名由服务端生成 UUID
- 刻意**不支持 SVG**，避免直接访问 SVG 时的脚本执行风险
- 卡片链接只允许 `http://` / `https://`，前端渲染时使用 Vue 转义，不提供富文本 / `v-html`
- 全部 SQL 使用预编译参数；`helmet` 提供基础安全响应头
- `.env`、数据库、上传文件均已加入 `.gitignore`

已知边界：不做多管理员、注册、找回密码、双因素认证、病毒扫描、对象存储与图片转码。使用场景是个人或小团队可信环境；若直接暴露到公网，请务必使用 HTTPS、强密码并做好备份。

## 数据与备份

需要备份的只有两处：

- `server/data/app.db`（连同运行时的 `app.db-wal` / `app.db-shm`，或先停止服务再复制）
- `server/uploads/`

上传文件使用 UUID 命名且不可变，可长时间缓存；删除卡片或替换图片时服务端会清理旧文件。

## 部署提示

- 推荐 Node.js + Caddy/Nginx。反向代理后设置 `TRUST_PROXY=true`，HTTPS 场景设置 `COOKIE_SECURE=true`
- 使用持久化磁盘保存 `server/data` 和 `server/uploads`
- 直接使用 `npm run build && npm start`，不需要单独的静态服务器
- 仓库只包含源码；数据库与上传内容不会提交到 Git，换机器时按快速开始重新初始化即可

## Git 与代码更新

仓库地址：<https://github.com/BaimaKKP/SimpleStartPage>

初始化、绑定远程、首次上传、克隆获取、日常提交与推送、分支、冲突处理、撤销操作以及部署更新流程，见：

- [Git 常用操作指南](docs/GIT_GUIDE.md)

部署环境更新代码的推荐顺序：

```bash
git pull --rebase
npm install        # 依赖有变化时
npm run build
# 重启服务
```

## License

[MIT](LICENSE)
