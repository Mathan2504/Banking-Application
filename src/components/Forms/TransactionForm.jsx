import { useForm } from 'react-hook-form'
import { IndianRupee, Hash, CalendarClock } from 'lucide-react'
import Input from './Input'
import Select from './Select'
import Button from './Button'

const TX_TYPES = [
  { value: 'CREDIT', label: 'Credit' },
  { value: 'DEBIT', label: 'Debit' },
]

// "2026-07-18T14:30" -> matches HTML5 datetime-local input value format
function nowForInput() {
  const d = new Date()
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function TransactionForm({ onSubmit, onCancel, loading, defaultType, defaultAccountId }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountId: defaultAccountId || '',
      type: defaultType || 'CREDIT',
      amount: '',
      date: nowForInput(),
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Account ID"
        icon={Hash}
        type="number"
        placeholder="e.g. 1"
        error={errors.accountId?.message}
        {...register('accountId', { required: 'Account ID is required', valueAsNumber: true })}
      />
      <Select
        label="Type"
        options={TX_TYPES}
        error={errors.type?.message}
        {...register('type', { required: 'Transaction type is required' })}
      />
      <Input
        label="Amount"
        icon={IndianRupee}
        type="number"
        step="0.01"
        placeholder="1500"
        error={errors.amount?.message}
        {...register('amount', {
          required: 'Amount is required',
          min: { value: 1, message: 'Amount must be greater than 0' },
          valueAsNumber: true,
        })}
      />
      <Input
        label="Date"
        icon={CalendarClock}
        type="datetime-local"
        error={errors.date?.message}
        {...register('date', { required: 'Date is required' })}
      />
      <div className="mt-2 flex justify-end gap-3">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Confirm
        </Button>
      </div>
    </form>
  )
}
