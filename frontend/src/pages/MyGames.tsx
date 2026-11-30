import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../services/api";
import GameCard from "../components/GameCard";

import type { Game, GameStatus, CoopType } from "../types";
import { statusLabels, coopLabels } from "../types";

const initialForm = {
  title: "",
  platform: "",
  coopType: "local" as CoopType,
  players: 2,
  status: "pending" as GameStatus,
  description: "",
  imageUrl: "",
};

export default function MyGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();

  const [success, setSuccess] = useState<string>(
    location.state?.message || ""
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [coopFilter, setCoopFilter] = useState("all");

  useEffect(() => {
    api<Game[]>("/games")
      .then((data) => {
        setGames(data);

        setSuccess((current) =>
          current || "Jogos carregados com sucesso!"
        );
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
  if (!success) return;

  const timer = setTimeout(() => {
    setSuccess("");
  }, 3000);

  return () => clearTimeout(timer);
}, [success]);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      if (editingId === null) {
        const newGame = await api<Game>("/games", {
          method: "POST",
          body: JSON.stringify(form),
        });

        setGames((current) => [newGame, ...current]);

        setSuccess("Jogo cadastrado com sucesso!");
      } else {
        const updatedGame = await api<Game>(
          `/games/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify(form),
          }
        );

        setGames((current) =>
          current.map((game) =>
            game.id === editingId ? updatedGame : game
          )
        );

        setSuccess("Jogo atualizado com sucesso!");
      }

      resetForm();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(game: Game) {
    setEditingId(game.id);

    setForm({
      title: game.title,
      platform: game.platform,
      coopType: game.coopType,
      players: game.players,
      status: game.status,
      description: game.description ?? "",
      imageUrl: game.imageUrl ?? "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    if (!confirm("Deseja realmente deletar este jogo?")) {
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await api(`/games/${id}`, {
        method: "DELETE",
      });

      setGames((current) =>
        current.filter((game) => game.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      setSuccess("Jogo deletado com sucesso!");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || game.status === statusFilter;

    const matchesCoop =
      coopFilter === "all" || game.coopType === coopFilter;

    return matchesSearch && matchesStatus && matchesCoop;
  });

  return (
    <section>
      <h1>Meus jogos cooperativos</h1>

      <p className="info">
        Organize suas próximas aventuras com os amigos.
      </p>


      <div className="stats">
        <div className="stat">
          <span>Total de jogos</span>
          <strong>{games.length}</strong>
        </div>

        <div className="stat">
          <span>Jogando</span>
          <strong>
            {games.filter((game) => game.status === "playing").length}
          </strong>
        </div>

        <div className="stat">
          <span>Finalizados</span>
          <strong>
            {games.filter((game) => game.status === "completed").length}
          </strong>
        </div>
      </div>


      <form onSubmit={handleSubmit} className="form game-form">
        <h2>
          {editingId === null ? "Adicionar jogo" : "Editar jogo"}
        </h2>

        <label>Nome do jogo</label>

        <input
          placeholder="Ex: It Takes Two"
          value={form.title}
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
          required
        />

        <label>Plataforma</label>

        <input
          placeholder="Ex: PC, PS5, Xbox"
          value={form.platform}
          onChange={(e) =>
            setForm({ ...form, platform: e.target.value })
          }
          required
        />

        <label>Tipo de cooperativo</label>

        <select
          value={form.coopType}
          onChange={(e) =>
            setForm({
              ...form,
              coopType: e.target.value as CoopType,
            })
          }
        >
          <option value="local">Local</option>
          <option value="online">Online</option>
          <option value="both">Local e online</option>
        </select>

        <label>Quantidade de jogadores</label>

        <input
          type="number"
          min={2}
          value={form.players}
          onChange={(e) =>
            setForm({
              ...form,
              players: Number(e.target.value),
            })
          }
          required
        />

        <label>Status</label>

        <select
          value={form.status}
          onChange={(e) =>
            setForm({
              ...form,
              status: e.target.value as GameStatus,
            })
          }
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <label>Descrição (opcional)</label>

        <textarea
          placeholder="Observações sobre o jogo..."
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          rows={3}
        />

        <label>URL da capa (opcional)</label>

        <input
          type="url"
          placeholder="https://..."
          value={form.imageUrl}
          onChange={(e) =>
            setForm({ ...form, imageUrl: e.target.value })
          }
        />

        <button type="submit" disabled={saving || loading}>
          {saving
            ? "Processando..."
            : editingId === null
              ? "Adicionar jogo"
              : "Salvar alterações"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            className="secondary"
            onClick={resetForm}
            disabled={saving}
          >
            Cancelar edição
          </button>
        )}
      </form>


      {error && <p className="error">{error}</p>}

      {success && <p className="success">{success}</p>}

      {loading && <p className="info">Carregando jogos...</p>}

      {saving && <p className="info">Processando requisição...</p>}


      <div className="filters">
        <input
          placeholder="Buscar jogo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Todos os status</option>

          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={coopFilter}
          onChange={(e) => setCoopFilter(e.target.value)}
        >
          <option value="all">Todos os tipos</option>

          {Object.entries(coopLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>


      {!loading && filteredGames.length === 0 && !error && (
        <p className="info">Nenhum jogo encontrado.</p>
      )}

      <div className="game-list">
        {filteredGames.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            onEdit={startEdit}
            onDelete={handleDelete}
            disabled={saving}
          />
        ))}
      </div>
    </section>
  );
}