import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ToastProvider from './components/ToastProvider'
import AddExpense from './pages/AddExpense'
import Dashboard from './pages/Dashboard'
import ExpenseList from './pages/ExpenseList'
import Profile from './pages/Profile'
import Reports from './pages/Reports'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/expenses" element={<ExpenseList />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="/expenses/new" element={<AddExpense key="new" />} />
          <Route path="/expenses/edit/:id" element={<AddExpense />} />
          <Route path="/add" element={<Navigate to="/expenses/new" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
