import {
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import MyGames from "./pages/MyGames";
import Community from "./pages/Community";

export default function App() {
  const { token, user, logout } = useAuth();

  return (
    <>
      <header className="header">
        <Link to="/" className="logo">
          <img src="/cooplist.svg" alt="Logo" />
          CoOpList
        </Link>

        <nav>
          <Link to="/">Comunidade</Link>

          {token ? (
            <>
              <Link to="/meus-jogos">Meus jogos</Link>

              <div className="user-info">
                <span>{user?.name}</span>
                <small>{user?.email}</small>
              </div>

              <button onClick={logout}>Sair</button>
            </>
          ) : (
            <>
              <Link to="/login">Entrar</Link>
              <Link to="/register">Cadastrar</Link>
            </>
          )}
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Community />} />

          <Route
            path="/login"
            element={
              token ? <Navigate to="/meus-jogos" /> : <Login />
            }
          />

          <Route
            path="/register"
            element={
              token ? <Navigate to="/meus-jogos" /> : <Register />
            }
          />

          <Route
            path="/meus-jogos"
            element={
              token ? <MyGames /> : <Navigate to="/login" />
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}