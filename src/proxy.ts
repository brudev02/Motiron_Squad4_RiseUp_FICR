import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, verificarToken } from "@/lib/token-sessao";

// Filtro antecipado do Next.js 16, inclusive em localhost. Não consulta o banco.
// Layouts, páginas e APIs continuam validando conta, sessão e titularidade.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_SESSAO)?.value;
  if (!token || !(await verificarToken(token))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

// Somente páginas privadas; login, cadastro, arquivos públicos e APIs ficam livres
// do proxy. As APIs mantêm a própria autenticação e respostas JSON/401.
export const config = {
  matcher: ["/dashboard/:path*"],
};
