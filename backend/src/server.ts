import { env } from './config/env.js';
import express from 'express';
import type { Request, Response } from "express"
import userRouter from './routes/user.routes.js';
import { errorHandler } from './middlewares/error-handler.js';
import authRouter from './routes/auth.routes.js';
import { categoryRoutes } from './routes/category.routes.js';
import { transactionRoutes } from './routes/transaction.routes.js';
import { summaryRoutes } from './routes/summary.routes.js';

const app = express();
const port = env.PORT

app.use(express.json());


// ROTAS:
app.use("/users", userRouter)
app.use("/auth", authRouter)
app.use("/categories", categoryRoutes)
app.use("/transactions", transactionRoutes)
app.use("/summary", summaryRoutes)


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