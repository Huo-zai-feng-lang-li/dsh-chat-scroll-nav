# dsh-chat-scroll-nav

[English](README.md) | 简体中文

DeepSeek Harness（DSH）的 Client 插件：在聊天自带的“回到底部”控件上方增加“上一条提问”和“下一条提问”两个按钮。

![“上一条提问”和“下一条提问”按钮位于“回到底部”按钮上方](docs/preview.svg)

## 功能

- **上一条提问**：滚动到当前视口上方最近的一条已加载用户消息。
- **下一条提问**：滚动到当前视口下方最近的一条已加载用户消息。
- 目标消息会平滑滚动到顶部并保留 20px 安全边距；连续点击严格沿当前方向前进。
- 某个方向没有已加载的用户消息时，对应按钮禁用并设置 `aria-disabled="true"`。
- 保留 DSH 自带“回到底部”按钮的行为和外观，不替换宿主控件。
- 使用宿主主题 token、悬浮按钮尺寸/圆角/阴影与 locale 服务，支持中文、英文、浅色/深色主题和 `prefers-reduced-motion`。
- 按钮位于 composer 完整栈（包括任务栏）上方 16px；页面切换、空白会话、停用或卸载时自动清理。

## 兼容性

- 开发与验证环境：DeepSeek Harness `0.3.0-rc.4`，Desktop profile。
- `engines.dsh`：`^0.3.0-rc.4`。
- 仅使用 DSH Client 已提供的 `slots`、`locale` 和 React；无第三方运行时依赖，无构建步骤。

## 安装

### 通过 DSH 界面

1. 打开 **插件 → 已安装 → 添加插件**。
2. 选择本仓库目录（或克隆下来的目录）。
3. 安装后确认 **聊天提问导航** 处于启用状态。

### 通过 DSH CLI

```sh
git clone https://github.com/Huo-zai-feng-lang-li/dsh-chat-scroll-nav.git
dsh plugin --profile desktop add ./dsh-chat-scroll-nav
```

`dsh plugin --profile desktop ...` 会把参数转发给该 profile 的 pnpm；如果尚未启用，请在 **插件** 页打开 **聊天提问导航**。

## 使用

在普通聊天会话中，右下角会出现一组按钮（自上而下）：

1. **上一条提问**（↑ 带竖线）——跳到更早的上一条用户消息。
2. **下一条提问**（↓ 带竖线）——跳到更晚的下一条用户消息。
3. DSH 自带 **回到底部**（V 形下箭头）——保持原有行为，直接回到底部。

三个按钮同列对齐，并与 composer 的任务栏保持安全间距。

## 停用与卸载

- **停用**：在 **插件** 页找到 **聊天提问导航** 并关闭开关。
- **卸载**：在同一行点击卸载；或执行：

```sh
dsh plugin --profile desktop remove dsh-chat-scroll-nav
```

停用或卸载后按钮立即消失；启用 Client HMR 时无需重启页面。

## 已知限制

- 只处理已加载到 DOM 的用户消息。顶部“加载更早”对应的旧历史不会被自动加载；当前已加载窗口到达边界时，对应方向按钮会禁用。
- 特殊虚拟化 transcript 只对当前渲染的用户行生效。
- 只把 `[data-chat-flow-kind="user"]` 的用户消息当作提问；steering echo、assistant、tool 行不参与。
- 按钮几何依赖当前 DSH Chat 的 DOM 与主题 token；升级 DSH 后应重新验证布局锚点。

## 开发

```text
package.json        包与 DSH bundle / client 清单
cordis.patch.yml    插入 chat-scroll-nav 插件行的 profile patch
index.js            Host 侧入口（不执行运行时工作）
client.js           Client 侧控件、位置计算、滚动与清理
locale/             插件管理页中英文元数据
docs/               详情页文档与功能预览图
icon.svg            插件图标
```

### 工作方式

- 通过 `shell.overlay`（additive list 槽）渲染 root 级浮动控件；不使用 `conversation.chat.aside`，因为该 `single` 槽已由 Session panel 占用。
- `[data-chat-flow]` → `[data-conversation-scroll]` 定位当前聊天的滚动容器和列边缘。
- 以 `[data-chat-flow-kind="user"]` 的 `data-chat-node-key` 作为稳定目标身份；使用 MutationObserver、scroll/resize 捕获和 ResizeObserver 动态更新。
- 通过 `ctx.slots.inject` / `ctx.slots.register` 与 `ctx.locale.register` 注册，资源由插件生命周期管理。

## 许可

[MIT](LICENSE)
