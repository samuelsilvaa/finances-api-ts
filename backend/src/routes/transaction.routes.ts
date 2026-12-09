import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import {
    createTransactionController,
    deleteTransactionController,
    getTransactionByIdController,
    listTransactionsController,
    updateTransactionController
} from "../controllers/transaction.controller.js";


const transactionRoutes = Router()

// Protege todas as rotas, por isso vem antes delas
transactionRoutes.use(authMiddleware)

// todas as rotas
transactionRoutes.post("/", createTransactionController);
transactionRoutes.get("/", listTransactionsController);
transactionRoutes.get("/:id", getTransactionByIdController);
transactionRoutes.patch("/:id", updateTransactionController);
transactionRoutes.delete("/:id", deleteTransactionController);


export { transactionRoutes };