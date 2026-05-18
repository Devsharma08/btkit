import { spawn } from "node:child_process";
import path from "node:path";

const root = process.cwd();

const commands = [
  {
    name: "frontend",
    command: process.execPath,
    args: [
      path.join(root, "node_modules", "vite", "bin", "vite.js"),
      "--host",
      "127.0.0.1",
      "--port",
      "5173",
    ],
  },
  {
    name: "api",
    command: process.execPath,
    args: [
      path.join(root, "node_modules", "tsx", "dist", "cli.mjs"),
      path.join(root, "server", "dev-server.ts"),
    ],
  },
];

const children = commands.map(({ name, command, args }) => {
  const child = spawn(command, args, {
    cwd: root,
    env: process.env,
    shell: false,
    stdio: "inherit",
  });

  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`);
      process.exitCode = code;
      children.forEach((running) => {
        if (running !== child && !running.killed) running.kill();
      });
    }
  });

  return child;
});

const shutdown = () => {
  children.forEach((child) => {
    if (!child.killed) child.kill();
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
