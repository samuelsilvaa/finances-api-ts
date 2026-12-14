import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import {
    createTransactionController,
    deleteTransactionController,
    getTransactionByIdController,
    listTransactionsController,
    updateTransactionController
} from "../controllers/transaction.controller.js";


const transactionRouter = Router()

// Protege todas as rotas, por isso vem antes delas
transactionRouter.use(authMiddleware)

// todas as rotas
transactionRouter.post("/", createTransactionController);
transactionRouter.get("/", listTransactionsController);
transactionRouter.get("/:id", getTransactionByIdController);
transactionRouter.patch("/:id", updateTransactionController);
transactionRouter.delete("/:id", deleteTransactionController);


export { transactionRouter };