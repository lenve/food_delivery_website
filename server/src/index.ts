import express from "express";
import cors from "cors";
import path from "path";
import merchantsRouter from "./routes/merchants";
import dishesRouter from "./routes/dishes";

const app = express();
const PORT = 3001;

app.use(cors());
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

// 404 处理
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
