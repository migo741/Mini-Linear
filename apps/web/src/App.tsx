import { useState } from "react"
type Issue = {
  id: number
  title: string
  status: "todo" | "done"
}
const initialIssues: Issue[] = [
  {
    id: 1,
    title: "Issue首页",
    status: "todo",
  },
  {
    id: 2,
    title: "Issue列表页",
    status: "todo",
  },
  {
    id: 3,
    title: "Issue详情页",
    status: "done",
  },
]

function App() {
  const [filterStatus, setFilterStatus] = useState<"all" | "todo" | "done">(
    "all",
  )
  const [inputError, setInputError] = useState("")
  const [issues, setIssues] = useState<Issue[]>(initialIssues)
  const [createIssueTitle, setCreateIssueTitle] = useState("")
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null)

  const visibleIssues = issues.filter(
    (issue) => filterStatus === "all" || issue.status === filterStatus,
  )
  const selectedIssue = issues.find((issue) => issue.id === selectedIssueId)
  const handleCreateIssue = () => {
    const title = createIssueTitle.trim()
    if (title === "") {
      setInputError("问题标题不能为空")
      return
    }
    const newIssue: Issue = {
      id: issues.length + 1,
      title: title,
      status: "todo",
    }
    setIssues([newIssue, ...issues])
    setFilterStatus("all")
    setInputError("")
    setCreateIssueTitle("")
  }

  return (
    <main>
      <h1>Mini Linear</h1>
      <button onClick={() => setFilterStatus("all")}>全部</button>
      <button onClick={() => setFilterStatus("todo")}>待处理</button>
      <button
        onClick={() => {
          setFilterStatus("done")
        }}
      >
        已完成
      </button>
      <div
        style={{
          width: "300px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div>
          <input
            value={createIssueTitle}
            onChange={(e) => setCreateIssueTitle(e.target.value)}
            style={{ borderColor: inputError ? "red" : undefined }}
          ></input>
          <button onClick={handleCreateIssue}>创建</button>
        </div>
        {inputError && <span style={{ color: "red" }}>{inputError}</span>}
      </div>
      <ul>
        {visibleIssues.map((issue) => {
          return (
            <li key={issue.id} onClick={() => setSelectedIssueId(issue.id)}>
              {issue.id}: {issue.title}
            </li>
          )
        })}
      </ul>
      {selectedIssue && (
        <div style={{ marginTop: "16px" }}>
          <div>
            <span style={{ marginRight: "8px" }}>详情页</span>
            <button onClick={() => setSelectedIssueId(null)}>关闭详情</button>
          </div>

          <ul>
            {selectedIssueId !== null && (
              <li>
                {selectedIssue?.title}:{selectedIssue?.status}:
                {selectedIssue?.id}
              </li>
            )}
          </ul>
        </div>
      )}
    </main>
  )
}

export default App
