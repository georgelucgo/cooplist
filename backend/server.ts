import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { prisma } from "./lib/prisma";
import { authMiddleware } from "./middlewares/auth";
import type { AuthRequest } from "./middlewares/auth";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

const validStatuses = [
  "pending",
  "playing",
  "completed",
  "abandoned",
];

const validCoopTypes = [
  "local",
  "online",
  "both",
];


app.get("/", (req, res) => {
  res.json({
    message: "API CoOpList funcionando!"
  });
});

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return res.status(400).json({
      error: "Preencha todos os campos",
    });
  }

  const exist = await prisma.user.findUnique({
    where: { email },
  });

  if (exist) {
    return res.status(400).json({
      error: "Email já cadastrado",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hash,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  res.status(201).json(user);
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return res.status(400).json({
      error: "Informe o email e a senha",
    });
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      error: "Credenciais inválidas",
    });
  }

  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET!,
    { expiresIn: "1h" }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

app.post("/games", authMiddleware, async (req: AuthRequest, res) => {
  const {
    title,
    platform,
    coopType,
    players,
    status = "pending",
    description,
    imageUrl,
  } = req.body ?? {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof platform !== "string" ||
    !platform.trim()
  ) {
    return res.status(400).json({
      error: "Informe o título e a plataforma",
    });
  }

  if (!validCoopTypes.includes(coopType)) {
    return res.status(400).json({
      error: "Tipo de cooperativo inválido",
    });
  }

  if (!Number.isInteger(players) || players < 2) {
    return res.status(400).json({
      error: "Informe pelo menos 2 jogadores",
    });
  }

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      error: "Status inválido",
    });
  }

  if (description != null && typeof description !== "string") {
    return res.status(400).json({
      error: "Descrição inválida",
    });
  }

  if (imageUrl != null && typeof imageUrl !== "string") {
    return res.status(400).json({
      error: "URL da imagem inválida",
    });
  }

  const game = await prisma.game.create({
    data: {
      title,
      platform,
      coopType,
      players,
      status,
      description,
      imageUrl,
      userId: req.userId!,
    },
  });

  res.status(201).json(game);
});


app.get("/games", authMiddleware, async (req: AuthRequest, res) => {
  const games = await prisma.game.findMany({
    where: {
      userId: req.userId,
    },
    orderBy: {
      id: "desc",
    },
  });

  res.json(games);
});

app.patch("/games/:id", authMiddleware, async (req: AuthRequest, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID inválido",
    });
  }

  const game = await prisma.game.findUnique({
    where: { id },
  });

  if (!game) {
    return res.status(404).json({
      error: "Jogo não encontrado",
    });
  }

  if (game.userId !== req.userId) {
    return res.status(403).json({
      error: "Você não pode editar este jogo",
    });
  }

  const {
    title,
    platform,
    coopType,
    players,
    status,
    description,
    imageUrl,
  } = req.body ?? {};

  if (
    title !== undefined &&
    (typeof title !== "string" || !title.trim())
  ) {
    return res.status(400).json({
      error: "Título inválido",
    });
  }

  if (
    platform !== undefined &&
    (typeof platform !== "string" || !platform.trim())
  ) {
    return res.status(400).json({
      error: "Plataforma inválida",
    });
  }

  if (
    coopType !== undefined &&
    !validCoopTypes.includes(coopType)
  ) {
    return res.status(400).json({
      error: "Tipo de cooperativo inválido",
    });
  }

  if (
    players !== undefined &&
    (!Number.isInteger(players) || players < 2)
  ) {
    return res.status(400).json({
      error: "Informe pelo menos 2 jogadores",
    });
  }

  if (
    status !== undefined &&
    !validStatuses.includes(status)
  ) {
    return res.status(400).json({
      error: "Status inválido",
    });
  }

  if (description != null && typeof description !== "string") {
    return res.status(400).json({
      error: "Descrição inválida",
    });
  }

  if (imageUrl != null && typeof imageUrl !== "string") {
    return res.status(400).json({
      error: "URL da imagem inválida",
    });
  }

  const updated = await prisma.game.update({
    where: { id },
    data: {
      title,
      platform,
      coopType,
      players,
      status,
      description,
      imageUrl,
    },
  });

  res.json(updated);
});


app.delete("/games/:id", authMiddleware, async (req: AuthRequest, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID inválido",
    });
  }

  const game = await prisma.game.findUnique({
    where: { id },
  });

  if (!game) {
    return res.status(404).json({
      error: "Jogo não encontrado",
    });
  }

  if (game.userId !== req.userId) {
    return res.status(403).json({
      error: "Você não pode deletar este jogo",
    });
  }

  await prisma.game.delete({
    where: { id },
  });

  res.json({
    message: "Jogo deletado com sucesso",
  });
});

app.get("/games/all", async (_req, res) => {
  const games = await prisma.game.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      id: "desc",
    },
  });

  res.json(games);
});



app.use((_req, res) => {
  res.status(404).json({
    error: "Rota não encontrada",
  });
});


app.use((
  err: Error,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error(err);

  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      error: "JSON inválido",
    });
  }

  res.status(500).json({
    error: "Erro interno do servidor",
  });
});



app.listen(3000, () => {
  console.log("Rodando em http://localhost:3000");
});


