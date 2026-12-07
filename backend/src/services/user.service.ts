
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import { EmailAlreadyInUseError } from "../errors/EmailAlreadyInUseError.js";
import type { CreateUserInput } from "../schemas/user.schema.js";
import { UnauthorizedError } from "../errors/UnauthorizedError.js";



export async function createUser({ name, email, password } : CreateUserInput) {
    // cria o hash da senha usando o bcryptjs com salt de 10 rounds
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash: passwordHash
            },
            omit: { // omite o campo passwordHash do obejeto retornado
                passwordHash: true
            }
        })

        return user

    } catch (error) {
        // verifica se o erro é do tipo PrismaClientKnownRequestError, que indica um erro conhecido do cliente Prisma
        if(error instanceof Prisma.PrismaClientKnownRequestError) {
            if(error.code === "P2002") {
                throw new EmailAlreadyInUseError()
            }
        }

        throw error
    }

}

export const getUserById = async (id: string) => {


    const getUser = await prisma.user.findUnique({
        where: { id },
        omit: {
            passwordHash: true
        }
    })


    if(!getUser) {
        throw new UnauthorizedError()
    }

    return getUser

}