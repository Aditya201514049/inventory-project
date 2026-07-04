import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';

import { authApi } from '../api/endpoints.js';
import { useAuthStore } from '../stores/authStore.js';
import { Field } from '../components/forms/Field.jsx';
import { applyServerErrors, notifyMutationError } from '../utils/serverErrors.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const r = await authApi.login(payload);
      return r.data;
    },
    onSuccess: (data) => {
      setSession(data.token, data.user);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
      queryClient.invalidateQueries({ queryKey: ['shops'] });
      toast.success('Welcome back');
      const from = location.state?.from?.pathname || '/app/dashboard';
      navigate(from, { replace: true });
    },
    onError: (err) => {
      const general = applyServerErrors(err, setError, ['email', 'password']);
      notifyMutationError(err, general);
    },
  });

  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <div>
      <div className="mb-4 text-center">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-sm text-base-content/60">Sign in to manage your shop</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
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
        <Field label="Password" htmlFor="password" required error={errors.password}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="input input-bordered w-full"
            {...register('password', { required: 'Password is required' })}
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
            <LogIn size={16} />
          )}
          Sign in
        </button>
      </form>

      <p className="text-center text-sm text-base-content/60 mt-5">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="link link-hover text-primary font-medium">
          Create one
        </Link>
      </p>
    </div>
  );
}