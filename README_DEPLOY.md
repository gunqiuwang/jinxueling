# 《烬雪令》精简部署包（Antigravity Apps / Cloud Run）

本目录仅包含游戏运行时必需文件（无本地 ComfyUI 脚本、无 480p 备份、无验收截图）。

## 部署到 Antigravity Apps 步骤
1. 将本目录推送到 **GitHub 私有仓库**（或上传至 Google Drive）。
2. 在 Antigravity 桌面端底部将 `This Computer` 切到 **Remote**（或访问 `https://antigravity.google.com`）。
3. 挂载本仓库/目录后，发送指令：
   > 将当前静态 Web 游戏部署到 Antigravity Apps (Cloud Run)，使用自带的 Dockerfile，并启用 Google Auth 登录限制（仅允许我自己账号访问）。
