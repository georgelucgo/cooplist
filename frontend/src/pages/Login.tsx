import { useState, type FormEvent } from "react";
import {
  useNavigate,
  useLocation,
  useSearchParams,
  Link,
} from "react-router-dom";

import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string | null;
    email: string;
  };
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { token, user } = await api<LoginResponse>("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      login(token, user);

      navigate("/meus-jogos", {
        replace: true,
        state: { message: "Login realizado com sucesso!" },
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <h1>Entrar no CoOpList</h1>

      <p className="info">
        Organize suas próximas aventuras cooperativas.
      </p>

      {location.state?.message && (
        <p className="success">{location.state.message}</p>
      )}

      {searchParams.get("expired") === "1" && (
        <p className="error">
          Sessão expirada. Entre novamente.
        </p>
      )}

      <form onSubmit={handleSubmit} className="form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p>
        Não tem conta? <Link to="/register">Cadastrar</Link>
      </p>
    </section>
  );
}