# 项目范围与架构

这是备课阶段的初稿。核心任务是走通一条可交付的 Issue 链路，再沿着实际问题学习框架、数据库和系统设计。

## 学习起点

| 现有背景 | 教学安排 |
| --- | --- |
| 有 JavaScript 与 Vue 3 业务经验 | 从熟悉的列表、表单和组件分工切入。在筛选、表单和请求中检查引用、闭包、事件循环和竞态。 |
| 了解 TypeScript 基础和部分高级类型 | 从实际实体、输入和错误建模开始，将泛型与类型工具用到重复问题上，练习用收窄处理边界。 |
| React 与 TanStack 处在入门阶段 | 每个 React 练习先预测渲染或状态结果。先完成普通页面和原生请求，再体会 TanStack 各工具解决的问题。 |
| Node.js、SQL 和后端架构需要系统学习 | 从一条 HTTP 请求和一条 SQL 查询入手。先看到请求、数据和错误如何流动，再引入框架、ORM 和分层。 |
| Git、HTTP、Vite 有一定基础 | 用可复现提交、浏览器 Network、构建产物和故障演练检查理解深度。 |

以上依据自述制定，具体掌握度在首次用到相关知识时采样。

## 功能范围

| 范围 | 功能 | 教学价值 |
| --- | --- | --- |
| 首条全栈链路，P01–P04 | 一个种子 Workspace 与 Project。Issue 列表、创建、详情、编辑，包含标题、描述、固定状态、优先级及基础状态筛选。 | 同一个功能先经历本地状态、领域建模、内存 API 和持久化，比较四种状态边界。 |
| 可交付核心，P05–P09 | 可分享的详情与筛选 URL、列表与详情同步、搜索和分页排序、登录登出与注册、Workspace 成员管理、项目创建和查看、任务指派、受约束的状态流转、简单看板拖拽与更新冲突处理、关键路径测试和部署。 | 覆盖路由、缓存、权限隔离、事务、并发、端到端验证和可观测性。 |
| 课内演练或候选扩展 | 性能课对照测量普通列表与虚拟列表。评论、标签、业务操作历史可作为阶段练习或独立结课模块，按学习进度选用。子任务和 Issue 关联留作额外建模题。 | 保留一块真正需要独立分析、设计和交付的功能。 |

首版范围到基本协作与交付为止。视觉精修、完整复刻商业产品、实时协作、复杂自定义流程和分布式基础设施暂缓。

## 架构

```mermaid
flowchart LR
  Web["浏览器 · React SPA"]
  API["HTTP 入口 · Node.js / Hono"]
  Domain["业务用例 · Issue / Project / Workspace / Identity"]
  Data["数据访问 · SQL / Drizzle"]
  DB[("PostgreSQL")]
  Web -->|REST / JSON| API
  API --> Domain
  Domain --> Data
  Data --> DB
```

- 前后端分离，服务端为模块化单体。计划先建 `apps/web`，引入后端时增加 `apps/api`。跨应用确有稳定契约复用需求时，再建立 `packages/contracts`。契约只暴露请求、响应和必要的运行时 schema，数据库模型留在服务端。
- HTTP 入口负责输入校验、身份提取和异常响应。业务用例负责权限范围、状态流转和事务边界。数据访问负责查询、约束与持久化。先用少量函数表达边界，出现测试替身或实现替换需求时再引入依赖注入。
- 前端把筛选、分页等可分享状态放在 URL，表单草稿和临时交互留在界面状态，远程数据进入 Query 缓存。列表和详情各自的查询定义由 Router 预加载和页面组件复用。切换工作区和账号时检查缓存边界。[TanStack Router 外部数据加载](https://tanstack.com/router/latest/docs/guide/external-data-loading) · [TanStack Query 查询键](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- 初期可本地使用独立端口观察 HTTP 和 CORS。随后默认用 Vite 开发代理和同源生产入口统一浏览器中的 `/api` 路径。开发代理与部署入口的具体配置在相应课时按环境确定。
- 第一版 API 围绕 Issue 列表、创建、详情和更新。进入多 Workspace 阶段后，所有资源读写由服务端根据会话、成员身份和资源归属来约束。列表合同包含明确的排序与分页规则。可见错误和内部日志通过请求 ID 关联。

## 实体和数据约束

| 实体 | 关系与职责 | 落地时机 |
| --- | --- | --- |
| Workspace | 一对多关联 Project。隔离成员和业务数据。 | P02 建模，P04 放入种子数据，P06 开放用户操作。 |
| Project | 归属于一个 Workspace。一对多关联 Issue。 | P04 持久化，P06 纳入真实工作区权限范围。 |
| Issue | 归属于一个 Project。可指派给同 Workspace 的成员。初期用固定状态和优先级。后续用版本字段检测并发更新。 | P01 原型，P04 持久化，P06 流转与并发。 |
| User / Membership | User 与 Workspace 通过 Membership 建立多对多关系。Membership 持有工作区角色，同一用户在同一工作区只有一条成员记录。 | P02 建模，P06 持久化和授权。 |
| Session | User 一对多关联 Session，记录会话有效期，支持登出后失效。 | P06。 |
| Comment / Activity / Label | 候选扩展。Comment 与 Activity 从属 Issue 并关联操作者。Label 属于 Workspace，通过关联表与 Issue 建立多对多关系。 | 选中时再建表。 |

数据库先表达主外键、唯一约束和归属关系。权限规则在业务用例中显式检查。第一版建议采用 `owner/member` 两个角色，负责人须为当前 Workspace 的成员。在 P06 结合成员移除、负责人解除及最后一位 owner 的规则检验约束。并发更新使用带版本前置条件的原子写入并处理冲突。若加入业务操作历史，历史和对应业务变更共用事务。

## 选型、引入顺序与待确认事项

| 阶段 | 引入技术 | 当前问题与教学切入点 |
| --- | --- | --- |
| P00–P02 | Git、pnpm Workspace、Vite、React、TypeScript strict | 建立可复现的开发入口。通过纯前端快速观察渲染、状态与类型。 |
| P03 | Node.js `node:http` → Hono、REST、Zod | 先拆解一条 HTTP 请求，再用路由、中间件和运行时校验减少重复工作。[Node.js HTTP API](https://nodejs.org/api/http.html) · [Hono 的 Node.js 入口](https://hono.dev/docs/getting-started/nodejs) |
| P04 | PostgreSQL 和参数化 SQL → Drizzle，原生 `fetch` | 先学习关联、约束、事务和迁移，再让 Drizzle 承担常用查询与迁移流程。前端先暴露加载、错误、重复请求和竞态。[PostgreSQL 约束](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Drizzle 迁移](https://orm.drizzle.team/docs/migrations) |
| P05 | History API → TanStack Router。原生请求 → TanStack Query。受控表单和普通列表 → TanStack Form / Table | 分别解决 URL 导航、服务端状态、表单生命周期、表格交互。Form 用于有实际校验和提交状态的表单，Table 用于明确数据处理归属后的列表。 |
| P06–P07 | 服务端会话、适合学习场景的拖拽实现、按需 TanStack Virtual | 围绕权限、失败恢复与测量开展教学。生产使用成熟的密码存储、会话和 CSRF 防护方案。具体实现结合部署方式在 P06 核对。 |
| P08–P09 | Vitest、React Testing Library、Playwright、ESLint、Prettier、Docker、GitHub Actions | 用风险最低且最贴合行为的层级测试。Lint 和格式化可在协作规范成形时前移。需要本地数据库时可在 P04 使用现成容器，镜像构建、部署和故障回滚放在 P09。 |

模块化单体、首条 Issue 链路、简单角色和同源入口是初稿中的建议。运行时和依赖版本、会话组件、拖拽依赖及部署目标，在相关课时根据环境、官方资料和用户偏好确认。选型改变时记录实际触发原因。
