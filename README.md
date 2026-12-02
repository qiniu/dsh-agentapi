<h1 align="center">DSH × AgentAPI</h1>

<p align="center"><strong>Cloud agents for DeepSeek Harness, powered by Qiniu AgentAPI</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/@qiniu/dsh-agentapi"><img alt="npm version" src="https://img.shields.io/npm/v/%40qiniu%2Fdsh-agentapi?logo=npm"></a>
  <a href="https://www.npmjs.com/package/@qiniu/dsh-agentapi"><img alt="npm monthly downloads" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.npmjs.org%2Fdownloads%2Fpoint%2Flast-month%2F%40qiniu%2Fdsh-agentapi&amp;query=%24.downloads&amp;label=downloads&amp;suffix=%2Fm&amp;logo=npm&amp;color=brightgreen"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">English · <a href="README.zh.md">简体中文</a> · <a href="https://awesome-dsh-plugin.com/p/qiniu/dsh-agentapi/">DSH community catalog</a></p>

This plugin connects DeepSeek Harness to the agents and environments in your Qiniu AgentAPI account. From a DSH conversation, your main agent can delegate work to a cloud agent and receive its result. Each cloud agent has its own conversation in DSH and a corresponding session in the AgentAPI Portal, where you can inspect its execution trace and download its files. [Explore Qiniu AgentAPI](https://www.qiniu.com/products/agentapi)

[![Qiniu AgentAPI product overview](assets/agentapi-product.jpg)](https://www.qiniu.com/products/agentapi)

## Install

**Desktop.** Open **Plugins → Add plugin**, enter the package name below, select **Install**, and restart DSH.

```text
@qiniu/dsh-agentapi
```

**Web.** Run the following command and restart the DSH Web service.

```sh
dsh plugin --profile web add @qiniu/dsh-agentapi
```

<details>
<summary>Other install options and upgrades from v0.1.0</summary>

- **Pinned version** — Enter `@qiniu/dsh-agentapi@0.1.3` in **Add plugin**. The bare package name installs the latest release.
- **GitHub or local install** — The same field accepts `github:qiniu/dsh-agentapi#v0.1.3`, the release tarball URL, or an absolute path to a downloaded tarball or plugin directory. [GitHub Release](https://github.com/qiniu/dsh-agentapi/releases/tag/v0.1.3)
- **Desktop CLI** — Open Desktop once to initialize its profile, quit the app, run `dsh plugin --profile desktop add @qiniu/dsh-agentapi`, and reopen it.
- **Upgrading from v0.1.0** — Remove `@xgrowthlab/dsh-agentapi` from the same profile before installing the new package. DSH retains your AgentAPI settings and session history.

</details>

## Quick start

### Connect your AgentAPI account

Open **Settings → 云端智能体 (Cloud Agents)**, choose **美西 (US West)** (default) or **扬州 (Yangzhou)** under **账号连接 (Account connection)**, then enter that region’s API key and save. New assignments use the saved region. Existing sessions continue in their original region. On the first assignment, the plugin prepares a default agent and cloud environment. To use one you already manage in AgentAPI, select it under **高级设置 (Advanced settings)**. [Get an AgentAPI key](https://portal.qiniu.com/agentapi/settings)

![DSH Cloud Agents settings with US West selected beside Yangzhou above the API key field](assets/connect.png)

### Delegate from the main conversation

Type `/` and choose **云端智能体 (Cloud Agent)**, or begin your message with `/cloud`. The main agent includes relevant context and selected attachments in the assignment. Try it with a public repository.

```text
/cloud Compare releases v0.1.0 and v0.1.1 of github.com/qiniu/dsh-agentapi.
Write an upgrade guide covering user-visible changes and migration steps.
Link to the release or pull request behind each change and deliver the guide as a Markdown file.
```

Open **Subagents** at the top of the conversation. A cloud icon identifies the AgentAPI session alongside local agents. Select its row to follow the work. When the cloud agent finishes, DSH delivers its result to the main conversation.

![DSH main conversation with a cloud assignment and the subagent list open](assets/delegate.png)

### Continue in the cloud session

The child conversation shows the assignment, live messages, tool calls, and results. You can interrupt the current turn or send a follow-up using the same files and context.

![Cloud conversation with a completed reconciliation and the follow-up message field](assets/session.png)

## AgentAPI Portal

Choose **查看云端记录 (View cloud record)** in the child conversation to open that exact session. In the Portal, **轨迹 (Trace)** shows the model requests and tool calls behind the answer. **文件 (Files)** contains the reports, spreadsheets, or patches the agent produced. You can also find assignments from DSH under **会话 (Sessions)**. [Open the AgentAPI Portal](https://portal.qiniu.com/agentapi)

[![AgentAPI Portal session showing the execution trace and Files tab](assets/agentapi-portal.jpg)](https://portal.qiniu.com/agentapi)
