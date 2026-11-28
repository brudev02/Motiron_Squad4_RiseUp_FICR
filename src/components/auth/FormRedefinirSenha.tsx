"use client";

import { useState, type FormEvent } from "react";
import { Campo } from "@/components/ui/Campo";
import { BotaoPrincipal } from "@/components/ui/BotaoPrincipal";
import { alterarSenhaSchema } from "@/lib/validacao/auth";
import { errosPorCampo } from "@/lib/validacao/dashboard";
import { enviarJson, primeiraMensagem, errosDeCampo } from "@/lib/http";

export function FormRedefinirSenha() {
  const [erro, setErro] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [sucesso, setSucesso] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (carregando) return;

    setErro("");
    setSucesso(false);
    setErros({});

    const formulario = evento.currentTarget;
    const dados = Object.fromEntries(new FormData(formulario));
    const validacao = alterarSenhaSchema.safeParse(dados);
    if (!validacao.success) {
      const campos = errosPorCampo(validacao.error.issues);
      setErros(Object.fromEntries(Object.entries(campos).map(([chave, mensagens]) => [chave, mensagens[0]])));
      if (campos.geral) setErro(campos.geral[0] ?? "Confira os dados informados.");
      return;
    }
    setCarregando(true);
    const resposta = await enviarJson("/api/redefinir-senha", "POST", validacao.data);

    setCarregando(false);

    if (resposta.ok) {
      formulario.reset();
      setSucesso(true);
      return;
    }

    const campos = errosDeCampo(resposta.json);
    setErros(campos);
    if (!resposta.falhaDeRede && Object.keys(campos).length > 0 && !campos.geral) return;
    setErro(
      resposta.falhaDeRede
        ? "Não foi possível conectar ao servidor. Tente novamente."
        : primeiraMensagem(resposta.json, "Não foi possível redefinir a senha.")
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex w-full flex-col gap-3">
      <Campo
        rotulo="Senha atual"
        senha
        name="senhaAtual" erro={erros.senhaAtual}
        placeholder="Digite sua senha atual"
        autoComplete="current-password"
        required
      />
      <Campo
        rotulo="Nova senha"
        senha
        name="novaSenha" erro={erros.novaSenha}
        placeholder="Digite a nova senha"
        autoComplete="new-password"
        required
      />
      <Campo
        rotulo="Confirmar nova senha"
        senha
        name="confirmarNovaSenha" erro={erros.confirmarNovaSenha}
        placeholder="Repita a nova senha"
        autoComplete="new-password"
        required
      />

      {erro && (
        <p role="alert" className="text-sm text-red-300">
          {erro}
        </p>
      )}

      {sucesso && (
        <p role="status" className="text-sm text-green-300">
          Senha alterada com sucesso. Use a nova senha no próximo login.
        </p>
      )}

      <BotaoPrincipal type="submit" largura="total" carregando={carregando}>
        {carregando ? "Salvando..." : "Salvar"}
      </BotaoPrincipal>
    </form>
  );
}
