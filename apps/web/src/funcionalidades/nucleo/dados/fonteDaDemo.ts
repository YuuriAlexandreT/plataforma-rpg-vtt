import {
  buscarCampanhaDemo,
  entrarComConviteDemo,
  listarCampanhasDemo,
} from "../demo/campanhas.ts";
import { cadastrarDemo, entrarDemo, recuperarSenhaDemo, SENHA_DEMO } from "../demo/contas.ts";
import { useSessao } from "../demo/sessao.ts";
import type { FonteDeDados } from "./tipos.ts";

/*
 * A demonstração, sem servidor: tudo fica na memória do navegador. É a fonte
 * do protótipo publicado e dos testes que não precisam da API.
 */

export const fonteDaDemo: FonteDeDados = {
  tipo: "demo",
  contaDeTeste: { email: "ana@exemplo.com", senha: SENHA_DEMO },
  contas: {
    entrar: (email, senha) => entrarDemo(email, senha),
    cadastrar: (nome, email) => cadastrarDemo(nome, email),
    sair: () => Promise.resolve(),
    // Sem servidor não há sessão guardada: recarregar a página sai da conta.
    contaAtual: () => Promise.resolve(useSessao.getState().conta),
    renomear: (nome) => {
      const conta = useSessao.getState().conta;
      return Promise.resolve({ nome, email: conta?.email ?? "" });
    },
    pedirRecuperacao: (email) => recuperarSenhaDemo(email),
    definirNovaSenha: () => Promise.resolve(),
  },
  campanhas: {
    // Chamadas por função (e não a referência) para os testes poderem espionar a demo.
    listar: () => listarCampanhasDemo(),
    buscar: (id) => buscarCampanhaDemo(id),
    entrarPorConvite: (codigo) => entrarComConviteDemo(codigo),
  },
};
