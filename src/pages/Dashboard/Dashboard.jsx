import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Wallet,
  CreditCard,
  Landmark,
  ArrowLeftRight,
  UserPlus,
  PlusCircle,
  Send,
  FileBarChart,
  Search,
} from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts'
import PageHeader from '../../components/Common/PageHeader'
import StatCard from '../../components/Cards/StatCard'
import DataTable from '../../components/Tables/DataTable'
import StatusBadge from '../../components/Cards/StatusBadge'
import ApiError from '../../components/Common/ApiError'
import Button from '../../components/Forms/Button'
import Input from '../../components/Forms/Input'
import EmptyState from '../../components/Common/EmptyState'
import userService from '../../services/userService'
import accountService from '../../services/accountService'
import loanService from '../../services/loanService'
import transactionService from '../../services/transactionService'
import {
  formatCurrency,
  formatDateTime,
  TRANSACTION_TYPE_STYLES,
  LOAN_STATUS_STYLES,
} from '../../utils/formatters'
import { toast } from 'react-toastify'

const PIE_COLORS = { APPLIED: '#f59e0b', APPROVED: '#3b6ff5', DISBURSED: '#8752ed', REPAID: '#22c55e' }
const LOAN_STATUS_ORDER = ['APPLIED', 'APPROVED', 'DISBURSED', 'REPAID']

function monthLabel(dateStr) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return 'Unknown'
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('1')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [userInfo, setUserInfo] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [loans, setLoans] = useState([])
  const [transactions, setTransactions] = useState([])

  async function loadDashboard(uid) {
    if (!uid) return
    setLoading(true)
    setError(null)
    try {
      const [userRes, accountsRes, loansRes, txRes] = await Promise.allSettled([
        userService.getUserById(uid),
        accountService.getAccountsByUser(uid),
        loanService.getLoansByUser(uid),
        transactionService.getTransactionsByUser(uid),
      ])

      setUserInfo(userRes.status === 'fulfilled' ? userRes.value.data : null)
      setAccounts(accountsRes.status === 'fulfilled' && Array.isArray(accountsRes.value.data) ? accountsRes.value.data : [])
      setLoans(loansRes.status === 'fulfilled' && Array.isArray(loansRes.value.data) ? loansRes.value.data : [])
      setTransactions(txRes.status === 'fulfilled' && Array.isArray(txRes.value.data) ? txRes.value.data : [])

      if ([userRes, accountsRes, loansRes, txRes].every((r) => r.status === 'rejected')) {
        setError('Could not reach the backend API. Is it running at http://localhost:8080?')
      }
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.')
      toast.error('Could not connect to backend API')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard(userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const totalBalance = useMemo(
    () => accounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0),
    [accounts]
  )

  const recentTx = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 6),
    [transactions]
  )

  const loanStatusData = useMemo(() => {
    const counts = loans.reduce((acc, l) => {
      const status = (l.status || 'APPLIED').toUpperCase()
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})
    return LOAN_STATUS_ORDER.filter((s) => counts[s] > 0).map((s) => ({ name: s, value: counts[s] }))
  }, [loans])

  const monthlyTxData = useMemo(() => {
    const buckets = {}
    transactions.forEach((t) => {
      const label = monthLabel(t.date)
      if (!buckets[label]) buckets[label] = { month: label, credits: 0, debits: 0, sortKey: new Date(t.date).getTime() || 0 }
      if ((t.type || '').toUpperCase() === 'DEBIT') buckets[label].debits += Number(t.amount) || 0
      else buckets[label].credits += Number(t.amount) || 0
    })
    return Object.values(buckets)
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-6)
      .map(({ sortKey, ...rest }) => rest)
  }, [transactions])

  const quickActions = [
    { label: 'New User', icon: UserPlus, path: '/users', color: 'bg-gradient-primary' },
    { label: 'Open Account', icon: PlusCircle, path: '/accounts', color: 'bg-secondary-500' },
    { label: 'New Transaction', icon: Send, path: '/transactions', color: 'bg-emerald-500' },
    { label: 'Apply Loan', icon: FileBarChart, path: '/loans', color: 'bg-amber-500' },
  ]

  const txColumns = [
    { key: 'id', label: 'Transaction ID', sortable: true },
    {
      key: 'type',
      label: 'Type',
      render: (row) => <StatusBadge status={row.type} styleMap={TRANSACTION_TYPE_STYLES} />,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (row) => (
        <span className={row.type === 'DEBIT' ? 'text-rose-500' : 'text-emerald-600'}>
          {row.type === 'DEBIT' ? '−' : '+'}
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    { key: 'date', label: 'Date', sortable: true, render: (row) => formatDateTime(row.date) },
  ]

  if (error) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Overview of your banking operations" />
        <ApiError message={error} onRetry={() => loadDashboard(userId)} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={userInfo ? `Welcome back, ${userInfo.name} 👋` : 'Welcome back 👋'}
        subtitle="Here's what's happening across MATHAN Bank today."
      />

      <div className="glass-panel mb-6 flex flex-col gap-3 rounded-xl2 p-4 sm:flex-row sm:items-end">
        <Input
          label="Viewing dashboard for User ID"
          icon={Search}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter user ID"
          containerClassName="max-w-xs"
        />
        <Button variant="outline" onClick={() => loadDashboard(userId)} loading={loading}>
          Load Dashboard
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Balance"
          value={Math.round(totalBalance)}
          icon={Wallet}
          gradient="bg-gradient-primary"
          prefix="₹"
        />
        <StatCard
          label="Total Accounts"
          value={accounts.length}
          icon={CreditCard}
          gradient="bg-secondary-500"
        />
        <StatCard
          label="Total Loans"
          value={loans.length}
          icon={Landmark}
          gradient="bg-amber-500"
        />
        <StatCard
          label="Total Transactions"
          value={transactions.length}
          icon={ArrowLeftRight}
          gradient="bg-emerald-500"
        />
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {quickActions.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -3 }}
            onClick={() => navigate(action.path)}
            className="glass flex flex-col items-center gap-2 rounded-xl2 p-4 text-center transition"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${action.color}`}>
              <action.icon size={18} />
            </div>
            <span className="text-xs font-medium text-[var(--text-primary)]">{action.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-xl2 p-5 lg:col-span-3"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-[var(--text-primary)]">
            Monthly Transactions
          </h3>
          {monthlyTxData.length === 0 ? (
            <EmptyState title="No transaction history yet" message="Credits and debits will appear here once this user has activity." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyTxData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,130,160,0.15)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 8px 32px rgba(31,41,100,0.15)',
                  }}
                />
                <Legend />
                <Bar dataKey="credits" fill="#3b6ff5" radius={[6, 6, 0, 0]} name="Credits" />
                <Bar dataKey="debits" fill="#8752ed" radius={[6, 6, 0, 0]} name="Debits" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel rounded-xl2 p-5 lg:col-span-2"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-[var(--text-primary)]">
            Loan Status Distribution
          </h3>
          {loanStatusData.length === 0 ? (
            <EmptyState title="No loans yet" message="This user has no loan applications on record." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={loanStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {loanStatusData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 8px 32px rgba(31,41,100,0.15)',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Recent Transactions
          </h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>
            View all
          </Button>
        </div>
        <DataTable
          columns={txColumns}
          data={recentTx}
          loading={loading}
          rowKey="id"
          pageSize={6}
          emptyTitle="No recent transactions"
          emptyMessage="New credits and debits will appear here."
        />
      </div>
    </div>
  )
}
