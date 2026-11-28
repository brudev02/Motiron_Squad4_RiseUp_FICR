import { SignJWT, jwtVerify } from "jose";

export const COOKIE_SESSAO = "sessao";

const DURACAO_LEMBRAR_SEGUNDOS = 60 * 60 * 24 * 7; // 7 dias
const SEGREDO_DE_EXEMPLO = "troque-por-uma-string-longa-e-aleatoria";

export class ErroConfiguracao extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroConfiguracao";
  }
}

/**
 * Lê o segredo do JWT. Nunca usa um valor padrão: sem JWT_SECRET (ou com um
 * segredo fraco em produção) a autenticação simplesmente não funciona.
 */
function obterSegredo(): Uint8Array {
  const segredo = process.env.JWT_SECRET?.trim();

  if (!segredo) {
    throw new ErroConfiguracao(
      "JWT_SECRET não está definida. Crie o arquivo .env a partir de .env.example."
    );
  }

  if (
    process.env.NODE_ENV === "production" &&
    (segredo.length < 32 || segredo === SEGREDO_DE_EXEMPLO)
  ) {
    throw new ErroConfiguracao(
      "JWT_SECRET insegura para produção: use uma string aleatória com no mínimo 32 caracteres."
    );
  }

  return new TextEncoder().encode(segredo);
}

/** Gera o token de sessão. "Lembrar de mim" = 7 dias; senão, 12 horas. */
export async function criarToken(
  usuarioId: string,
  lembrar: boolean
): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuarioId)
    .setIssuedAt()
    .setExpirationTime(lembrar ? "7d" : "12h")
    .sign(obterSegredo());
}

/**
 * Opções do cookie de sessão. Sem "lembrar" o cookie não tem maxAge e some
 * quando o navegador é fechado.
 */
export function opcoesCookieSessao(lembrar: boolean) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    ...(lembrar ? { maxAge: DURACAO_LEMBRAR_SEGUNDOS } : {}),
  };
}

/** Verifica assinatura e validade do token. Devolve o id do usuário ou null. */
export async function verificarToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, obterSegredo(), {
      algorithms: ["HS256"],
    });

    return typeof payload.sub === "string" ? payload.sub : null;
  } catch (erro) {
    // Falha fechada: configuração ausente ou token inválido = sem sessão.
    if (erro instanceof ErroConfiguracao) {
      console.error(`[sessao] ${erro.message}`);
    }
    return null;
  }
}
