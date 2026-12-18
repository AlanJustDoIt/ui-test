<!-- AI-Generated: Qoder Agent 2026-12-17 -->
# 测试说明

本目录存放 GCCP TaskHub 的测试源码（零第三方依赖，使用 Node 内置 `node:test`）。

## 运行命令

```bash
cd gccp-task-manager
npm test                 # node --test tests
npm run test:coverage    # node --test --experimental-test-coverage tests
npm run check            # 原型脚本语法检查（prototype/*.js 就绪后适用）
```

运行产物（覆盖率报告、日志）输出到仓库外或已被 `.gitignore` 忽略的目录，不提交。

## 约定

- 单元测试直接加载 `prototype/core.js` 的纯逻辑（通过 `require` 或隔离沙箱）。
- 组件/Mock 测试调用 `prototype/views.js` 的 HTML 构建函数与控制器纯函数，使用固定 fixture 数据；不发起真实请求、不连接数据库、不依赖共享状态。
- `tests/helpers/sandbox.js` 在独立 VM 上下文中加载浏览器风格脚本（`data.js` 等），默认屏蔽 `fetch` / `XMLHttpRequest` / `WebSocket`，并保证每次加载状态隔离。
