import { ConflictError } from "../errors/ConflictError.js";
import { NotFoundError } from "../errors/NotFoundError.js";
import { UnauthorizedError } from "../errors/UnauthorizedError.js";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "../schemas/category.schema.js";



// função auxiliar para traduzir erros conhecidos do Prisma
const handlePrismaCategoryError = (error: unknown, foreignKeyError?: Error): never => {
    if(error instanceof Prisma.PrismaClientKnownRequestError) {
        if(error.code === 'P2002') {
            throw new ConflictError("Já existe uma categoria com este nome")
        }

        if(error.code === 'P2025') {
            throw new NotFoundError("Categoria não encontrada")
        }

        if(error.code === 'P2003') {
            throw foreignKeyError;
        }
    }

    throw error
}

// Criar categoria
export const createCategory = async (userId: string, data: CreateCategoryInput) => {

    try {

        return await prisma.category.create({
            data: {
                name: data.name,
                userId
            }
        });

    } catch(error) {
        handlePrismaCategoryError(error, new UnauthorizedError())
    }
    
}

// Listar categorias do usuario ordenadas por nome
export const listCategories = async (userId: string) => {
    return prisma.category.findMany({
        where: { userId },
        orderBy: { name: 'asc' }
    })
}


// Buscar categoria especifica do usuario
export const getCategoryById = async (userId: string, id: string) => {
    const category = await prisma.category.findUnique({
        where: { id, userId }
    })

    if(!category) {
        throw new NotFoundError("Categoria não encontrada")
    }

    return category
}


//Atualizar categoria 
export const updateCategory = async (userId: string, id: string, data: UpdateCategoryInput) => {
    try {
        return await prisma.category.update({
            where: { id, userId },
            data: {
                name: data.name
            }
        })
    } catch (error) {
        handlePrismaCategoryError(error)
    }
}


// Excluir categoria

export const deleteCategory = async (userId: string, id: string) => {
    try {

        return await prisma.category.delete({
            where: { id, userId }
        }) 

    } catch(error) {
        handlePrismaCategoryError(error, new ConflictError('Categoria em uso'))
    }
}