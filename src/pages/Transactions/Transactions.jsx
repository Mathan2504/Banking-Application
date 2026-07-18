import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { ArrowDownCircle, ArrowUpCircle, Search, Filter, Hash } from 'lucide-react'
import PageHeader from '../../components/Common/PageHeader'
import Button from '../../components/Forms/Button'
import Input from '../../components/Forms/Input'
import Modal from '../../components/Modal/Modal'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import TransactionForm from '../../components/Forms/TransactionForm'
import DataTable from '../../components/Tables/DataTable'
import StatusBadge from '../../components/Cards/StatusBadge'
import RowActions from '../../components/Tables/RowActions'
import ApiError from '../../components/Common/ApiError'
import transactionService from '../../services/transactionService'
import { formatCurrency, formatDateTime, TRANSACTION_TYPE_STYLES } from '../../utils/formatters'

export default function Transactions() {
  const [userId, setUserId] = useState('1')
  const [accountFilter, setAccountFilter] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formType, setFormType] = useState('CREDIT')
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [dateFilter, setDateFilter] = useState({ start: '', end: '' })
  const [amountFilter, setAmountFilter] = useState({ min: '', max: '' })

  // The backend only exposes GET /api/transaction/user/{userId} for
  // listing (plus date-range and amount-range variants) — there is no
  // endpoint to list by account. This is the single source of truth the
  // page loads; account filtering below is applied client-side on top of
  // whatever this currently holds.
  async function loadTransactions(uid) {
    if (!uid) return
    setLoading(true)
    setError(null)
    try {
      const res = await transactionService.getTransactionsByUser(uid)
      const data = res.data
      setTransactions(Array.isArray(data) ? data : data ? [data] : [])
    } catch (err) {
      setError(err.message)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTransactions(userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // FIX: previously, typing a new User ID into the box did nothing until
  // you happened to click "Reset filters" — there was no explicit trigger
  // tied to the User ID field itself, so it looked like filtering by user
  // was broken. This is that trigger.
  function handleLoadForUser() {
    loadTransactions(userId)
  }

  async function handleDateFilter() {
    if (!dateFilter.start || !dateFilter.end) {
      toast.warning('Select both start and end dates')
      return
    }
    setLoading(true)
    try {
      const res = await transactionService.getTransactionsByDate(userId, dateFilter.start, dateFilter.end)
      setTransactions(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      toast.error(err.message || 'Failed to filter by date')
    } finally {
      setLoading(false)
    }
  }

  async function handleAmountFilter() {
    if (!amountFilter.min || !amountFilter.max) {
      toast.warning('Enter both min and max amount')
      return
    }
    setLoading(true)
    try {
      const res = await transactionService.getTransactionsByAmount(userId, amountFilter.min, amountFilter.max)
      setTransactions(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      toast.error(err.message || 'Failed to filter by amount')
    } finally {
      setLoading(false)
    }
  }

  // FIX: there is no backend endpoint to filter transactions by account,
  // and account was never even part of the JSON response before (hidden
  // behind @JsonBackReference). Now that the backend exposes `accountId`
  // on each Transaction, this filters the already-loaded list client-side.
  const visibleTransactions = useMemo(() => {
    if (!accountFilter) return transactions
    return transactions.filter((t) => String(t.accountId) === String(accountFilter))
  }, [transactions, accountFilter])

  function openForm(type) {
    setFormType(type)
    setFormOpen(true)
  }

  async function handleSubmit(formData) {
    setSubmitting(true)
    try {
      const { accountId, ...txPayload } = formData
      await transactionService.createTransaction(accountId, txPayload)
      toast.success(`${txPayload.type === 'CREDIT' ? 'Credit' : 'Debit'} transaction successful`)
      setFormOpen(false)
      loadTransactions(userId)
    } catch (err) {
      toast.error(err.message || 'Transaction failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await transactionService.deleteTransaction(deleteTarget.accountId, deleteTarget.id)
      toast.success('Transaction deleted')
      setDeleteTarget(null)
      loadTransactions(userId)
    } catch (err) {
      toast.error(err.message || 'Failed to delete transaction')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'id', label: 'Transaction ID', sortable: true },
    { key: 'accountId', label: 'Account ID', sortable: true },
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
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (row) => formatDateTime(row.date),
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => <StatusBadge status={row.type} styleMap={TRANSACTION_TYPE_STYLES} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => <RowActions onDelete={() => setDeleteTarget(row)} />,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Credit, debit, and review account activity"
        actions={
          <>
            <Button icon={ArrowDownCircle} variant="secondary" onClick={() => openForm('CREDIT')}>
              Credit
            </Button>
            <Button icon={ArrowUpCircle} variant="danger" onClick={() => openForm('DEBIT')}>
              Debit
            </Button>
          </>
        }
      />

      <div className="glass-panel mb-6 grid grid-cols-1 gap-4 rounded-xl2 p-4 lg:grid-cols-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="User ID"
            icon={Search}
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            containerClassName="w-full"
          />
          <Button variant="outline" onClick={handleLoadForUser}>
            Load
          </Button>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Filter by Account ID"
            icon={Hash}
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            placeholder="Leave blank for all accounts"
            containerClassName="w-full"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Start Date"
            type="date"
            value={dateFilter.start}
            onChange={(e) => setDateFilter((f) => ({ ...f, start: e.target.value }))}
            containerClassName="w-full"
          />
          <Input
            label="End Date"
            type="date"
            value={dateFilter.end}
            onChange={(e) => setDateFilter((f) => ({ ...f, end: e.target.value }))}
            containerClassName="w-full"
          />
          <Button variant="outline" icon={Filter} onClick={handleDateFilter}>
            Filter
          </Button>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end lg:col-span-2">
          <Input
            label="Min Amount"
            type="number"
            value={amountFilter.min}
            onChange={(e) => setAmountFilter((f) => ({ ...f, min: e.target.value }))}
            containerClassName="w-full"
          />
          <Input
            label="Max Amount"
            type="number"
            value={amountFilter.max}
            onChange={(e) => setAmountFilter((f) => ({ ...f, max: e.target.value }))}
            containerClassName="w-full"
          />
          <Button variant="outline" icon={Filter} onClick={handleAmountFilter}>
            Filter
          </Button>
        </div>
      </div>

      <div className="mb-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setAccountFilter('')
            loadTransactions(userId)
          }}
        >
          Reset filters
        </Button>
      </div>

      {error ? (
        <ApiError message={error} onRetry={() => loadTransactions(userId)} />
      ) : (
        <DataTable
          columns={columns}
          data={visibleTransactions}
          loading={loading}
          rowKey="id"
          emptyTitle="No transactions found"
          emptyMessage="Credits and debits for this account will appear here."
        />
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={formType === 'CREDIT' ? 'New Credit Transaction' : 'New Debit Transaction'}
      >
        <TransactionForm
          defaultType={formType}
          defaultAccountId={accountFilter}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          loading={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this transaction?"
        message="This will permanently remove the transaction record and cannot be undone."
        loading={deleting}
      />
    </div>
  )
}
