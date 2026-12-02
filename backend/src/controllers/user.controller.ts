import type { Request, Response } from "express";
import { createUser } from "../services/user.service.js";
import { EmailAlreadyInUseError } from "../errors/EmailAlreadyInUseError.js";

// Cria um controller para criar um usuário
export const createUserController = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        // Chama a função createUser do serviço user.service.ts para criar o usuário no banco de dados
        const usuario = await createUser({ name, email, password });

        res.status(201).json(usuario) // Retorna o usuário criado com 201 Created

    } catch (error) { // captura o erro lançado pela função createUser e verifica se é do tipo EmailAlreadyInUseError
        if (error instanceof EmailAlreadyInUseError) {
            return res.status(409).json({ message: error.message })
        }

        throw error // Lança qualquer outro erro que não seja do tipo EmailAlreadyInUseError
    }

}