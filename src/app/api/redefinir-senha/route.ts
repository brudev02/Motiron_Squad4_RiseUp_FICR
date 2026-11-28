import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { exigirUsuarioApi, lerEValidar, responderErro, ErroApi } from "@/lib/api";
import { alterarSenhaSchema } from "@/lib/validacao/auth";

export async function POST(req: Request) {
  try {
    // A conta alvo é sempre a da sessão, nunca um e-mail fornecido pelo cliente.
    const usuario = await exigirUsuarioApi();
    const dados = await lerEValidar(req, alterarSenhaSchema);
    const conta = await prisma.usuario.findUnique({ where: { id: usuario.id }, select: { senhaHash: true } });
    if (!conta || !(await bcrypt.compare(dados.senhaAtual, conta.senhaHash))) {
      throw new ErroApi(403, { senhaAtual: ["Senha atual incorreta."] });
    }
    const senhaHash = await bcrypt.hash(dados.novaSenha, 12);
    // Não sobrescreve uma alteração concorrente da mesma conta.
    const alteracao = await prisma.usuario.updateMany({ where: { id: usuario.id, senhaHash: conta.senhaHash }, data: { senhaHash } });
    if (alteracao.count !== 1) throw new ErroApi(409, { geral: ["A senha foi alterada. Entre novamente e tente outra vez."] });
    return NextResponse.json({ ok: true });
  } catch (erro) {
    return responderErro(erro);
  }
}
