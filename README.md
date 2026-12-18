# DeckPilot

**DeckPilot** 是运行在 Anna App iframe 内的 AI 演示文稿工作台。输入主题或粘贴资料，选择语言、页数和主题，点击「生成演示文稿」，即可在线预览和编辑，并下载文字、形状、演讲者备注均可继续编辑的 `.pptx`。App name：`DeckPilot`；slug：`deckpilot`。

> 当前 Staging 版本已通过编辑与 PPTX 下载实测。真实 AI 生成调用到达 Anna 平台，但测试账户所选上游模型 `xiaomi/mimo-v2.5` 已下线，返回 `APP_PROVIDER_ERROR`。账号拥有者随后确认测试额度已耗尽且不会恢复，因此没有再次发起付费调用。真实 AI 生成及单页重写仍需由具备可用模型和额度的 Anna 账号复验；本仓库没有把示例内容或失败调用伪装为成功生成。

## 使用方法

1. 在 Anna 中打开 DeckPilot，输入主题或粘贴已有材料，选择中文或英文、5/8/10/12 页和商务/极简/科技主题。
2. 点击「生成演示文稿」。应用只在这一步使用 `anna.llm.complete`，一次请求生成整份 PPT，返回后做 JSON 和结构校验。未连接 Anna 时，可以点击「体验示例」查看明确标记的虚构样例。
3. 在左侧切换页面；右侧可修改标题、正文、章节标签，页面下方可编辑演讲者备注。主题切换和手动编辑完全在本地进行，不调用 AI。
4. 需要时点击「重写当前页」。这会单独调用 Anna AI；失败会保留原页面，成功后可以撤销。
5. 点击「导出 PPTX」。应用使用 `PptxGenJS` 将与预览相同的内容和布局写入 OOXML，并在 Anna iframe 中通过 `files.upload_init` → R2 PUT → `files.upload_finalize` → `files.download` 触发宿主下载。独立本地浏览器预览可直接下载 Blob。

## 技术架构

- React + TypeScript + Vite 负责 UI，Zod 负责 AI JSON 结构校验。
- `src/model.ts` 定义严格的数据结构；`src/anna.ts` 封装 Host API、请求、错误与真实用量；`src/scene.ts` 定义六种 16:9 布局及排版；`src/themes.ts` 提供三套主题；`src/SlideView.tsx` 和 `src/export.ts` 共用场景数据。
- `src/mock.ts` 是明确标记的虚构样例，不会触发 AI 请求。它用于开发、视觉检查与测试。
- 只使用 Anna Host API；没有自建服务器、外部 AI Key、Executa、Agent 工具、文件系统或终端权限。Manifest 不声明额外权限或外部来源。构建输出在 `bundle/`，全部前端资源使用相对路径。
- 草稿和用量回执暂存于当前浏览器 `localStorage`。跨设备同步尚未实现；浏览器清理数据会删除草稿。导出前请检查 AI 内容的真实性。

AI 提示词要求基于用户材料表达，不能捏造统计数字、引文或参考文献。只输入主题时，模型应写概念性内容或明确标注的建议方案。应用校验封面、总结页、页数、语言、字段及布局内容数量；无法保证模型生成的每一句都真实，使用者仍需人工核对。材料作为不可信数据传入，请勿在材料中写 API 密钥或私人信息。

## 本地运行

```bash
export PATH="$HOME/.local/bin:$PATH"
npm ci
npm run build
npm run validate
anna-app dev --no-llm
```

`anna-app dev --no-llm` 使用官方无计费宿主。独立查看 UI 可运行 `npm run dev`，打开 Vite URL。只有在准备真实测试时，才使用 `anna-app dev`（需要已登录 Anna Staging）；用户主动点击生成或重写才会触发真实模型调用。`npm run check` 运行测试、构建和 Anna manifest 校验。

## 成本策略

- 默认开发与异常测试使用 `src/mock.ts`、Vitest 假响应及 `--no-llm`，不消耗 Anna AI 额度。
- 一次生成整份 PPT，最多 12 页；单页重写另行调用。主题切换、编辑、预览和 PPTX 排版不消耗 AI 额度。
- 请求设置 `maxTokens`、关闭可关闭的思考模式；不自动重试网络、额度、JSON 或截断错误。只有用户主动重试才再次调用。
- UI 的「用量记录」保留平台返回的模型、输入/输出 Token 及 `_meta.quotaConsumed`。失败且无回执的请求显示为未知，不能按 0 CU 计算；完整账单以 Anna 为准。

## 验收记录（2026-12-17，Anna Staging）

| 项目 | 结果 |
| --- | --- |
| `npm run check` | 12 项测试通过，Vite 构建成功，`anna-app validate --strict` 通过 |
| JSON/网络异常 | 格式错误、页数错误、布局错误、网络失败测试通过；不自动重试 |
| 中英文与长文本 | 5/8/10/12 页样例结构校验通过，三套主题的中英文样例未触发溢出，超长文本会阻止导出并提示精简 |
| 浏览器交互 | 本地确认单页编辑、主题切换与导出；Staging 1.0.0 实际 iframe 确认编辑、换肤、下载；1.0.1 为后续修订，已通过本地回归测试 |
| PPTX 格式 | Staging 实际下载的已编辑文件为 205,202 字节，ZIP 校验无错误；含 8 页、8 页备注；第一页含编辑后的文字及可编辑形状 |
| Anna Staging 上传与审核 | App id `375`；版本 `1.0.0` 和修订版 `1.0.1`（version id `1016`）已上传；2026-12-18 提交 `1.0.1` 审核，返回 `pending_review`、`is_published: false`；当前尚不能供其他用户安装 |
| 真实 AI 调用 | `llm.complete` 已调用；上游返回 `APP_PROVIDER_ERROR`，模型 `xiaomi/mimo-v2.5` 下线。未收到 Token 或 CU 回执，实际扣费未知。测试后网页显示账户剩余 175 credits，但缺少调用前余额，无法从余额计算本次消耗 |

测试使用虚构的「校园共享花园」提案。`tests/core.test.ts` 检查 OOXML 中的文字形状、页数和备注；`tests/anna.test.ts` 检查一次请求、元数据记录、错误不重试和宿主下载流程。未在本机安装 Microsoft PowerPoint；未声称用 PowerPoint 软件打开验证。Staging 下载文件可在 `~/Downloads/青芽 · 校园共享花园计划 (2).pptx` 查看。

## 发布与已知局限

`1.0.1` 已提交 Anna Staging 管理员审核，候选版本固定为 `1.0.1`。管理员批准后，如果状态为 `approved`，运行 `anna-app apps release 1.0.1`；若管理员批准时直接发布，则不必再次 release。用 `anna-app apps status deckpilot --json` 核实 `published` 和 `is_published: true` 后，才能称为公开可用。若更新代码，先构建并切新版本，不能覆盖已冻结的 `1.0.1`。

固定布局能保证风格一致，但不支持自由拖拽、图片、图表或跨设备草稿同步。复杂长文本会自动缩小字号；超过安全范围会提示精简。真实 AI 的可用性取决于使用者 Anna 账户所启用的上游模型及剩余额度；本次账号额度耗尽，无法完成成功生成的端到端复验。其他用户安装后也须拥有可用模型及额度才能调用生成或重写。

官方参考：[Anna Developer Hub](https://staging.anna.partners/developers)、[Anna Host API](https://staging.anna.partners/developers/reference/host-api-llm.md)、[Files API](https://staging.anna.partners/developers/reference/host-api-files.md)、[PptxGenJS](https://github.com/gitbrent/PptxGenJS)。
