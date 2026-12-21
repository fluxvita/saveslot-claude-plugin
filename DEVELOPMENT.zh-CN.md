# 开发说明

[English](DEVELOPMENT.md) · 简体中文

插件怎么组成、怎么在 Claude Code 里试改动、拉取请求要过哪些检查。安装和使用见 [README](README.zh-CN.md)。拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.zh-CN.md)：标题用 conventional commits，每个提交 `git commit -s`，不加 AI 署名，squash 合并。

## 组成

| 文件 | 作用 |
| --- | --- |
| `plugin/.claude-plugin/plugin.json` | 插件清单：名称 `saveslot-ai`（显示为 SaveSlot）、版本、插件目录里显示的链接。 |
| `.claude-plugin/marketplace.json` | 把本仓库变成只含一个插件（`plugin/` 文件夹）的 marketplace，`/plugin marketplace add fluxvita/saveslot-claude-plugin` 才能用。 |
| `plugin/.claude-plugin/icon.png` | 列表图标：方形 PNG，1024 像素。 |
| `plugin/.mcp.json` | 托管的 SaveSlot MCP 服务，走 HTTP。登录用 OAuth，从服务器的 401 自动发现；文件里没有密钥。 |
| `plugin/skills/saveslot/SKILL.md` | 什么时候适合用 SaveSlot；查、记、更正、撤销、待决定事项、删除、已连接的数据源；以及怎么接上。 |
| `plugin/skills/start-tracking/SKILL.md` | 用户要开始记录一类新的事：先找有没有合适的表，再看 SaveSlot 的指南，建好 slot 后说明建了什么。 |
| `plugin/skills/progress-review/SKILL.md` | 根据用户的记录做回顾或计划：合计用 SQL 算，缺的日子说出来；只读不改。 |
| `plugin/README.md` | 插件目录里展示的说明：能做什么、包含的技能、安装、安全规则、限制和示例提问。 |

没有构建步骤，也不用安装依赖：Claude Code 直接读这些文件。插件就是 `plugin/` 文件夹，提交到 Claude 插件目录的也只有这个文件夹：对未认证的组织，目录只收 Markdown、JSON 和图片，不收脚本、包管理文件和锁文件。其余的（`package.json`、测试、脚本、CI）都留在仓库根目录。

### 技能

技能说明什么时候适合用 SaveSlot，不催 Claude 去用，也不提别的工具（插件目录会拒绝要求 Claude 做工具职能以外的事、或干扰别的工具的文字）。用户顺口提到一条能放进他自己建的表的新数据时，`saveslot` 技能让 Claude 不先问、直接记下，并用一句话说明记了什么（表是用户为记这类事建的；服务器的 instructions 也这样写，见 saveslot#420）；用户没说出口的不记。在群聊等别人也能看到回复的地方，只有用户在那里要求时才用 SaveSlot。用户只是顺口提到、又不属于任何一张表的事，不为它新建表：插件目录会检查安装说明有没有讲清 Claude 记什么、建什么，顺口一提就多出一张表会让用户意外。`start-tracking` 在用户要求记一类事时直接建 slot（拿不准才先问），`progress-review` 只读不改。`test/plugin.test.mjs` 会检查这些措辞。

技能里写的是 saveslot 0.5 的 MCP 工具名（`slot_list`、`record_write` 等）。`test/plugin.test.mjs` 里的 `TOOLS` 是托管服务给全权限连接列出的工具；技能写了不在其中的工具会失败，列表里有、哪个技能都没提的工具也会失败，除非在 `NOT_IN_SKILLS` 里写明原因。saveslot 增改工具时，照它的 `tools/list` 更新 `TOOLS`，并同步改技能。

## 准备

Node 24（`.nvmrc`）、pnpm（`package.json` 的 `packageManager`；`corepack enable` 即可），以及 Claude Code：检查要跑它的 `claude plugin validate`。

```sh
pnpm check
```

| 脚本 | 检查 |
| --- | --- |
| `pnpm test` | 插件清单、marketplace 条目、MCP 服务、各技能的措辞、图标、CHANGELOG 版本、插件目录不收的文件。 |
| `pnpm validate` | `claude plugin validate plugin --strict --profile directory`：格式，以及插件目录会拒收的问题；再检查根目录的 marketplace。 |

CI 还会检查拉取请求标题（`pnpm title "<标题>"`）、签名（`pnpm dco`），并扫描密钥。

## 在 Claude Code 里试改动

不安装，只在一次会话里加载工作目录：

```sh
claude --plugin-dir /absolute/path/to/saveslot-claude-plugin/plugin
```

然后用 `/mcp` 认证。用测试账号，不要用自己的真实数据。

## 发布

用户通过 marketplace 从 `main` 安装，所以合并进 `main` 就是发布。需要用户收到的改动，在同一个拉取请求里升 `plugin/.claude-plugin/plugin.json` 的 `version`，并在 `CHANGELOG.md` 加上这一版；合并后用 `claude plugin tag` 给那个提交打标签。上架 Claude 插件目录由维护者另行提交。
