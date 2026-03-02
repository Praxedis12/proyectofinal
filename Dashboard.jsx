import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div>
      <h2>Dashboard protegido</h2>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}

export default Dashboard;