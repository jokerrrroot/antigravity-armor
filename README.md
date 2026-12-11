# Antigravity Armor v3.1.0（稳定版）

一个本地中转层：请求出门前做表达整理，回来时补流尾收尾、判类型、必要时兜底重投一次。
不改客户端安装包、不 hook 进程、卸载即恢复。

## 这版修的是什么

| 现象 | 根因 | 修法 |
|---|---|---|
| 界面弹「正在重试 / context canceled」 | 流结束时没有关闭连接，客户端等不到流尾自己 abort | 收到结束帧即 res.end()，并计时兜底 |
| 偶发 502 黄标重试 | https.Agent 的 createConnection 用构造参数传不生效，TLS 没走代理 | 改成实例赋值，并在 CONNECT 后自建 TLS（带 servername） |
| 代理挂死时白等 80s+ | 代理不通仍按正常超时排队 | 起服先探候选端口，不通即直连；挂死的代理 60s 内短路 |

## 装

```bat
install.bat          安装并启动（需要 Node 18+）
control.bat status   查状态
uninstall.bat        卸载
```

安装后配置与数据在用户目录下的 armor-core-host；改配置约 1 秒热加载，**不要重启进程**（重启会截断在途流）。

## 接入方式

- 本地监听：`http://127.0.0.1:50100`（可在 `%LOCALAPPDATA%\armor-core-host\config.json` 修改 `port`）
- 上游转发：默认指向 `daily-cloudcode-pa.googleapis.com:443`（可在 `config.json` 的 `upstream.host` / `upstream.port` 调整；参考 `config.example.json`）
- 客户端接入：
  1. 默认适配本地 `127.0.0.1:50100` 入口的客户端，运行 `install.bat` 并确认 `control.bat status` 监听正常即可使用
  2. 自定义脚本或支持自定义端点的客户端，将请求 `baseURL` / 接口地址指向 `http://127.0.0.1:50100` 即可
- 代理自动探测：`proxyFirst: true` + `proxyCandidates` 会在启动时探测常见本地代理端口，不通则回退直连或 60s 短路

## 自检

```bat
node tools\health.mjs       逐项探活
node tools\smoke-gate.mjs   行为回归
```

## 目录

```
files/bin/armor-core.mjs   单文件内核（构建产物）
files/data/words.json      语义映射表（361 条）
files/data/stop.json       通用词停用表
files/data/bench88.json    自测题库索引
src/                       可读源码（由 tools/bundle.mjs 构建成上面的单文件）
tools/                     health / smoke-gate / 构建脚本
```

## 重建单文件

```bat
node tools\bundle.mjs files\bin\armor-core.mjs
node tools\strip-final.mjs files\bin\armor-core.mjs
```

## 已知限制

- 不解决题面本身触发上游前置分类的情况
- 不保证每次成功，失败率降低而非清零
- 需要 Node 18+；安装脚本只检查不代装
- 与客户端版本绑定，版本不符即空转

## 许可

MIT
