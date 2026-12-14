import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import { 
    createCategoryController,
     deleteCategoryController,
      getCategoryByIdController,
       listCategoriesController,
        updateCategoryController 
        } from "../controllers/category.controller.js";





const categoryRouter = Router()


// Protege todas as rotas de categorias com autenticação JWT
categoryRouter.use(authMiddleware);

categoryRouter.post("/", createCategoryController);
categoryRouter.get("/", listCategoriesController);
categoryRouter.get("/:id", getCategoryByIdController);
categoryRouter.patch("/:id", updateCategoryController);
categoryRouter.delete("/:id", deleteCategoryController);


export { categoryRouter };