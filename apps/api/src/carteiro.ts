/*
 * Envio de e-mail. A API só conhece esta interface; o provedor de e-mail de
 * verdade entra quando houver hospedagem. Enquanto isso, o carteiro de
 * registro guarda as mensagens (os testes leem) e escreve o link no log.
 */

export interface MensagemDeRecuperacao {
  para: string;
  nome: string;
  /** Link para o web definir a nova senha, já com o código. */
  link: string;
}

export interface Carteiro {
  enviarRecuperacao: (mensagem: MensagemDeRecuperacao) => Promise<void>;
}

export interface CarteiroDeRegistro extends Carteiro {
  readonly enviadas: MensagemDeRecuperacao[];
}

export function criarCarteiroDeRegistro(
  registrar: (texto: string) => void = () => undefined,
): CarteiroDeRegistro {
  const enviadas: MensagemDeRecuperacao[] = [];
  return {
    enviadas,
    enviarRecuperacao(mensagem) {
      enviadas.push(mensagem);
      registrar(`Recuperação de senha para ${mensagem.para}: ${mensagem.link}`);
      return Promise.resolve();
    },
  };
}
