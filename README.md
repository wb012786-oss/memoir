# 人生回忆录（老人友好版）
零依赖 Node.js(>=18)，无需 npm install。
## 启动（Cue 云电脑）
    DEEPSEEK_API_KEY=sk-xxx ADMIN_KEY=自定义管理密码 bash start.sh
访问 http://IP:3000 。休眠唤醒后再执行一次 start.sh；数据在 data/db.json（自动 .bak 备份），请定期下载 data 目录。
## 变现：生成兑换码（卖给子女，闲鱼/小红书发码）
    浏览器打开 /api/admin/codes?key=管理密码&n=10&days=365
每个码开通 days 天会员，一次性使用。免费版：记录不限，AI整理成文免费 FREE_CHAPTERS(默认1) 章。
## 环境变量
PORT, DEEPSEEK_API_KEY, DEEPSEEK_BASE, DEEPSEEK_MODEL, ADMIN_KEY, FREE_CHAPTERS
## 设计要点
大字、可调字号；自动保存草稿(localStorage)+云端同步，休眠/断网不丢；AI只整理不编造；
子女分享链接可提问，老人首页收到"想听您讲"；家庭密钥换设备恢复；JSON备份；打印存PDF。
