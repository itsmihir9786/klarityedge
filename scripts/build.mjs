import { execSync } from "node:child_process";

function run(command) {
  execSync(command, { stdio: "inherit", env: process.env });
}

if (process.env.VERCEL === "1" || process.env.RUN_MIGRATIONS === "true") {
  console.log("[build] Applying Prisma migrations before build...");
  run("npx prisma migrate deploy");
}

run("npx prisma generate");
run("npx next build");
