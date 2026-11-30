export type GameStatus =
  | "pending"
  | "playing"
  | "completed"
  | "abandoned";

export type CoopType = "local" | "online" | "both";

export interface Game {
  id: number;
  title: string;
  platform: string;
  coopType: CoopType;
  players: number;
  status: GameStatus;
  description: string | null;
  imageUrl: string | null;
  userId: number;
  user?: {
    id: number;
    name: string | null;
  };
}

export const statusLabels: Record<GameStatus, string> = {
  pending: "Pretendo jogar",
  playing: "Jogando",
  completed: "Finalizado",
  abandoned: "Abandonado",
};

export const coopLabels: Record<CoopType, string> = {
  local: "Local",
  online: "Online",
  both: "Local e online",
};

