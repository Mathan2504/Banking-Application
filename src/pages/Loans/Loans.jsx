import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Landmark, Search, ArrowRightCircle } from 'lucide-react'
import PageHeader from '../../components/Common/PageHeader'
import Button from '../../components/Forms/Button'
import Input from '../../components/Forms/Input'
import Modal from '../../components/Modal/Modal'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import LoanForm from '../../components/Forms/LoanForm'
import DataTable from '../../components/Tables/DataTable'
import StatusBadge from '../../components/Cards/StatusBadge'
import RowActions from '../../components/Tables/RowActions'
import ApiError from '../../components/Common/ApiError'
import loanService from '../../services/loanService'
import { formatCurrency, formatDate, LOAN_STATUS_STYLES } from '../../utils/formatters'

// Loan lifecycle as defined by the backend Loan entity
const STATUS_FLOW = ['APPLIED', 'APPROVED', 'DISBURSED', 'REPAID']

function nextStatus(current) {
  const idx = STATUS_FLOW.indexOf((current || 'APPLIED').toUpperCase())
  return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null
}

export default function Loans() {
  const [userId, setUserId] = useState('1')
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [viewingLoan, setViewingLoan] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(null)

  async function loadLoans(uid) {
    if (!uid) return
    setLoading(true)
    setError(null)
    try {
      const res = await loanService.getLoansByUser(uid)
      const data = res.data
      setLoans(Array.isArray(data) ? data : data ? [data] : [])
    } catch (err) {
      setError(err.message)
      setLoans([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLoans(userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleApply(formData) {
    setSubmitting(true)
    try {
      const { userId: applyUserId, ...loanPayload } = formData
      // Empty optional fields come back as '' from the datetime-local/number
      // inputs — strip those so we send null instead of an invalid string.
      if (!loanPayload.approvalDate) delete loanPayload.approvalDate
      if (!loanPayload.disbursementDate) delete loanPayload.disbursementDate
      if (!loanPayload.balance && loanPayload.balance !== 0) delete loanPayload.balance

      await loanService.applyLoan(applyUserId, loanPayload)
      toast.success('Loan application submitted')
      setFormOpen(false)
      // Applying for a different user than the one currently being viewed
      // shouldn't leave the new loan invisible — switch the lookup to it.
      setUserId(String(applyUserId))
      loadLoans(applyUserId)
    } catch (err) {
      toast.error(err.message || 'Failed to submit loan application')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAdvanceStatus(loan) {
    const target = nextStatus(loan.status)
    if (!target) return
    setStatusUpdating(loan.id)
    try {
      await loanService.updateLoanStatus(loan.id, target)
      toast.success(`Loan marked as ${target}`)
      loadLoans(userId)
    } catch (err) {
      toast.error(err.message || 'Failed to update loan status')
    } finally {
      setStatusUpdating(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await loanService.deleteLoan(userId, deleteTarget.id)
      toast.success('Loan record deleted')
      setDeleteTarget(null)
      loadLoans(userId)
    } catch (err) {
      toast.error(err.message || 'Failed to delete loan')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'id', label: 'Loan ID', sortable: true },
    { key: 'userId', label: 'User ID', sortable: true },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (row) => formatCurrency(row.amount),
    },
    {
      key: 'applyDate',
      label: 'Apply Date',
      sortable: true,
      render: (row) => formatDate(row.applyDate),
    },
    {
      key: 'approvalDate',
      label: 'Approval Date',
      render: (row) => formatDate(row.approvalDate),
    },
    {
      key: 'disbursementDate',
      label: 'Disbursement Date',
      render: (row) => formatDate(row.disbursementDate),
    },
    {
      key: 'balance',
      label: 'Balance',
      sortable: true,
      render: (row) => formatCurrency(row.balance),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} styleMap={LOAN_STATUS_STYLES} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const target = nextStatus(row.status)
        return (
          <div className="flex items-center gap-1.5">
            {target && (
              <button
                onClick={() => handleAdvanceStatus(row)}
                disabled={statusUpdating === row.id}
                aria-label={`Mark as ${target}`}
                title={`Mark as ${target}`}
                className="rounded-lg p-1.5 text-primary-600 transition hover:bg-primary-500/10 hover:scale-110"
              >
                <ArrowRightCircle size={16} />
              </button>
            )}
            <RowActions
              onView={() => setViewingLoan(row)}
              onDelete={() => setDeleteTarget(row)}
            />
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title="Loans"
        subtitle="Track applications, approvals, and repayments"
        actions={
          <Button icon={Landmark} onClick={() => setFormOpen(true)}>
            Apply Loan
          </Button>
        }
      />

      <div className="glass-panel mb-6 flex flex-col gap-3 rounded-xl2 p-4 sm:flex-row sm:items-end">
        <Input
          label="Lookup loans by User ID"
          icon={Search}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter user ID"
          containerClassName="max-w-xs"
        />
        <Button variant="outline" onClick={() => loadLoans(userId)}>
          Fetch Loans
        </Button>
      </div>

      {error ? (
        <ApiError message={error} onRetry={() => loadLoans(userId)} />
      ) : (
        <DataTable
          columns={columns}
          data={loans}
          loading={loading}
          rowKey="id"
          emptyTitle="No loans found"
          emptyMessage="This user has no loan applications yet."
        />
      )}

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title="Apply for a Loan">
        <LoanForm
          onSubmit={handleApply}
          onCancel={() => setFormOpen(false)}
          loading={submitting}
          defaultUserId={userId}
        />
      </Modal>

      <Modal isOpen={!!viewingLoan} onClose={() => setViewingLoan(null)} title="Loan Details" size="sm">
        {viewingLoan && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Loan ID</span>
              <span className="font-medium">{viewingLoan.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Amount</span>
              <span className="font-medium">{formatCurrency(viewingLoan.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Apply Date</span>
              <span className="font-medium">{formatDate(viewingLoan.applyDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Approval Date</span>
              <span className="font-medium">{formatDate(viewingLoan.approvalDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Disbursement Date</span>
              <span className="font-medium">{formatDate(viewingLoan.disbursementDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Balance</span>
              <span className="font-medium">{formatCurrency(viewingLoan.balance)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Status</span>
              <StatusBadge status={viewingLoan.status} styleMap={LOAN_STATUS_STYLES} />
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">User ID</span>
              <span className="font-medium">{viewingLoan.userId ?? userId}</span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this loan record?"
        message="This will permanently remove the loan record and cannot be undone."
        loading={deleting}
      />
    </div>
  )
}
