import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';

import { authApi } from '../api/endpoints.js';
import { useAuthStore } from '../stores/authStore.js';
import { Field } from '../components/forms/Field.jsx';
import { applyServerErrors, notifyMutationError } from '../utils/serverErrors.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', mobile: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const r = await authApi.register(payload);
      return r.data;
    },
    onSuccess: (data) => {
      setSession(data.token, data.user);
      queryClient.invalidateQueries({ queryKey: ['shops'] });
      toast.success('Account created');
      navigate('/app/shops', { replace: true });
    },
    onError: (err) => {
      const general = applyServerErrors(err, setError, ['name', 'email', 'mobile', 'password']);
      notifyMutationError(err, general);
    },
  });

  const onSubmit = handleSubmit((values) => {
    const payload = { ...values };
    if (!payload.mobile) delete payload.mobile;
    mutation.mutate(payload);
  });

  return (
    <div>
      <div className="mb-4 text-center">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-sm text-base-content/60">Start managing your inventory</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Field label="Full name" htmlFor="name" required error={errors.name}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="John Doe"
            className="input input-bordered w-full"
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
              maxLength: { value: 80, message: 'Name cannot exceed 80 characters' },
            })}
          />
        </Field>
        <Field label="Email" htmlFor="email" required error={errors.email}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input input-bordered w-full"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please provide a valid email',
              },
            })}
          />
        </Field>
        <Field
          label="Mobile"
          htmlFor="mobile"
          error={errors.mobile}
          hint="Optional"
        >
          <input
            id="mobile"
            type="tel"
            autoComplete="tel"
            placeholder="+1 555 000 0000"
            className="input input-bordered w-full"
            {...register('mobile', {
              validate: (v) =>
                !v || /^[0-9+\-\s]{6,20}$/.test(v) || 'Please provide a valid mobile number',
            })}
          />
        </Field>
        <Field label="Password" htmlFor="password" required error={errors.password}>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="input input-bordered w-full"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />
        </Field>

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <UserPlus size={16} />
          )}
          Create account
        </button>
      </form>

      <p className="text-center text-sm text-base-content/60 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="link link-hover text-primary font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}