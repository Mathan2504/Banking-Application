import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { UserPlus, Mail, IdCard, Search } from 'lucide-react'
import PageHeader from '../../components/Common/PageHeader'
import SearchBar from '../../components/SearchBar/SearchBar'
import DataTable from '../../components/Tables/DataTable'
import RowActions from '../../components/Tables/RowActions'
import Button from '../../components/Forms/Button'
import Input from '../../components/Forms/Input'
import Modal from '../../components/Modal/Modal'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import UserForm from '../../components/Forms/UserForm'
import ApiError from '../../components/Common/ApiError'
import EmptyState from '../../components/Common/EmptyState'
import userService from '../../services/userService'
import { useDebounce } from '../../hooks/useDebounce'
import { getInitials } from '../../utils/formatters'

export default function Users() {
  const [users, setUsers] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const [lookupId, setLookupId] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [viewingUser, setViewingUser] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // The backend only exposes search-by-name and lookup-by-id — there's no
  // "list all users" endpoint, so this page doesn't auto-load on mount.
  useEffect(() => {
    async function runSearch() {
      if (!debouncedSearch) {
        setUsers([])
        setHasSearched(false)
        return
      }
      setLoading(true)
      setError(null)
      setHasSearched(true)
      try {
        const res = await userService.searchUserByName(debouncedSearch)
        const data = res.data
        setUsers(Array.isArray(data) ? data : data ? [data] : [])
      } catch (err) {
        setError(err.message)
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    runSearch()
  }, [debouncedSearch])

  async function handleLookupById() {
    if (!lookupId) return
    setLookupLoading(true)
    setError(null)
    try {
      const res = await userService.getUserById(lookupId)
      setUsers(res.data ? [res.data] : [])
      setHasSearched(true)
      setSearch('')
    } catch (err) {
      toast.error(err.message || `No user found with ID ${lookupId}`)
      setUsers([])
      setHasSearched(true)
    } finally {
      setLookupLoading(false)
    }
  }

  function openCreate() {
    setEditingUser(null)
    setFormOpen(true)
  }

  function openEdit(user) {
    setEditingUser(user)
    setFormOpen(true)
  }

  function refreshCurrentView() {
    if (lookupId) handleLookupById()
    else if (debouncedSearch) userService.searchUserByName(debouncedSearch).then((res) => {
      const data = res.data
      setUsers(Array.isArray(data) ? data : data ? [data] : [])
    })
  }

  async function handleSubmit(formData) {
    setSubmitting(true)
    try {
      const payload = { ...formData }
      if (editingUser && !payload.password) {
        delete payload.password
      }

      if (editingUser) {
        await userService.updateUser(editingUser.uid, payload)
        toast.success('User updated successfully')
      } else {
        await userService.createUser(payload)
        toast.success('User created successfully')
      }
      setFormOpen(false)
      refreshCurrentView()
    } catch (err) {
      toast.error(err.message || 'Failed to save user')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await userService.deleteUser(deleteTarget.uid)
      toast.success('User deleted')
      setDeleteTarget(null)
      refreshCurrentView()
    } catch (err) {
      toast.error(err.message || 'Failed to delete user')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'uid', label: 'UID', sortable: true },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-primary text-xs font-semibold text-white">
            {getInitials(row.name) || 'U'}
          </div>
          <p className="font-medium text-[var(--text-primary)]">{row.name}</p>
        </div>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <RowActions
          onView={() => setViewingUser(row)}
          onEdit={() => openEdit(row)}
          onDelete={() => setDeleteTarget(row)}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Look up customer accounts on MATHAN Bank by name or UID"
        actions={
          <Button icon={UserPlus} onClick={openCreate}>
            Add User
          </Button>
        }
      />

      <div className="glass-panel mb-6 flex flex-col gap-3 rounded-xl2 p-4 sm:flex-row sm:items-end">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v)
            setLookupId('')
          }}
          placeholder="Exact name…"
          className="w-full sm:max-w-xs"
        />
        <div className="flex items-end gap-3">
          <Input
            label="Or lookup by UID"
            icon={Search}
            value={lookupId}
            onChange={(e) => {
              setLookupId(e.target.value)
              setSearch('')
            }}
            placeholder="e.g. 1"
            containerClassName="w-32"
          />
          <Button variant="outline" loading={lookupLoading} onClick={handleLookupById}>
            Lookup
          </Button>
        </div>
      </div>

      {error ? (
        <ApiError message={error} onRetry={refreshCurrentView} />
      ) : !hasSearched ? (
        <EmptyState
          icon={Search}
          title="Search for a user"
          message="This API only supports lookup by name or UID — there's no endpoint to browse every user. Name search is an exact match (not partial/fuzzy), so type the full name, or enter a UID to look one up directly."
        />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          rowKey="uid"
          emptyTitle="No users found"
          emptyMessage="Try a different name or UID."
        />
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? 'Update User' : 'Create New User'}
      >
        <UserForm
          defaultValues={editingUser}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          loading={submitting}
        />
      </Modal>

      <Modal
        isOpen={!!viewingUser}
        onClose={() => setViewingUser(null)}
        title="User Details"
        size="sm"
      >
        {viewingUser && (
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary text-xl font-semibold text-white">
              {getInitials(viewingUser.name)}
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {viewingUser.name}
              </p>
            </div>
            <div className="w-full space-y-2 text-left text-sm">
              <div className="flex items-center gap-2 rounded-lg bg-slate-500/5 px-3 py-2">
                <IdCard size={15} className="text-primary-500" /> UID: {viewingUser.uid}
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-slate-500/5 px-3 py-2">
                <Mail size={15} className="text-primary-500" /> {viewingUser.email}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this user?"
        message={`This will permanently remove ${deleteTarget?.name ?? 'this user'} and cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
