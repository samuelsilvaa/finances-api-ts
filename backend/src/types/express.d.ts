import 'express';

/**
 * Estende a tipagem global da interface `Request` do Express (Declaration Merging).
 * Permite anexar dados do usuário autenticado (como `req.userId`) nos middlewares
 * sem erros de compilação no TypeScript.
 * 
*/

declare global {
    namespace Express {
        interface Request {
            userId?: string | undefined //userId precisa ser opcional porque uma requisição comum que entra no servidor ainda não tem esse dado 
        }
    }
}