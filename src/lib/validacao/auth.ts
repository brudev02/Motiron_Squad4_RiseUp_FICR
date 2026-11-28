import { z } from "zod";
import { PERFIS } from "@/lib/dashboard/tipos";
import { cpfValido, cnpjValido, normalizarCPF, normalizarCNPJ } from "./documentos-fiscais";

// Schemas de autenticação. São usados tanto pelas APIs quanto pelos
// formulários (validação no navegador), para que as regras sejam as mesmas.

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  senha: z.string().min(1, "Informe sua senha."),
  // O formulário envia "on" quando a caixa está marcada.
  lembrar: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((valor) => valor === true || valor === "on" || valor === "true"),
});

export const cadastroSchema = z
  .object({
    nome: z.string().trim().min(3, "Nome muito curto"),
    email: z.string().trim().email("E-mail inválido"),
    senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres"),
    confirmarSenha: z.string(),
    perfil: z.enum(PERFIS).default("empresa"),
    cpf: z.string().optional().transform((v) => v === undefined ? undefined : normalizarCPF(v)),
    cnpj: z.string().optional().transform((v) => v === undefined ? undefined : normalizarCNPJ(v)),
  })
  .refine((d) => d.senha === d.confirmarSenha, {
    message: "As senhas não coincidem",
    path: ["confirmarSenha"],
  })
  .refine((d) => d.perfil !== "funcionario" || cpfValido(d.cpf ?? ""), {
    message: "CPF inválido. Confira os 11 dígitos e os dígitos verificadores.", path: ["cpf"],
  })
  .refine((d) => d.perfil !== "empresa" || cnpjValido(d.cnpj ?? ""), {
    message: "CNPJ inválido. Confira os 14 caracteres e os dígitos verificadores.", path: ["cnpj"],
  });

export const contaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, "O nome deve ter ao menos 3 caracteres.")
    .max(100, "O nome deve ter no máximo 100 caracteres."),
});

/** Alteração autenticada; recuperação sem senha requer prova de titularidade separada. */
export const alterarSenhaSchema = z.object({
  senhaAtual: z.string().min(1, "Informe a senha atual."),
  novaSenha: z.string().min(8, "A senha deve ter ao menos 8 caracteres."),
  confirmarNovaSenha: z.string().min(1, "Confirme a nova senha."),
}).refine((d) => d.novaSenha === d.confirmarNovaSenha, {
  message: "As senhas não coincidem.", path: ["confirmarNovaSenha"],
});
