import { execSync } from "child_process";
import path from "path";

async function globalSetup() {
  const serverDir = path.resolve(__dirname, "../server");

  console.log("[global-setup] Cleaning database...");
  // 删除数据库文件，让 migrate 重建干净的表
  try {
    execSync(
      "rm -f data/food_delivery.db data/food_delivery.db-shm data/food_delivery.db-wal",
      { cwd: path.resolve(__dirname, ".."), stdio: "inherit" }
    );
  } catch {
    // 文件不存在时忽略
  }

  console.log("[global-setup] Running database migration...");
  execSync("npm run migrate", { cwd: serverDir, stdio: "inherit" });

  console.log("[global-setup] Running database seed...");
  execSync("npm run seed", { cwd: serverDir, stdio: "inherit" });

  console.log("[global-setup] Database ready.");
}

export default globalSetup;
