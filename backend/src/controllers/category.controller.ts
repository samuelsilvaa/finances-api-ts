import type { Request, Response } from "express"
import { createCategorySchema, updateCategorySchema } from "../schemas/category.schema.js"
import { createCategory, deleteCategory, getCategoryById, listCategories, updateCategory } from "../services/category.service.js"
import { idParamSchema } from "../schemas/common.schema.js"
import { getAuthenticatedUserId } from "../utils/get-authenticated-user-id.js"


// 1. POST /categories
export const createCategoryController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req)
    const data = createCategorySchema.parse(req.body)

    const category = await createCategory(userId, data)

    return res.status(201).json(category)
}


// 2. GET /categories
export const listCategoriesController = async (req: Request, res: Response) => {

    const userId = getAuthenticatedUserId(req);

    const categories = await listCategories(userId)

    return res.status(200).json(categories)
}


// 3. GET /categories/:id
export const getCategoryByIdController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req)

    const { id } = idParamSchema.parse(req.params)

    const categories = await getCategoryById(userId, id)

    return res.status(200).json(categories)
}


// 4. PATCH /categories/:id
export const updateCategoryController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const { id } = idParamSchema.parse(req.params)
    const data = updateCategorySchema.parse(req.body)

    const category = await updateCategory(userId, id, data)

    return res.status(200).json(category)
}


// 5. DELETE /categories/:id
export const deleteCategoryController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req)

    const { id } = idParamSchema.parse(req.params)

    await deleteCategory(userId, id)

    return res.status(204).send()
}