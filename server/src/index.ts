import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import path from "path";
import merchantsRouter from "./routes/merchants";
import dishesRouter from "./routes/dishes";
import ordersRouter from "./routes/orders";
import adminOrdersRouter from "./routes/adminOrders";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001", 10);

// CORS：仅允许前端开发服务器访问，可通过环境变量覆盖
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN ?? "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// 静态文件：图片在项目根目录
// ts-node 运行时 __dirname = server/src，../../ 到达项目根目录
// 编译后 __dirname = server/dist，../../ 同样到达项目根目录
app.use(
  "/images",
  express.static(path.resolve(__dirname, "../..", "images"))
);

// API 路由
app.use("/api/merchants", merchantsRouter);
app.use("/api/dishes", dishesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin/orders", adminOrdersRouter);

// 404 处理
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "接口不存在" });
});

// 全局错误处理中间件（必须是 4 个参数，Express 以此识别错误处理器）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error("[global]", err instanceof Error ? err.message : err);
  res.status(500).json({ success: false, error: "服务器内部错误" });
};
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
