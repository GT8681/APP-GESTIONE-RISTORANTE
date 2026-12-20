import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import API from '../services/api';

const Login = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'waiter'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isRegistering) {
        await API.post('/auth/register', formData);
        setSuccess('Registrazione avvenuta con successo! Ora puoi accedere.');
        setIsRegistering(false);
      } else {
        const { data } = await API.post('/auth/login', {
          username: formData.username,
          password: formData.password
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate(data.user.role === 'kitchen' ? '/kitchen' : '/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante l\'operazione. Riprova.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError('');
      const { data } = await API.post('/auth/google', {
        token: credentialResponse.credential
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate(data.user.role === 'kitchen' ? '/kitchen' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Errore durante l\'autenticazione con Google.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.6), rgba(15, 23, 42, 0.6)), url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1920&auto=format&fit=crop')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem'
    }}>
      <div className="card shadow-lg border-0 rounded-4 p-4 p-md-5 bg-white" style={{
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
      }}>

        {/* ICONA CENTRALE CON CERCHIO SFUMATO */}
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
            width: '70px',
            height: '70px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.2))',
            color: '#6366f1'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" className="bi bi-lock" viewBox="0 0 16 16">
              <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM5 8h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
            </svg>
          </div>
          <h3 className="fw-bold text-dark mb-1" style={{ fontSize: '1.5rem', letterSpacing: '-0.5px' }}>
            {isRegistering ? 'Crea Account' : 'Welcome Back'}
          </h3>
          <p className="text-muted small m-0">
            {isRegistering ? 'Registrati per iniziare a usare il gestionale' : 'Sign in to your account to continue'}
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small mb-3 rounded-3">{error}</div>}
        {success && <div className="alert alert-success py-2 small mb-3 rounded-3">{success}</div>}

        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <div className="mb-3">
              <label className="form-label text-dark fw-semibold small">Ruolo</label>
              <select
                name="role"
                className="form-select bg-light border-0 py-2.5 fs-6 rounded-3"
                value={formData.role}
                onChange={handleChange}
                style={{ boxShadow: 'none' }}
              >
                <option value="waiter">Cameriere (Waiter)</option>
                <option value="kitchen">Cucina (Kitchen)</option>
                <option value="admin">Amministratore (Admin)</option>
              </select>
            </div>
          )}

          <div className="mb-3">
            <div className="input-group">
              <span className="input-group-text bg-light border-0 text-secondary ps-3 rounded-start-3">
                👤
              </span>
              <input
                type="text"
                name="username"
                className="form-control bg-light border-0 py-2.5 fs-6 rounded-end-3"
                placeholder="Email or Username"
                value={formData.username}
                onChange={handleChange}
                required
                style={{ boxShadow: 'none' }}
              />

            </div>
          </div>

          <div className="mb-3">
            <div className="input-group">
              <span className="input-group-text bg-light border-0 text-secondary ps-3 rounded-start-3">
                🔒
              </span>
              <input
                type="password"
                name="password"
                className="form-control bg-light border-0 py-2.5 fs-6 rounded-end-3"
                placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{ boxShadow: 'none' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn w-100 py-2.5 fw-semibold shadow-sm rounded-pill mt-3 text-white"
            style={{
              backgroundColor: '#7c3aed',
              border: 'none',
              transition: 'background-color 0.2s'
            }}
            disabled={loading}
          >
            {loading ? 'Attendere...' : (isRegistering ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        {/* LINK CAMBIO MODALITÀ LOGIN / REGISTRAZIONE */}
        <div className="text-center mt-4">
          <p className="text-muted small m-0">
            {isRegistering ? (
              <>Hai già un account? <a href="#!" onClick={(e) => { e.preventDefault(); setIsRegistering(false); setError(''); }} className="text-decoration-none fw-bold" style={{ color: '#7c3aed' }}>Log In</a></>
            ) : (
              <>Don't have an account? <a href="#!" onClick={(e) => { e.preventDefault(); setIsRegistering(true); setError(''); }} className="text-decoration-none fw-bold" style={{ color: '#7c3aed' }}>Sign Up</a></>
            )}
          </p>
        </div>

        {/* --- GOOGLE LOGIN (Solo nel Login) --- */}
        {!isRegistering && (
          <>
            <div className="d-flex align-items-center my-3">
              <hr className="flex-grow-1 text-muted m-0" />
              <span className="px-3 text-muted small" style={{ fontSize: '0.8rem' }}>oppure</span>
              <hr className="flex-grow-1 text-muted m-0" />
            </div>

            <div className="d-flex justify-content-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Accesso con Google fallito.')}
                theme="outline"
                size="large"
                width="100%"
              />
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default Login;
