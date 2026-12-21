# SaveSlot for Claude

[English](README.md)

把 Claude 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。你在 Claude、ChatGPT、Codex 或其他已接入的 Agent 里记下的，下一个 Agent 都能接着用。

插件给 Claude Code 加这些东西：

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），用 OAuth 登录，不用复制 API 密钥；
- 一个 `saveslot` 技能，告诉 Claude 什么时候适合用 SaveSlot、什么时候查、什么时候记；
- 一个 `start-tracking` 技能，你说要开始记一类新的事时帮你建好；一个 `progress-review` 技能，根据你的记录做回顾或计划，只读不改。

需要 SaveSlot 0.5 或更新的版本；托管的服务已是 0.5。

在 claude.ai 和 Claude 应用里，改用连接器接入，见[在 Claude 里使用 SaveSlot](https://saveslot.ai/agent-plugins/claude/)。

收支和预算分析仅供参考，不构成专业财务建议。

## 安装

```text
/plugin marketplace add fluxvita/saveslot-claude-plugin
/plugin install saveslot-ai@saveslot
```

或在终端里：`claude plugin marketplace add fluxvita/saveslot-claude-plugin`，再 `claude plugin install saveslot-ai@saveslot`。

然后运行 `/mcp`，选中 `plugin:saveslot-ai:saveslot` 并完成认证。浏览器会打开一个页面：登录 SaveSlot（没有账号可以免费注册），选择允许 Claude 做哪些事：「读取记录（必需）」「写入记录」「新建 slot、修改结构」「删除记录」。之后问一句「这个月吃饭花了多少？」试试。

## Claude 会怎么用

- **查**：你问到自己的数字、进度或过去的事，或者要根据这些数据做计划、总结时，它去读你的记录。
- **记**：你让它记下或更正的，它直接记。你顺口提到一条属于你建的表的新数据时，它不先问，直接记下，并用一句话告诉你记了什么，你可以让它改或撤销。
- **开始记录**：你说要开始记一类新的事，它直接建好，再告诉你建了哪些表、字段和单位。你只是顺口提到、又不属于任何一张表的事，它不会为此新建表。
- **接入数据源**：你在 SaveSlot 连接过的应用和设备，它把对口的表加进合适的 slot（只读），加完告诉你加了什么。
- **说明来历**：一条记录的历史、它依据的原话或文件；有等你决定的事，它告诉你，并照你的决定处理。
- **删除**：只删你逐条点名的记录；「忘掉我说过的某件事」会先给你看要删的范围，你同意才删。没有批量删除。
- **群聊**：在群聊等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **不记**：你只是在问、在假设、在闲聊，或者是它推断出来、你没说出口的，都不记。

在 https://app.saveslot.ai 的「我的 Agent」页面可以查看和撤销这个连接。

## 升级和卸载

在终端里：

```sh
claude plugin marketplace update saveslot
claude plugin update saveslot-ai@saveslot
claude plugin uninstall saveslot-ai@saveslot
```

## 排错

- **看不到 SaveSlot 的工具**：运行 `/mcp`，如果 `plugin:saveslot-ai:saveslot` 显示需要认证，完成认证即可。
- **调用报授权错误**：连接已被撤销或过期，在 `/mcp` 里重新认证。
- **调用因缺少权限被拒**：在 `/mcp` 里清除 `plugin:saveslot-ai:saveslot` 的认证，再认证一次，勾上那项权限。
- **Claude 提到 `saveslot_catalog` 之类不存在的工具**：插件版本太旧，按下面的方法升级。
- **登录页没有自动打开**：`/mcp` 会打印地址，在同一台机器的浏览器里打开。

## 隐私

插件本身不保存数据，也不主动往外发任何东西。只有 Claude 调用 SaveSlot 工具时，才带着你登录得到的令牌请求 SaveSlot 服务器。详见 https://saveslot.ai/privacy 。

## 参与贡献

改插件、跑检查见 [DEVELOPMENT.md](DEVELOPMENT.md)；拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

support@saveslot.ai

## 许可证

Apache-2.0
