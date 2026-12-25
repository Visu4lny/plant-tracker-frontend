import { useState } from "react";
import type { RegisterCredentials } from "../types";
import { useForm } from "react-hook-form";
import { AuthPage } from "../components/AuthPage";
import { authApi } from "../api";
import { inviteCode, pathAfterLogin } from "../inviteCode";
import { Link, useNavigate } from "react-router-dom";

export const RegisterPage = () => {

  const {
      register,
      handleSubmit,
      watch,
      formState: { errors }
    } = useForm({
      mode: 'onBlur',
      defaultValues: {
        email: '',
        username: '',
        password: '',
        confirmedPassword: ''
      }
    });

  const password = watch('password');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const onSubmit = async (data: RegisterCredentials) => {
    setLoading(true);
    setError(null)
    try {
      const response = await authApi.register(data);
      localStorage.setItem('authToken', response.jwt);
      navigate(pathAfterLogin())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
  }
  };
  
  return (
    <AuthPage>
      <h1>Create an account</h1>
      {inviteCode.get() && <p>Register to join the household</p>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <label className="input-name" htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          placeholder="email@example.com"
          {...register('email', { 
          required: 'Email is required',
          pattern: {value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid format'}
          })} />
        {errors.email && <span className="error">{errors.email.message}</span>}

        <label className="input-name" htmlFor="username">Username:</label>
        <input
          id="username"
          {...register('username', {
            validate: (value) => {
              const { length } = value.trim();
              return (length >= 3 && length <= 20) || 'Username must be between 3 and 20 characters';
            }
          })} />
        {errors.username && <span className="error">{errors.username.message}</span>}

        <label className="input-name" htmlFor="password">Password:</label>
        <input
          id="password"
          type="password"
          {...register('password', { 
          required: 'Password is required',
          minLength: { value: 8, message: 'Password needs to be at least 8 characters long'},
          validate: {
            hasDigit: (value) => /\d/.test(value) || 'Needs a digit',
            hasUpperCase: (value) => /[A-Z]/.test(value) || 'Needs uppercase letter',
            hasSpecial: (value) => /[!@#$%^&*()\-_=+]/.test(value) || 'Needs special character'
          }
          })} />
        {errors.password && <span className="error">{errors.password.message}</span>}

        <label className="input-name" htmlFor="confirmedPassword">Confirm password:</label>
        <input
          id="confirmedPassword"
          type="password"
          {...register('confirmedPassword', { 
            required: 'Confirmation password is required',
            validate: (value) => value === password || 'Passwords must be the same'
          })} />
        {errors.confirmedPassword && <span className="error">{errors.confirmedPassword.message}</span>}

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </AuthPage>
  )
}