"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Campo } from "@/components/ui/Campo";
import { BotaoPrincipal } from "@/components/ui/BotaoPrincipal";
import { cadastroSchema } from "@/lib/validacao/auth";
import { errosPorCampo } from "@/lib/validacao/dashboard";
import { enviarJson, primeiraMensagem, errosDeCampo } from "@/lib/http";
import type { Perfil } from "@/lib/dashboard/tipos";

type Props = {
  perfil?: Perfil;
};

// Cadastro de uma nova conta. É independente do login: ao terminar, leva a
// pessoa para /login (etapa 3), onde ela entra com a conta recém-criada.
export function FormCadastro({ perfil = "empresa" }: Props) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [carregando, setCarregando] = useState(false);

  function limparErroCampo(nome: string) {
    setErros((anteriores) => {
      if (!anteriores[nome]) return anteriores;
      const novos = { ...anteriores };
      delete novos[nome];
      return novos;
    });
    setErro("");
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (carregando) return;

    setErro("");
    setErros({});
    const formulario = evento.currentTarget;
    const dados = Object.fromEntries(new FormData(formulario));
    const validacao = cadastroSchema.safeParse({ ...dados, perfil });
    if (!validacao.success) {
      const campos = errosPorCampo(validacao.error.issues);
      setErros(Object.fromEntries(Object.entries(campos).map(([chave, mensagens]) => [chave, mensagens[0]])));
      const primeiroCampo = Array.from(formulario.elements).find(
        (elemento): elemento is HTMLInputElement => elemento instanceof HTMLInputElement && Boolean(campos[elemento.name])
      );
      primeiroCampo?.focus();
      if (campos.geral) setErro(campos.geral[0] ?? "Confira os dados informados.");
      return;
    }
    setCarregando(true);
    const resposta = await enviarJson("/api/cadastro", "POST", validacao.data);

    if (resposta.ok) {
      router.push("/login?conta=criada");
      return;
    }

    setCarregando(false);
    const campos = errosDeCampo(resposta.json);
    setErros(campos);
    if (!resposta.falhaDeRede && Object.keys(campos).length > 0 && !campos.geral) return;
    setErro(
      resposta.falhaDeRede
        ? "Não foi possível conectar ao servidor. Tente novamente."
        : primeiraMensagem(resposta.json, "Não foi possível criar a conta")
    );
  }

  return (
    <form onSubmit={enviar} onChange={(evento) => {
      if (evento.target instanceof HTMLInputElement) limparErroCampo(evento.target.name);
    }} noValidate className="flex w-full flex-col gap-3">
      <Campo
        rotulo="Nome completo"
        name="nome" erro={erros.nome}
        placeholder="Digite seu nome"
        autoComplete="name"
        required
      />
      {perfil === "funcionario" && (
        <Campo rotulo="CPF" name="cpf" erro={erros.cpf} placeholder="000.000.000-00" inputMode="numeric" autoComplete="off" required />
      )}
      {perfil === "empresa" && (
        <Campo rotulo="CNPJ" name="cnpj" erro={erros.cnpj} placeholder="00.000.000/0000-00" autoCapitalize="characters" autoComplete="off" required />
      )}
      <Campo
        rotulo="E-mail"
        type="email"
        name="email" erro={erros.email}
        placeholder="Digite seu e-mail"
        autoComplete="email"
        required
      />
      <Campo
        rotulo="Senha"
        senha
        name="senha" erro={erros.senha}
        placeholder="Crie uma senha"
        autoComplete="new-password"
        required
      />
      <Campo
        rotulo="Confirmar senha"
        senha
        name="confirmarSenha" erro={erros.confirmarSenha}
        placeholder="Digite a senha novamente"
        autoComplete="new-password"
        required
      />

      {erro && (
        <p role="alert" className="text-sm text-red-300">
          {erro}
        </p>
      )}

      <BotaoPrincipal type="submit" largura="total" carregando={carregando}>
        {carregando ? "Criando..." : "Criar conta"}
      </BotaoPrincipal>
    </form>
  );
}
