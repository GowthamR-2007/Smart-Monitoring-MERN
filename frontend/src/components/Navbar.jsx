
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h2>SmartMonitor</h2>
      </div>

      <div className="navbar-links">
        <Link to="/">Dashboard</Link>
        <Link to="/machines">Machines</Link>
        <Link to="/sensors">Sensors</Link>
        <Link to="/alerts">Alerts</Link>
        <Link to="/inspections">Inspections</Link>
      </div>

      <div className="navbar-actions">
        <div className="navbar-user">
          <span>{user?.role || "User"}</span>
        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
