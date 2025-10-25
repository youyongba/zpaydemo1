# 活动报名系统 (Event Registration System)

这是一个基于 Node.js 和 Express 构建的简单活动报名和支付系统。它集成了 ZPay 作为支付网关，并提供报名、支付、查看报名状态和退款等功能。

## 主要功能

-   用户填写表单报名参加不同活动。
-   通过 ZPay (支付宝) 进行在线支付。
-   按活动分类查看已支付和未支付的报名列表。
-   查看所有收款明细。
-   为已支付的报名申请退款。
-   通过 Webhook 自动更新支付状态。

## 技术栈

-   **后端**: Node.js, Express.js
-   **数据库**: MongoDB with Mongoose
-   **前端模板**: EJS (Embedded JavaScript)
-   **支付网关**: ZPay
-   **HTTP 请求**: Axios

## 安装与启动

1.  **克隆仓库**
    ```bash
    git clone <your-repository-url>
    cd huodong
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **配置环境变量**
    在项目根目录下创建一个 `.env` 文件，并添加以下配置。请将值替换为您自己的信息。

    ```env
    # MongoDB 连接字符串
    MONGO_URI=mongodb://localhost:27017/huodong

    # ZPay 商户信息
    ZPAY_PID=your_zpay_pid
    ZPAY_KEY=your_zpay_secret_key
    ZPAY_API_URL=https://zpayz.cn/

    # 用于接收支付回调的公开 URL (例如使用 ngrok)
    NGROK_URL=https://your-ngrok-url.ngrok-free.app
    ```

4.  **更新回调 URL**
    在 `routes/payment.js` 文件中，确保 `notify_url` 和 `return_url` 使用了您在 `.env` 文件中配置的 `NGROK_URL`。

    *注意: 当前代码中 URL 是硬编码的，建议修改为从 `process.env.NGROK_URL` 读取。*

5.  **启动应用**
    ```bash
    npm start
    ```
    应用将在 `http://localhost:3000` 上运行。

## 目录结构

```
.
├── app.js              # Express 应用主文件
├── models/             # Mongoose 数据模型
│   └── Registration.js
├── node_modules/       # 项目依赖
├── public/             # 静态文件 (CSS, JS, Images)
├── routes/             # 路由定义
│   ├── index.js        # 主要页面路由 (首页, 报名列表, 退款)
│   ├── payment.js      # 支付相关路由 (创建支付, 回调处理)
│   └── register.js     # 处理报名表单提交
├── views/              # EJS 模板文件
│   ├── index.ejs       # 首页 (报名表单)
│   ├── pay.ejs         # 确认支付页面
│   ├── payments.ejs    # 收款明细页面
│   ├── refund.ejs      # 退款页面
│   ├── registrations.ejs # 报名列表页面
│   ├── success.ejs     # 成功提示页面
│   └── error.ejs       # 错误提示页面
├── .env                # 环境变量 (需自行创建)
├── package.json
└── README.md
```

## 使用说明

1.  访问首页 (`/`) 填写报名信息并提交。
2.  提交后会跳转到支付确认页面 (`/payment/pay/:id`)。
3.  点击“确认并支付”将重定向到 ZPay 支付页面。
4.  支付成功后，会自动跳转回成功页面，并通过后台通知更新订单状态。
5.  访问报名列表 (`/registrations`) 查看所有报名记录，已支付和未支付的记录会分开展示。
6.  访问退款页面 (`/refund`) 可以看到所有已支付的订单，并可以点击“退款”按钮进行退款操作。