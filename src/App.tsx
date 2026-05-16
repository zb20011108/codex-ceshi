import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import { readTodos, writeTodos } from './utils/storage'
import type { FilterType, Todo } from './types/todo'

const filterOptions: Array<{ label: string; value: FilterType }> = [
  { label: '全部', value: 'all' },
  { label: '未完成', value: 'active' },
  { label: '已完成', value: 'completed' },
]

const getFilteredTodos = (todos: Todo[], filter: FilterType) => {
  switch (filter) {
    case 'active':
      return todos.filter((todo) => !todo.completed)
    case 'completed':
      return todos.filter((todo) => todo.completed)
    default:
      return todos
  }
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => readTodos())
  const [filter, setFilter] = useState<FilterType>('all')
  const [draft, setDraft] = useState('')

  useEffect(() => {
    writeTodos(todos)
  }, [todos])

  const filteredTodos = useMemo(() => getFilteredTodos(todos, filter), [filter, todos])
  const remainingCount = todos.filter((todo) => !todo.completed).length

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextText = draft.trim()
    if (!nextText) {
      return
    }

    setTodos((currentTodos) => [
      {
        id: crypto.randomUUID(),
        text: nextText,
        completed: false,
      },
      ...currentTodos,
    ])
    setDraft('')
  }

  const handleToggle = (id: string) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  const handleDelete = (id: string) => {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id))
  }

  return (
    <main className="app-shell">
      <section className="todo-card">
        <header className="hero">
          <p className="eyebrow">React + TypeScript</p>
          <h1>Todo List</h1>
          <p className="hero-copy">把待办、完成状态和筛选都收拢在一个简单清爽的页面里。</p>
        </header>

        <form className="todo-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="todo-input">
            新任务内容
          </label>
          <input
            id="todo-input"
            className="todo-input"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="输入任务内容，例如：完成今天的前端练习"
          />
          <button className="primary-button" type="submit">
            新增任务
          </button>
        </form>

        <section className="toolbar" aria-label="任务筛选">
          <div className="filter-group" role="tablist" aria-label="筛选任务">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={filter === option.value}
                className={filter === option.value ? 'filter-button active' : 'filter-button'}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="summary">剩余 {remainingCount} 项未完成</p>
        </section>

        <section className="todo-list-section" aria-live="polite">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <h2>暂无任务</h2>
              <p>试着添加一条任务，或者切换筛选查看其他状态。</p>
            </div>
          ) : (
            <ul className="todo-list">
              {filteredTodos.map((todo) => (
                <li key={todo.id} className="todo-item">
                  <button
                    type="button"
                    className={todo.completed ? 'status-button done' : 'status-button'}
                    onClick={() => handleToggle(todo.id)}
                    aria-label={todo.completed ? `取消完成：${todo.text}` : `完成任务：${todo.text}`}
                  >
                    {todo.completed ? '已完成' : '待完成'}
                  </button>

                  <span className={todo.completed ? 'todo-text completed' : 'todo-text'}>
                    {todo.text}
                  </span>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(todo.id)}
                    aria-label={`删除任务：${todo.text}`}
                  >
                    删除
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
