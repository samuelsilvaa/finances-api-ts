import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import { 
    createCategoryController,
     deleteCategoryController,
      getCategoryByIdController,
       listCategoriesController,
        updateCategoryController 
        } from "../controllers/category.controller.js";





const categoryRoutes = Router()


// Protege todas as rotas de categorias com autenticação JWT
categoryRoutes.use(authMiddleware);

categoryRoutes.post("/", createCategoryController);
categoryRoutes.get("/", listCategoriesController);
categoryRoutes.get("/:id", getCategoryByIdController);
categoryRoutes.patch("/:id", updateCategoryController);
categoryRoutes.delete("/:id", deleteCategoryController);


export { categoryRoutes };