import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { STORAGE_KEY } from './utils/storage'

const seedStorage = (value: unknown) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('adds a todo item', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText('新任务内容'), '学习 React Testing Library')
    await user.click(screen.getByRole('button', { name: '新增任务' }))

    expect(screen.getByText('学习 React Testing Library')).toBeInTheDocument()
  })

  it('toggles a todo item completion state', async () => {
    const user = userEvent.setup()

    seedStorage([{ id: '1', text: '完成单元测试', completed: false }])

    render(<App />)

    await user.click(screen.getByRole('button', { name: '完成任务：完成单元测试' }))

    expect(screen.getByText('完成单元测试')).toHaveClass('completed')
    expect(screen.getByRole('button', { name: '取消完成：完成单元测试' })).toBeInTheDocument()
  })

  it('deletes a todo item', async () => {
    const user = userEvent.setup()

    seedStorage([{ id: '1', text: '删除我', completed: false }])

    render(<App />)

    await user.click(screen.getByRole('button', { name: '删除任务：删除我' }))

    expect(screen.queryByText('删除我')).not.toBeInTheDocument()
  })

  it('filters completed and active todos', async () => {
    const user = userEvent.setup()

    seedStorage([
      { id: '1', text: '已完成任务', completed: true },
      { id: '2', text: '未完成任务', completed: false },
    ])

    render(<App />)

    await user.click(screen.getByRole('tab', { name: '未完成' }))
    expect(screen.getByText('未完成任务')).toBeInTheDocument()
    expect(screen.queryByText('已完成任务')).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: '已完成' }))
    expect(screen.getByText('已完成任务')).toBeInTheDocument()
    expect(screen.queryByText('未完成任务')).not.toBeInTheDocument()
  })

  it('reads initial todos from localStorage and persists updates', async () => {
    const user = userEvent.setup()

    seedStorage([{ id: '1', text: '初始任务', completed: false }])

    render(<App />)

    expect(screen.getByText('初始任务')).toBeInTheDocument()

    await user.type(screen.getByLabelText('新任务内容'), '新的持久化任务')
    await user.click(screen.getByRole('button', { name: '新增任务' }))

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: '初始任务', completed: false }),
        expect.objectContaining({ text: '新的持久化任务', completed: false }),
      ]),
    )
  })
})
