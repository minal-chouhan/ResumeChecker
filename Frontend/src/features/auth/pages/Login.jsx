import React, { useState } from 'react'
import { Link, useNavigate } from "react-router-dom"
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Login = () => {
  const { loading, error, handleLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    try {
      await handleLogin({ email, password });
      navigate("/");
    } catch (err) {
      setLocalError(err.response?.data?.message || err.message || "Login failed");
      console.error(err);
    }
  };

  if (loading) {
    return (<main><h1>Loading.......</h1></main>);
  }

  return (
    <main>
      <div className="form-container">
        <h1>Login</h1>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              id="email"
              name="email"
              placeholder='enter email address'
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              id="password"
              name="password"
              placeholder='enter password'
            />
          </div>

          <button className='button primary-button'>Login</button>
        </form>

        {(localError || error) && (
          <p className="error-message">{localError || error}</p>
        )}

        <p>Don't already have an account? <Link to="/register">Register</Link></p>
      </div>
    </main>
  );
}

export default Login
