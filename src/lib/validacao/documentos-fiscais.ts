// CPF e CNPJ são validados pelos dígitos verificadores, não pela Receita Federal.
export function cpfValido(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  function digito(base: string, peso: number) {
    const soma = [...base].reduce((total, n, i) => total + Number(n) * (peso - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  }
  return digito(cpf.slice(0, 9), 10) === Number(cpf[9]) &&
    digito(cpf.slice(0, 10), 11) === Number(cpf[10]);
}

export function cnpjValido(cnpj: string): boolean {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;
  const valores = [...cnpj].map((c) => c.charCodeAt(0) - 48);
  function digito(base: number[], pesos: number[]) {
    const resto = base.reduce((total, n, i) => total + n * pesos[i], 0) % 11;
    return resto < 2 ? 0 : 11 - resto;
  }
  const primeiro = digito(valores.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const segundo = digito([...valores.slice(0, 12), primeiro], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return valores[12] === primeiro && valores[13] === segundo;
}

export function normalizarCPF(valor: string): string {
  return valor.replace(/[.\s-]/g, "");
}

export function normalizarCNPJ(valor: string): string {
  return valor.replace(/[.\s/-]/g, "").toUpperCase();
}
