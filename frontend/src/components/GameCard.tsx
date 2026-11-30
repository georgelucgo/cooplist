import type { Game } from "../types";
import { statusLabels, coopLabels } from "../types";

interface GameCardProps {
  game: Game;
  onEdit?: (game: Game) => void;
  onDelete?: (id: number) => void;
  disabled?: boolean;
}

export default function GameCard({
  game,
  onEdit,
  onDelete,
  disabled = false,
}: GameCardProps) {
  return (
    <article className="game-card">
      {game.imageUrl ? (
        <img
          className="game-cover"
          src={game.imageUrl}
          alt={game.title}
        />
      ) : (
        <div className="game-placeholder">
          <img src="/cooplist.svg" alt="Jogo sem capa" />
        </div>
      )}

      <div className="game-content">
        <h2>{game.title}</h2>

        <p>Plataforma: {game.platform}</p>

        <p>Jogadores: {game.players}</p>

        <p>Cooperativo: {coopLabels[game.coopType]}</p>

        <span className={`badge ${game.status}`}>
          {statusLabels[game.status]}
        </span>

        {game.description && (
          <p className="description">{game.description}</p>
        )}

        {game.user && (
          <p className="game-author">
            Cadastrado por {game.user.name ?? "Anônimo"}
          </p>
        )}

        {(onEdit || onDelete) && (
          <div className="actions">
            {onEdit && (
              <button
                onClick={() => onEdit(game)}
                disabled={disabled}
              >
                Editar
              </button>
            )}

            {onDelete && (
              <button
                className="danger"
                onClick={() => onDelete(game.id)}
                disabled={disabled}
              >
                Deletar
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}