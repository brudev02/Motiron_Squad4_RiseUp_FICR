import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Perfil, UsuarioSessao } from "@/lib/dashboard/tipos";
import { COOKIE_SESSAO, verificarToken } from "./token-sessao";

// Sessão da Adgestion: um JWT (HS256) assinado com JWT_SECRET, guardado no
// cookie httpOnly "sessao". A validação acontece SEMPRE no servidor:
// layouts/páginas do dashboard e todas as APIs chamam obterUsuarioAtual().

export { COOKIE_SESSAO, ErroConfiguracao, criarToken, opcoesCookieSessao, verificarToken } from "./token-sessao";

/**
 * Usuário da sessão atual (ou null). Confere o token no servidor e também
 * se a conta ainda existe no banco. `cache` evita repetir a consulta na
 * mesma requisição (layout + página).
 */
export const obterUsuarioAtual = cache(
  async (): Promise<UsuarioSessao | null> => {
    const token = (await cookies()).get(COOKIE_SESSAO)?.value;
    if (!token) return null;

    const usuarioId = await verificarToken(token);
    if (!usuarioId) return null;

    const usuario = await prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: { id: true, nome: true, email: true, perfil: true, criadoEm: true },
    });

    if (!usuario) return null;

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil === "funcionario" ? ("funcionario" as Perfil) : "empresa",
      criadoEm: usuario.criadoEm.toISOString(),
    };
  }
);

/** Para layouts e páginas protegidos: sem sessão válida, vai para /login. */
export async function exigirUsuario(): Promise<UsuarioSessao> {
  const usuario = await obterUsuarioAtual();
  if (!usuario) redirect("/login");
  return usuario;
}
