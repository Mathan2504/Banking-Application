import { useForm } from 'react-hook-form'
import { Hash, IndianRupee } from 'lucide-react'
import Input from './Input'
import Button from './Button'

export default function AccountForm({ onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { accountNo: '', balance: '' } })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Account Number"
        icon={Hash}
        placeholder="e.g. 40021178"
        error={errors.accountNo?.message}
        {...register('accountNo', { required: 'Account number is required' })}
      />
      <Input
        label="Balance"
        icon={IndianRupee}
        type="number"
        step="0.01"
        placeholder="5000"
        error={errors.balance?.message}
        {...register('balance', {
          required: 'Balance is required',
          min: { value: 0, message: 'Balance cannot be negative' },
          valueAsNumber: true,
        })}
      />
      <div className="mt-2 flex justify-end gap-3">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Open Account
        </Button>
      </div>
    </form>
  )
}
