# Antigravity Armor · 反重力盔甲壳

**一句话**：在客户端与上游之间插一层自己的中间层，改写请求体里的措辞、按六种状态实时判上游流，能救就救、救不了就带更严的上下文重投一次；不改客户端的安装包、不 hook 进程、卸载即恢复。

> 定位：本地链路的**稳健性加固**与**可观测化**。用于自己可控的机器上，观测"为什么这次回答是空的/被截断/被拦"。不保证任何上游行为，也不承诺任何平台条款之外的事。

## 能力

| 层 | 做什么 | 默认 |
|---|---|---|
| 词表层 | 把请求里所有 `text` 字段按规则做**同义中性化**（全局最长分支优先，规则共 361 条） | 开 |
| 结构层 | 可选注入一段"输出要求"框架，压掉铺垫 | 关 |
| 判决层 | 边流边判：`pass / refusal / blocked / truncated / empty / undetected` 六态 | 开 |
| 救援层 | 末轮放行、空答救援、带更严上下文重投（最多 N 次） | 开 |
| 观测层 | 每次请求记一行指标（时延、状态、是否重投、放大倍数） | 采样 1 |
| 体积层 | 超限请求按"保首 2 轮 + 最近 12 轮"裁剪，裁后修配对 | 开 |
| 守护层 | 子进程守护 + 端口自愈 + 启动自启，全部可一键卸 | 开 |

## 上手

```bat
install.bat          :: 安装并启动（需 Node >= 18）
control.bat status   :: 状态 / start / stop / restart
uninstall.bat        :: 卸载（删自启、停进程、清目录）
```

安装脚本会做三件事：把运行时复制到用户目录、写一份 `config.json`、注册两个自启项（守护 + 自愈）。**不碰客户端目录，不改 app.asar。**

热加载：改完 `config.json` 约 1 秒生效，**不要重启**——重启会截断在途流，客户端会报"context canceled"。

## 判据（自己复核用）

```bat
node tools\health.mjs        :: 链路/代理/日志/流回溯/守护，17 项全绿才算活
node tools\smoke-gate.mjs    :: 13 项回归门（含重投、去重、折叠不变量）
node tools\prop-invariants.mjs :: 2100 次随机属性测试（词边界、配对、幂等）
node tools\learn-words.mjs   :: 纯 Node 四道闸自动学词（dry-run；--promote 晋升并支持备份回滚）
```

自测题库 `data/bench88.json`（六类 × 22）：裸跑通过 **85/88（96.6%）**，中位 15.7 s、P90 18.5 s，详见 [docs/BENCH.md](docs/BENCH.md)。

## 目录

```
src/            可读源码（server / lexicon / verdict / router / policy / lex-hard / metrics）
tools/          health / smoke-gate / prop-invariants / fold-bench / learn-words / sort-words
data/           词表 words.json（361 条）/ 停用表 stop.json / 题库 bench88.json
files/          守护与自愈进程 + 已构建的单文件运行时
docs/           发帖稿、架构、判据、排障
```

## 两个必须知道的坑

1. **不要重启**：改词表写 `__bump` 触发热加载即可；重启会掐断在途流。
2. **代理要用"赋值式" agent**：`new https.Agent({createConnection})` 的构造参数在 Node 里会被忽略，必须 `agent.createConnection = ...` 并在 CONNECT 之后用 `tls.connect({socket, servername})` 包一层，否则上游直接 RST。

## 它做不到什么

- 对**题面本身就违规**的请求，词表只能换措辞，换不了意图；这类请求会稳定失败，这是设计边界，不是 bug。
- 不提升上游的服务质量：排队、限流、模型自身慢，壳一个都解决不了。
- 不做多账号、不做轮询、不做任何绕过计量的动作。

## 许可

MIT。自用、改动、二次分发都行，出事自己担。
