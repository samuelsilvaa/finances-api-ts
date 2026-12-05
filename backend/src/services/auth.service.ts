import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { InvalidCredentialsError } from '../errors/InvalidCredentialsError.js';
import type { LoginInput } from '../schemas/user.schema.js';

// Roda UMA única vez quando o servidor liga (não a cada requisição de login)
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10)


export async function authUser({ email, password } : LoginInput) {
    const user = await prisma.user.findUnique({ where: { email } });

    const hashToCompare = user ? user.passwordHash : DUMMY_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if(!user || !isPasswordValid) {
        throw new InvalidCredentialsError();
    }


    // Assinar o token com subject, expiresIn e algorithm explícitos
    const token = jwt.sign(
        {},
        env.JWT_SECRET,
        {
            subject: user.id, // Define a claim padrão com o ID do usuário
            expiresIn: '1h', // tempo de expiração
            algorithm: 'HS256'
        }
    );

    //devolve o token
    return { token };
}