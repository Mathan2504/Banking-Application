import { useForm } from 'react-hook-form'
import { IndianRupee, User, CalendarClock } from 'lucide-react'
import Input from './Input'
import Select from './Select'
import Button from './Button'

const STATUS_OPTIONS = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'DISBURSED', label: 'Disbursed' },
  { value: 'REPAID', label: 'Repaid' },
]

// "2026-07-18T14:30" -> matches HTML5 datetime-local input value format
function nowForInput() {
  const d = new Date()
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function LoanForm({ onSubmit, onCancel, loading, defaultUserId }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      userId: defaultUserId || '',
      amount: '',
      applyDate: nowForInput(),
      approvalDate: '',
      disbursementDate: '',
      balance: '',
      status: 'APPLIED',
    },
  })

  const amount = watch('amount')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="User ID"
        icon={User}
        type="number"
        placeholder="e.g. 2"
        error={errors.userId?.message}
        {...register('userId', { required: 'User ID is required', valueAsNumber: true })}
      />
      <Input
        label="Amount"
        icon={IndianRupee}
        type="number"
        placeholder="250000"
        error={errors.amount?.message}
        {...register('amount', {
          required: 'Amount is required',
          min: { value: 1000, message: 'Minimum loan amount is 1,000' },
          valueAsNumber: true,
        })}
      />
      <Input
        label="Balance (outstanding)"
        icon={IndianRupee}
        type="number"
        placeholder={amount ? String(amount) : 'Defaults to amount if left blank'}
        error={errors.balance?.message}
        {...register('balance', { valueAsNumber: true })}
      />
      <Select
        label="Status"
        options={STATUS_OPTIONS}
        error={errors.status?.message}
        {...register('status', { required: 'Status is required' })}
      />
      <Input
        label="Apply Date"
        icon={CalendarClock}
        type="datetime-local"
        error={errors.applyDate?.message}
        {...register('applyDate', { required: 'Apply date is required' })}
      />
      <Input
        label="Approval Date (optional)"
        icon={CalendarClock}
        type="datetime-local"
        error={errors.approvalDate?.message}
        {...register('approvalDate')}
      />
      <Input
        label="Disbursement Date (optional)"
        icon={CalendarClock}
        type="datetime-local"
        error={errors.disbursementDate?.message}
        {...register('disbursementDate')}
      />
      <div className="mt-2 flex justify-end gap-3">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Submit Application
        </Button>
      </div>
    </form>
  )
}
