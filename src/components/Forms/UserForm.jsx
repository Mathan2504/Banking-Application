import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { User, Mail, Lock } from 'lucide-react'
import Input from './Input'
import Button from './Button'
import { nameRules, emailRules, passwordRules } from '../../utils/validators'

export default function UserForm({ defaultValues, onSubmit, onCancel, loading }) {
  const isEdit = !!defaultValues
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: defaultValues || { name: '', email: '', password: '' } })

  useEffect(() => {
    if (defaultValues) reset({ ...defaultValues, password: '' })
  }, [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="Name"
        icon={User}
        placeholder="Jordan Blake"
        error={errors.name?.message}
        {...register('name', nameRules)}
      />
      <Input
        label="Email"
        icon={Mail}
        placeholder="jordan@example.com"
        error={errors.email?.message}
        {...register('email', emailRules)}
      />
      <Input
        label="Password"
        icon={Lock}
        type="password"
        placeholder={isEdit ? 'Leave blank to keep current password' : '••••••••'}
        error={errors.password?.message}
        {...register('password', isEdit ? {} : passwordRules)}
      />
      <div className="mt-2 flex justify-end gap-3">
        <Button variant="ghost" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {isEdit ? 'Update User' : 'Create User'}
        </Button>
      </div>
    </form>
  )
}
