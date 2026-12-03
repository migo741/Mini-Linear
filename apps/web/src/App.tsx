import { useState } from "react"
type Issue = {
  id: number
  title: string
  status: "todo" | "done"
}
const issues: Issue[] = [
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
  const [createIssueTitle, setCreateIssueTitle] = useState("")
  const visibleIssues = issues.filter(
    (issue) => filterStatus === "all" || issue.status === filterStatus,
  )
  const handleCreateIssue = () => {
    if (createIssueTitle.trim() === "") {
      return
    }
    const newIssue: Issue = {
      id: issues.length + 1,
      title: createIssueTitle,
      status: "todo",
    }
    issues.unshift(newIssue)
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
      <div>
        <input
          value={createIssueTitle}
          onChange={(e) => setCreateIssueTitle(e.target.value)}
        ></input>
        <button onClick={handleCreateIssue}>创建</button>
      </div>
      <ul>
        {visibleIssues.map((issue) => {
          return (
            <li key={issue.id}>
              {issue.id}: {issue.title}
            </li>
          )
        })}
      </ul>
    </main>
  )
}

export default App
