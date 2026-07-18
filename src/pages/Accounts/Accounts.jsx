import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { PlusCircle, Search } from 'lucide-react'
import PageHeader from '../../components/Common/PageHeader'
import Button from '../../components/Forms/Button'
import Input from '../../components/Forms/Input'
import Modal from '../../components/Modal/Modal'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import AccountForm from '../../components/Forms/AccountForm'
import BalanceCard from '../../components/Cards/BalanceCard'
import EmptyState from '../../components/Common/EmptyState'
import ApiError from '../../components/Common/ApiError'
import { SkeletonCard } from '../../components/Loader/Skeleton'
import accountService from '../../services/accountService'

export default function Accounts() {
  const [userId, setUserId] = useState('1')
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function loadAccounts(uid) {
    if (!uid) return
    setLoading(true)
    setError(null)
    try {
      const res = await accountService.getAccountsByUser(uid)
      const data = res.data
      setAccounts(Array.isArray(data) ? data : data ? [data] : [])
    } catch (err) {
      setError(err.message)
      setAccounts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAccounts(userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleCreate(formData) {
    setSubmitting(true)
    try {
      await accountService.createAccount(userId, formData)
      toast.success('Account opened successfully')
      setFormOpen(false)
      loadAccounts(userId)
    } catch (err) {
      toast.error(err.message || 'Failed to open account')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await accountService.deleteAccount(userId, deleteTarget.id)
      toast.success('Account closed')
      setDeleteTarget(null)
      loadAccounts(userId)
    } catch (err) {
      toast.error(err.message || 'Failed to delete account')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Accounts"
        subtitle="View balances and manage customer bank accounts"
        actions={
          <Button icon={PlusCircle} onClick={() => setFormOpen(true)}>
            Open Account
          </Button>
        }
      />

      <div className="glass-panel mb-6 flex flex-col gap-3 rounded-xl2 p-4 sm:flex-row sm:items-end">
        <Input
          label="Lookup accounts by User ID"
          icon={Search}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter user ID"
          containerClassName="max-w-xs"
        />
        <Button variant="outline" onClick={() => loadAccounts(userId)}>
          Fetch Accounts
        </Button>
      </div>

      {error ? (
        <ApiError message={error} onRetry={() => loadAccounts(userId)} />
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <EmptyState
          title="No accounts found"
          message="This user doesn't have any accounts yet. Open one to get started."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {accounts.map((acc) => (
            <div key={acc.id} className="flex flex-col gap-3">
              <BalanceCard account={acc} />
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(acc)}
                  className="!text-rose-500"
                >
                  Close Account
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title="Open New Account">
        <AccountForm
          onSubmit={handleCreate}
          onCancel={() => setFormOpen(false)}
          loading={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Close this account?"
        message="This will permanently close the account and cannot be undone."
        loading={deleting}
      />
    </div>
  )
}
