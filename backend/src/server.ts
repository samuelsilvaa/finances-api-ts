import { env } from './config/env.js';
import express from 'express';
import type { Request, Response } from "express"
import userRouter from './routes/user.routes.js';
import { errorHandler } from './middlewares/error-handler.js';
import authRouter from './routes/auth.routes.js';
import { categoryRouter } from './routes/category.routes.js';
import { transactionRouter } from './routes/transaction.routes.js';
import { summaryRouter } from './routes/summary.routes.js';
import { aiRouter } from './routes/ai.routes.js';

const app = express();
const port = env.PORT

app.use(express.json());


// ROTAS:
app.use("/users", userRouter)
app.use("/auth", authRouter)
app.use("/categories", categoryRouter)
app.use("/transactions", transactionRouter)
app.use("/summary", summaryRouter)
app.use("/ai", aiRouter)


// Verifica se a aplicação está funcionando corretamente e pronta para receber tráfego
app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({status: "ok"})
})

app.use((_req: Request, res: Response) => {
    res.status(404).json({ message: "Rota não encontrada." })
})

app.use(errorHandler)

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}/health`)
})