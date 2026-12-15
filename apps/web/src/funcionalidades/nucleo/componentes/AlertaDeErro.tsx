/** Erro do formulário inteiro (por exemplo, senha incorreta), anunciado na hora. */
export function AlertaDeErro({ mensagem }: { mensagem: string | null }) {
  if (mensagem === null) return null;
  return (
    <p role="alert" className="rounded-sm border border-vida-clara bg-vida/15 px-3 py-2 text-sm">
      {mensagem}
    </p>
  );
}
