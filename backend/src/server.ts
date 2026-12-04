import express from 'express';
import type { Request, Response } from "express"
import router from './routes/user.routes.js';
import { errorHandler } from './middlewares/error-handler.js';

const app = express();
const port = 3000;

app.use(express.json());


app.use("/users", router)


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