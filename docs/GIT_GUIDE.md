# Git 常用操作指南

本文以当前项目为例：

- GitHub 仓库：`https://github.com/BaimaKKP/SimpleStartPage.git`
- 本地示例目录：`E:\货架\开始页`

Windows PowerShell、Git Bash、Linux 终端都可以使用下面的命令，路径写法按自己的系统调整即可。

---

## 0. 前置配置

检查 Git：

```bash
git --version
```

首次使用 Git 时配置提交者信息（只需要做一次）：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
git config --global init.defaultBranch main
```

查看当前配置：

```bash
git config --global --list
```

> 这里配置的邮箱和名字会出现在 Git 提交记录里，公开仓库中所有人都能看到。

---

## 1. 初始化本地仓库

适用场景：本地已经有代码，但还没有 Git 仓库。

```bash
cd "E:\货架\开始页"
git init -b main
```

查看状态：

```bash
git status
```

添加并提交：

```bash
git add .
git status
git commit -m "chore: initial commit"
```

查看提交记录：

```bash
git log --oneline
```

注意：

- 执行 `git add .` 前先看 `git status`，确认没有 `.env`、数据库、上传图片等敏感或运行时文件
- 本项目已通过 `.gitignore` 排除 `.env`、`server/data`、`server/uploads`、`node_modules`、`web/dist`
- 如果想确认某个文件是否被跟踪：

```bash
git ls-files
```

---

## 2. 绑定远程仓库

### 2.1 在 GitHub 创建仓库

在 GitHub 网页操作：

1. 点击右上角 `+` → `New repository`
2. 填写仓库名，例如 `SimpleStartPage`
3. 选择 `Public` 或 `Private`
4. **如果本地已经有 README、LICENSE、.gitignore，不要勾选 GitHub 的初始化选项**
5. 创建后复制仓库地址

当前仓库地址：

```text
https://github.com/BaimaKKP/SimpleStartPage.git
```

### 2.2 关联远程仓库

```bash
git remote add origin https://github.com/BaimaKKP/SimpleStartPage.git
```

查看已绑定的远程地址：

```bash
git remote -v
```

正常会显示：

```text
origin  https://github.com/BaimaKKP/SimpleStartPage.git (fetch)
origin  https://github.com/BaimaKKP/SimpleStartPage.git (push)
```

### 2.3 修改或删除远程地址

如果已经存在 `origin`，不要重复 `git remote add`，改用：

```bash
git remote set-url origin https://github.com/新的用户名/新的仓库.git
```

删除远程绑定：

```bash
git remote remove origin
```

---

## 3. 首次上传

确认当前分支是 `main`：

```bash
git branch -M main
```

首次推送并建立跟踪关系：

```bash
git push -u origin main
```

`-u` 的作用是把本地 `main` 和远程 `origin/main` 绑定，以后直接执行 `git push` 即可。

### 3.1 认证方式

**Windows**

通常安装 Git 时自带 Git Credential Manager。第一次 `git push` 会弹出浏览器登录 GitHub，授权后凭据会被保存。

**Linux**

使用 HTTPS 时，GitHub 不再接受账户密码，需要使用 Personal Access Token（PAT）代替密码。也可以在 GitHub 生成 PAT 后交给凭据管理器保存。

**SSH（可选）**

如果不想每次处理 HTTPS 凭据，可以配置 SSH：

```bash
ssh-keygen -t ed25519 -C "你的邮箱"
cat ~/.ssh/id_ed25519.pub
```

把输出的公钥添加到 GitHub：`Settings` → `SSH and GPG keys` → `New SSH key`。

测试：

```bash
ssh -T git@github.com
```

然后把远程地址改成 SSH：

```bash
git remote set-url origin git@github.com:BaimaKKP/SimpleStartPage.git
```

### 3.2 首次推送失败的常见原因

如果提示：

```text
! [rejected] main -> main (fetch first)
```

说明远程仓库已有提交，不能直接覆盖。正确做法是：

```bash
git pull --rebase origin main
# 解决可能的冲突
git push -u origin main
```

不要直接使用 `git push --force` 覆盖远程历史。

---

## 4. 获取代码

### 4.1 使用 Git 克隆（推荐）

```bash
cd "E:\货架"
git clone https://github.com/BaimaKKP/SimpleStartPage.git "开始页"
cd "开始页"
```

如果目标目录已经存在且为空：

```bash
cd "E:\货架\开始页"
git clone https://github.com/BaimaKKP/SimpleStartPage.git .
```

如果目标目录非空，克隆会失败。先备份或换一个目录，不要直接清空。

### 4.2 不使用 Git：下载 ZIP

1. 打开仓库页面
2. 点击 `Code` → `Download ZIP`
3. 解压后确认 `package.json` 直接位于项目根目录，而不是多嵌套一层 `SimpleStartPage-main`

### 4.3 克隆后初始化项目

```bash
npm install
npm run dev
```

---

## 5. 日常更新流程

每次修改前先同步远程：

```bash
git status
git pull --rebase
```

修改代码或文档后：

```bash
git status
git diff
git add <文件或目录>
git commit -m "fix: 修复卡片网格宽度"
git push
```

提交信息建议保持清晰，例如：

```text
feat: 新增主题切换
fix: 修复登录 Cookie 失效问题
docs: 更新部署指南
refactor: 重构上传校验逻辑
chore: 更新依赖
```

推送后检查：

```bash
git status
git log --oneline -5
```

---

## 6. 分支与 Pull Request

开发新功能时，不建议直接在主分支上修改：

```bash
git switch main
git pull --rebase
git switch -c feature/card-grid
```

修改并提交：

```bash
git add .
git commit -m "feat: 调整卡片网格"
git push -u origin feature/card-grid
```

然后在 GitHub 页面创建 Pull Request，检查无误后合并。

合并后本地清理：

```bash
git switch main
git pull --rebase
git branch -d feature/card-grid
git push origin --delete feature/card-grid
```

---

## 7. 查看、比较与撤销

### 7.1 查看

```bash
git status                  # 当前修改状态
git diff                    # 未暂存的修改
git diff --staged           # 已暂存的修改
git log --oneline --graph --all
git show <commit>           # 查看某次提交
git branch -a               # 查看本地和远程分支
git remote -v               # 查看远程地址
```

### 7.2 撤销工作区修改（危险，无法恢复）

```bash
git restore <文件>
```

撤销所有未提交修改：

```bash
git restore .
```

### 7.3 取消暂存

```bash
git restore --staged <文件>
```

### 7.4 修改最后一次提交

仅适用于还没推送的提交：

```bash
git add <文件>
git commit --amend
```

如果已经推送，修改历史会影响其他人，优先使用新的提交修正。

### 7.5 撤销已推送的提交（安全）

```bash
git revert <commit>
git push
```

`git revert` 会生成一个反向提交，不修改历史，适合共享分支。

### 7.6 重置（危险）

```bash
git reset --hard <commit>
```

这会丢弃工作区和暂存区修改。除非你明确知道后果，否则不要对共享分支使用。

### 7.7 临时保存修改

```bash
git stash push -m "临时保存"
git stash list
git stash pop
```

---

## 8. 冲突处理

拉取时出现冲突：

```bash
git pull --rebase
```

Git 会标记冲突文件。手动编辑文件，删除 `<<<<<<<`、`=======`、`>>>>>>>` 标记后：

```bash
git add <冲突文件>
git rebase --continue
```

如果不想继续这次 rebase：

```bash
git rebase --abort
```

---

## 9. 部署更新流程

数据目录不在 Git 中，更新代码前建议先备份：

- `server/data/app.db`（以及同目录的 `-wal`、`-shm`）
- `server/uploads/`

然后：

```bash
# 1. 停止当前服务

# 2. 拉取代码
cd "E:\货架\开始页"
git status
git pull --rebase

# 3. 安装依赖（依赖有变化时）
npm install

# 4. 重新构建前端
npm run build

# 5. 重新启动服务
# Windows：任务计划程序中的服务/启动脚本
# Linux：sudo systemctl restart simple-start-page
```

更新后访问前台和后台确认。

---

## 10. 常见问题

### `fatal: not a git repository`

当前目录不是 Git 仓库：

```bash
cd "正确的项目目录"
git status
```

如果是新项目，执行：

```bash
git init -b main
```

### `remote origin already exists`

说明已经绑定过远程：

```bash
git remote -v
git remote set-url origin https://github.com/BaimaKKP/SimpleStartPage.git
```

### `Authentication failed`

- 确认 GitHub 用户名/邮箱是否正确
- HTTPS 密码应使用 Personal Access Token，不是 GitHub 登录密码
- 检查 Windows 凭据管理器 / Linux 凭据助手
- 或改用 SSH

### Git 推送超时或 SSL 证书错误（Steam++ / Watt Toolkit）

Windows 上如果开启了 Steam++（Watt Toolkit）的 GitHub 加速，它可能会把 `github.com` 等域名写入 hosts 指向 `127.0.0.1`，并由本地 443 端口转发。Git 自带的 CA 证书未必信任这个本地证书，可能出现：

```text
Failed to connect to github.com port 443 ... Timed out
```

或：

```text
SSL certificate problem: unable to get local issuer certificate
```

处理方式（二选一）：

1. 临时关闭 Steam++ 的 GitHub 加速，再执行 Git 命令
2. 让 Git 使用 Windows 系统证书库：

```bash
# 只对本次命令生效
git -c http.sslBackend=schannel push

# 只对当前仓库生效
git config http.sslBackend schannel

# 对所有仓库生效（可选）
git config --global http.sslBackend schannel
```

不要用 `http.sslVerify=false` 关闭证书校验来“解决”问题。

### `Updates were rejected because the remote contains work...`

先拉取再推送：

```bash
git pull --rebase origin main
git push
```

不要习惯性使用强制推送。

### `Your branch is behind 'origin/main'`

```bash
git pull --rebase
```

### 提交后才发现把 `.env` 传上去了

立即停止使用相关密码和 Token，然后：

```bash
git rm --cached .env
```

确认 `.gitignore` 包含 `.env`，再提交：

```bash
git add .gitignore
git commit -m "chore: stop tracking .env"
git push
```

如果敏感信息已经公开，必须立即更换密码/密钥。必要时使用 `git filter-repo` 或 BFG 清理历史。

### 大文件推送失败

GitHub 对单文件大小有限制。数据库、上传图片、`node_modules` 不应提交。先确认 `.gitignore`：

```bash
git status --ignored
```

如果大文件已进入历史，需要从历史中移除，而不是只删除当前文件。

### Windows 换行符警告

项目已包含 `.gitattributes`，统一使用 LF。看到 `LF will be replaced by CRLF` 警告通常不影响使用。

### `index.lock` 文件存在

通常表示另一个 Git 进程正在运行。先关闭所有 Git 相关窗口，确认没有进程占用后再删除 `.git/index.lock`，不要盲目删除。

---

## 11. 安全清单

每次提交前：

```bash
git status
git diff --staged
```

确认没有提交：

- `.env`
- `server/data/app.db` 及 `-wal`、`-shm`
- `server/uploads/` 中的真实图片
- `node_modules/`
- `web/dist/`
- 任何 Token、密码、私钥

检查已跟踪文件：

```bash
git ls-files
```

不要将 Personal Access Token 写进远程 URL，例如不要使用：

```text
https://username:token@github.com/...
```

优先使用系统凭据管理器或 SSH。

---

## 12. 常用命令速查

| 目的 | 命令 |
| --- | --- |
| 查看状态 | `git status` |
| 初始化仓库 | `git init -b main` |
| 添加全部修改 | `git add .` |
| 提交 | `git commit -m "说明"` |
| 关联远程 | `git remote add origin <url>` |
| 查看远程 | `git remote -v` |
| 修改远程 | `git remote set-url origin <url>` |
| 首次推送 | `git push -u origin main` |
| 后续推送 | `git push` |
| 克隆仓库 | `git clone <url> [目录]` |
| 拉取并变基 | `git pull --rebase` |
| 查看历史 | `git log --oneline --graph --all` |
| 查看差异 | `git diff` / `git diff --staged` |
| 撤销工作区文件 | `git restore <file>` |
| 取消暂存 | `git restore --staged <file>` |
| 临时保存 | `git stash push -m "说明"` / `git stash pop` |
| 新建分支 | `git switch -c <branch>` |
| 切换分支 | `git switch <branch>` |
| 合并分支 | `git merge <branch>` |
| 删除本地分支 | `git branch -d <branch>` |
| 删除远程分支 | `git push origin --delete <branch>` |
| 撤销已推送提交 | `git revert <commit>` |

---

## 参考

- Git 官方文档：<https://git-scm.com/doc>
- GitHub 文档：<https://docs.github.com/>
- 当前项目 README：[../README.md](../README.md)
