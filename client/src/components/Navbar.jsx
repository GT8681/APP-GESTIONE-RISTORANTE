import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 shadow-sm">
      <span className="navbar-brand fw-bold">Waiter Companion</span>
      <div className="ms-auto d-flex align-items-center">
        <span className="text-light me-3">
          Benvenuto, <strong>{user.username}</strong> ({user.role})
        </span>
        <button onClick={handleLogout} className="btn btn-outline-light btn-sm">
          Esci
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
