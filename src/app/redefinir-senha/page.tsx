import Link from "next/link";
import { obterUsuarioAtual } from "@/lib/sessao";
import { FormRedefinirSenha } from "@/components/auth/FormRedefinirSenha";
import { PainelIlustracao } from "@/components/auth/PainelIlustracao";

export const metadata = { title: "Redefinir senha | Adgestion" };

export default async function RedefinirSenhaPage() {
  const usuario = await obterUsuarioAtual();
  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <section className="flex flex-1 items-center justify-center bg-painel px-6 py-10">
        <div className="flex w-full max-w-md flex-col items-center gap-3">
          <h1 className="text-center text-3xl font-bold">
            {usuario ? "Alterar senha" : "Recuperação de senha"}
          </h1>

          <p className="mb-3 text-center text-[11px]">
            {usuario ? "Confirme a senha atual para criar uma nova senha." : "A recuperação por e-mail ainda não está disponível. Não é possível redefinir a senha sem comprovar que a conta é sua."}
          </p>

          {usuario && <FormRedefinirSenha />}

          <div className="mt-3 text-center">
            <Link
              href={usuario ? "/dashboard/configuracoes" : "/login"}
              className="text-xs text-white/85 hover:text-white"
            >
              {usuario ? "Voltar às configurações" : "Voltar para o login"}
            </Link>
          </div>
        </div>
      </section>

      <PainelIlustracao
        imagem="/ilustracoes/RecuperacaoSenha.svg"
        alt="Ilustração de recuperação de senha"
        className="md:w-[45%]"
      />
    </main>
  );
}