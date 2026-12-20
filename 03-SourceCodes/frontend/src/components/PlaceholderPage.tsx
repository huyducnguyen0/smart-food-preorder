import { Link } from 'react-router'

/** Trang giữ chỗ cho màn hình chưa làm; được thay bằng màn thật ở task tương ứng. */
export function PlaceholderPage({ title, task }: { title: string; task: string }) {
  const safeTitle = title.trim() || 'Đang cập nhật'
  const safeTask = task.trim() || 'PB-TBD'

  return (
    <div className="empty">
      <h1>{safeTitle}</h1>
      <p className="muted">Màn hình này đang được xây dựng ({safeTask}).</p>
      <Link className="btn btn-primary" to="/">
        Về thực đơn
      </Link>
    </div>
  )
}
