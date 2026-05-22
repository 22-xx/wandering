# 「闲步」- 配置指南

## 项目结构

```
wandering/
├── app.js              # 应用入口
├── app.json           # 应用配置
├── app.wxss           # 全局样式
├── sitemap.json       # SEO配置
├── project.config.json
├── cloudfunctions/   # 云函数
│   └── login/
│       └── index.js
├── pages/
│   ├── index/       # 首页 发现
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   ├── category/    # 分类页
│   │   ├── category.js
│   │   ├── category.json
│   │   ├── category.wxml
│   │   └── category.wxss
│   ├── detail/     # 详情页
│   │   ├── detail.js
│   │   ├── detail.json
│   │   ├── detail.wxml
│   │   └── detail.wxss
│   └── mine/       # 我的页
│       ├── mine.js
│       ├── mine.json
│       ├── mine.wxml
│       └── mine.wxss
└── images/         # 图片资源 (需自行添加)
```

---

## 1️⃣ 腾讯位置服务 API Key 配置

### 第一步：申请 API Key
1. 访问 [腾讯位置服务官网](https://lbs.qq.com/)
2. 注册/登录腾讯账号
3. 进入控制台 → key管理
4. 创建 key，勾选「-web服务API-」
5. 启用以下三个接口：
   - 地点搜索
   - 逆地址解析
   - 关键词输入提示

### 第二步：在小程序中使用

打开 `app.js`，修改：

```javascript
globalData: {
  // 把 your-txmap-key 替换为你的真实 key
  txMapKey: 'YOUR-API-KEY-HERE', // 如：ABCD1234EFGH5678IJKL9012
}
```

---

## 2️⃣ 微信云开发配置

### 步骤一：开通云开发
1. 打开微信开发者工具
2. 点击左侧「云开发」
3. 点击「开通」
4. 环境名称：`xianbu-dev`（或自定义）
5. 等待创建完成，复制环境 ID（如 `xianbu-dev-xxx`）

### 步骤二：配置环境 ID

打开 `app.js`，修改：

```javascript
wx.cloud.init({
  env: 'xianbu-dev-xxx', // 替换为你的环境 ID
  traceUser: true,
})
```

### 步骤三：创建数据库集合

在云开发控制台 → 数据库：

1. 创建集合 `favorites`（收藏）
   - 权限设置为「所有用户可读，仅创建者可写」

2. （可选）创建集合 `pois`（地点数据）
   - 用于存储和同步 POI 数据

---

## 3️⃣ 部署云函数

### 方法一：使用微信开发者工具部署

1. 右键点击 `cloudfunctions/login` 文件夹
2. 选择「上传并部署：云端安装依赖」
3. 等待上传完成

### 方法二：使用命令行（需要安装小程序 CLI）

```bash
npm i -g @cloudbase/cli

tcb fn deploy login ./cloudfunctions/login
```

---

## 4️⃣ 添加图片资源

在项目根目录创建 `images/` 文件夹，添加以下图标：

| 文件名 | 说明 |
|--------|------|
| home.png | 首页-未选中 |
| home-active.png | 首页-选中 |
| category.png | 分类-未选中 |
| category-active.png | 分类-选中 |
| mine.png | 我的-未选中 |
| mine-active.png | 我的-选中 |
| location.png | 定位图标 |
| arrow-down.png | 下拉箭头 |
| arrow-right.png | 右箭头 |
| list.png | 列表模式 |
| list-active.png | 列表模式-激活 |
| map.png | 地图模式 |
| map-map-active.png | 地图模式-激活 |
| back.png | 返回按钮 |
| heart.png | 收藏-空心 |
| heart-filled.png | 收藏-实心 |
| nav.png | 导航图标 |
| walk.png | 步行图标 |
| placeholder.png | 图片占位 |
| avatar-default.png | 默认头像 |

### 分类图标（7个）：

| 文件名 | 说明 |
|--------|------|
| cat-all.png | 全部 |
| cat-all-active.png | 全部-激活 |
| cat-park.png | 公园 |
| cat-park-active.png | 公园-激活 |
| cat-art.png | 艺术 |
| cat-art-active.png | 艺术-激活 |
| cat-cafe.png | 咖啡 |
| cat-cafe-active.png | 咖啡-激活 |
| cat-exhibit.png | 展览 |
| cat-exhibit-active.png | 展览-激活 |
| cat-food.png | 夜市 |
| cat-food-active.png | 夜市-激活 |
| cat-spot.png | 打卡 |
| cat-spot-active.png | 打卡-激活 |

> 💡 **提示**：初期可以先不添加图标，小程序会显示空白，但不影响核心功能测试。

---

## 5️⃣ 运行项目

1. 打开微信开发者工具
2. 点击「导入项目」
3. 选择 `wandering/` 目录
4. 点击「编译」预览效果

---

## 常见问题

### Q：无定位权限
**检查**：确保在 `app.json` 中已配置 `permission` 和 `requiredPrivateInfos`

### Q：地图/列表切换不了
**原因**：缺少图标图片文件  
**解决**：添加对应图标，或注释掉相关代码

### Q：云开发报错
**检查**：确认已开通云开发并正确填写环境 ID

### Q：腾讯地图 API 不工作
**检查**：
1. API Key 是否正确
2. 是否启用了「web服务API」
3. 请求referer是否设置正确（在腾讯地图控制台设置）

---

## 下一步优化建议

1. **真实数据**：接入腾讯地图 POI API（替换模拟数据）
2. **图片懒加载**：优化加载体验
3. **分享功能**：生成海报分享
4. **评论点赞**：增加互动
5. **足迹记录**：记录去过的地点
6. **算法优化**：推荐算法、按评分筛选等

---

祝你开发顺利！🚶‍♂️🌿