import { useEffect, useState } from "react";
import { api } from "../services/api";
import GameCard from "../components/GameCard";
import type { Game } from "../types";
import { coopLabels } from "../types";

export default function Community() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [coopFilter, setCoopFilter] = useState("all");

  useEffect(() => {
    api<Game[]>("/games/all")
      .then((data) => {
        setGames(data);
        setSuccess("Jogos carregados com sucesso!");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCoop =
      coopFilter === "all" || game.coopType === coopFilter;

    return matchesSearch && matchesCoop;
  });

  useEffect(() => {
  if (!success) return;

  const timer = setTimeout(() => {
    setSuccess("");
  }, 3000);

  return () => clearTimeout(timer);
}, [success]);

  return (
    <section>
      <h1>Comunidade</h1>

      <p className="info">
        Descubra jogos cooperativos cadastrados por outros jogadores.
      </p>

      <div className="filters">
        <input
          placeholder="Buscar jogos cooperativos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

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

      {loading && <p className="info">Carregando jogos...</p>}

      {error && <p className="error">{error}</p>}

      {success && <p className="success">{success}</p>}

      {!loading && !error && filteredGames.length === 0 && (
        <p className="info">Nenhum jogo encontrado.</p>
      )}

      <div className="game-list">
        {filteredGames.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </section>
  );
}