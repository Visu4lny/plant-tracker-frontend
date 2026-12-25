import { useForm } from "react-hook-form";
import { AuthPage } from "../components/AuthPage";
import { useState } from "react";
import type { LoginCredentials } from "../types";
import { authApi } from "../api";
import { inviteCode, pathAfterLogin } from "../inviteCode";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

export const LoginPage = () => {
  const {
      register,
      handleSubmit,
      formState: { errors }
    } = useForm({
      mode: 'onSubmit',
      defaultValues: {
        email: '',
        password: ''
      }
    });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const onSubmit = async (data: LoginCredentials) => {
    setLoading(true);
    setError(null)
    
    try {
      const response = await authApi.login(data);
      localStorage.setItem('authToken', response.jwt);
      navigate(pathAfterLogin());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage>
      <h1>Log in</h1>
      {searchParams.has('expired') && <p>Please log in again</p>}
      {inviteCode.get() && <p>Log in or register to join the household</p>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <label className="input-name" htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          placeholder="email@example.com"
          {...register('email', { 
          required: 'Email is required'
          })} />
        {errors.email && <span className="error">{errors.email.message}</span>}

        <label className="input-name" htmlFor="password">Password:</label>
        <input
          id="password"
          type="password"
          {...register('password', {
            required: 'Password is required'
          })} />
        {errors.password && <span className="error">{errors.password.message}</span>}

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Logging in' : 'Log in'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
      <p>No account yet? <Link to="/register">Register</Link></p>
    </AuthPage>
  )
}