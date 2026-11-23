import { useState } from 'react'
import { Outlet, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Toast from './components/Toast'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import NewProject from './pages/NewProject'
import Settings from './pages/Settings'

function AppShell({ notify }: { notify: (msg: string, type?: string) => void }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Header notify={notify} />
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null)

  const notify = (msg: string, type: string = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <>
      <Routes>
        <Route element={<AppShell notify={notify} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects notify={notify} />} />
          <Route path="/projects/new" element={<NewProject notify={notify} />} />
          <Route path="/projects/:id" element={<ProjectDetail notify={notify} />} />
          <Route path="/settings" element={<Settings notify={notify} />} />
        </Route>
      </Routes>
      {toast && <Toast message={toast.msg} type={toast.type} />}
    </>
  )
}
