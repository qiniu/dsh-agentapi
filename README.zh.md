<h1 align="center">DSH × AgentAPI</h1>

<p align="center"><strong>让 DeepSeek Harness 接入七牛 AgentAPI 云端智能体</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/@qiniu/dsh-agentapi"><img alt="npm 版本" src="https://img.shields.io/npm/v/%40qiniu%2Fdsh-agentapi?logo=npm"></a>
  <a href="https://www.npmjs.com/package/@qiniu/dsh-agentapi"><img alt="npm 月下载量" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.npmjs.org%2Fdownloads%2Fpoint%2Flast-month%2F%40qiniu%2Fdsh-agentapi&amp;query=%24.downloads&amp;label=downloads&amp;suffix=%2Fm&amp;logo=npm&amp;color=brightgreen"></a>
  <a href="LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center"><a href="README.md">English</a> · 简体中文 · <a href="https://awesome-dsh-plugin.com/p/qiniu/dsh-agentapi/">DSH 社区插件目录</a></p>

通过这个插件，你可以在 DeepSeek Harness 中使用七牛 AgentAPI 账号下的智能体和云环境。DSH 主智能体可以把任务委派到云端，并在当前对话中接收结果。每个云端智能体在 DSH 中都有独立的子会话，你也可以在 AgentAPI Portal 打开同一次会话，查看执行轨迹、下载交付文件。[了解七牛 AgentAPI](https://www.qiniu.com/products/agentapi)

[![七牛 AgentAPI 产品介绍](assets/agentapi-product.jpg)](https://www.qiniu.com/products/agentapi)

## 安装

**桌面版。** 打开 **插件 → 添加插件**，输入下方包名，点击 **安装**，完成后重启 DSH。

```text
@qiniu/dsh-agentapi
```

**Web 版。** 执行以下命令，然后重启 DSH Web 服务。

```sh
dsh plugin --profile web add @qiniu/dsh-agentapi
```

<details>
<summary>其他安装方式与 v0.1.0 升级说明</summary>

- **固定版本** — 在 **添加插件** 中输入 `@qiniu/dsh-agentapi@0.1.3`。只输入包名会安装最新版。
- **GitHub 或本地安装** — 同一输入框支持 `github:qiniu/dsh-agentapi#v0.1.3`、发行版安装包网址，以及已下载安装包或本地插件目录的绝对路径。[GitHub 发行版](https://github.com/qiniu/dsh-agentapi/releases/tag/v0.1.3)
- **桌面版 CLI** — 首次启动桌面应用以初始化配置，完全退出，执行 `dsh plugin --profile desktop add @qiniu/dsh-agentapi`，再重新打开应用。
- **从 v0.1.0 升级** — 请先在当前配置中移除旧插件 `@xgrowthlab/dsh-agentapi`，再添加新版。DSH 会保留已有的 AgentAPI 设置和会话记录。

</details>

## 快速开始

### 连接 AgentAPI 账号

打开 **设置 → 云端智能体**，在 **账号连接** 中选择 **美西**（默认）或 **扬州**，填入该区域的 API Key 并保存。切换区域后，新任务使用所选区域，已有会话继续使用创建时的区域。首次委派时，插件会准备默认智能体和云环境。如果你已经在 AgentAPI 中配置过智能体或环境，可以在 **高级设置** 中选用。[获取 AgentAPI Key](https://portal.qiniu.com/agentapi/settings)

![DSH 云端智能体设置，美西和扬州选项并排显示在 API Key 上方](assets/connect.png)

### 从主会话委派任务

在输入框键入 `/`，选择 **云端智能体**，或直接以 `/cloud` 开头。主智能体会结合对话中的要求和选中的附件组织委派。例如，可以把一份公开仓库的升级指南交给云端整理。

```text
/cloud 对比 github.com/qiniu/dsh-agentapi 的 v0.1.0 和 v0.1.1，写一份升级指南。
列出用户能感知的变化和迁移步骤，每项附上对应的 Release 或 PR 链接，交付为 Markdown 文件。
```

点击会话顶部的 **子智能体**。列表中带云朵图标的是 AgentAPI 会话，点击即可查看进展。任务完成后，结果会回到主会话。

![DSH 主会话中的云端委派，以及同时列出本地和云端智能体的菜单](assets/delegate.png)

### 在云端子会话中继续协作

子会话中可以实时查看智能体的消息、工具调用和执行结果。你可以中断当前轮次，也可以沿用已有文件和上下文继续追问。

![云端子会话中已完成的对账任务和底部的消息输入框](assets/session.png)

## AgentAPI Portal

在子会话中点击 **查看云端记录**，即可打开对应的 AgentAPI 会话。切到 **轨迹** 可以查看模型请求和工具调用，切到 **文件** 可以下载智能体生成的报告、表格或补丁。也可以从 Portal 的 **会话** 列表找到由 DSH 发起的任务。[打开 AgentAPI Portal](https://portal.qiniu.com/agentapi)

[![AgentAPI Portal 中的会话执行轨迹与文件页签](assets/agentapi-portal.jpg)](https://portal.qiniu.com/agentapi)
