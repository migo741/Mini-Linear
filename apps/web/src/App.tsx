type Issue = {
  id: number
  title: string
}
const issues: Issue[] = [
  {
    id: 1,
    title: "Issue首页",
  },
  {
    id: 2,
    title: "Issue列表页",
  },
  {
    id: 3,
    title: "Issue详情页",
  },
]

function App() {
  return (
    <main>
      <h1>Mini Linear</h1>
      <ul>
        {issues.map((issue) => {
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
