import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { criarApiFalsa, type RotasFalsas } from "../../../teste/apiFalsa.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";
import { definirFonteDeDados } from "../../nucleo/dados/fonte.ts";
import { criarFonteDaApi } from "../../nucleo/dados/fonteDaApi.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";

const conta = { id: "c1", nome: "Mestre", email: "mestre@exemplo.com" };
const cripta = {
  id: "exemplo-cripta-do-rei",
  nome: "A Cripta do Rei Esquecido",
  papel: "mestre",
  jogadores: 3,
  proximaSessao: null,
  icone: "caido",
  cor: "ouro",
  personagens: [],
};

function usarApi(rotas: RotasFalsas, contaDeTeste?: { email: string; senha: string }) {
  const api = criarApiFalsa(rotas);
  definirFonteDeDados(
    criarFonteDaApi({
      base: "/api",
      buscar: api.buscar,
      ...(contaDeTeste ? { contaDeTeste } : {}),
    }),
  );
  return api;
}

describe("com a API de verdade", () => {
  it("não mostra as dicas da demonstração nem o atalho sem conta de teste", async () => {
    usarApi({});
    await renderizarRota("/entrar");
    expect(screen.queryByText(/Demonstração:/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Entrar com a conta de teste" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Em desenvolvimento: contas e campanhas são reais/),
    ).toBeInTheDocument();
  });

  it("entra, guarda a sessão e abre as campanhas vindas da API", async () => {
    const api = usarApi({
      "POST /sessao": () => ({ corpo: conta }),
      "GET /campanhas": () => ({ corpo: [cripta] }),
    });
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/entrar");
    await usuario.type(screen.getByLabelText("E-mail"), "Mestre@Exemplo.com");
    await usuario.type(screen.getByLabelText("Senha"), "demo1234");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));
    expect(
      await screen.findByRole("heading", { name: "A Cripta do Rei Esquecido" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas");
    expect(useSessao.getState().conta).toEqual(conta);
    expect(api.chamadas[0]?.corpo).toEqual({ email: "mestre@exemplo.com", senha: "demo1234" });
  });

  it("mostra o erro de senha vinda da API", async () => {
    usarApi({ "POST /sessao": () => ({ status: 401, corpo: { erro: "credenciais" } }) });
    const usuario = userEvent.setup();
    await renderizarRota("/entrar");
    await usuario.type(screen.getByLabelText("E-mail"), "mestre@exemplo.com");
    await usuario.type(screen.getByLabelText("Senha"), "errada123");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("E-mail ou senha incorretos.")).toBeInTheDocument();
  });

  it("o atalho usa a conta de exemplo da API", async () => {
    const api = usarApi(
      { "POST /sessao": () => ({ corpo: conta }), "GET /campanhas": () => ({ corpo: [] }) },
      { email: "mestre@exemplo.com", senha: "demo1234" },
    );
    const usuario = userEvent.setup();
    await renderizarRota("/entrar");
    await usuario.click(screen.getByRole("button", { name: "Entrar com a conta de teste" }));
    await screen.findByRole("list", { name: "Suas campanhas" });
    expect(api.chamadas[0]?.corpo).toEqual({ email: "mestre@exemplo.com", senha: "demo1234" });
  });

  it("recupera a sessão do cookie ao abrir uma tela de dentro", async () => {
    usarApi({
      "GET /sessao": () => ({ corpo: conta }),
      "GET /campanhas": () => ({ corpo: [cripta] }),
    });
    const { roteador } = await renderizarRota("/campanhas");
    expect(
      await screen.findByRole("heading", { name: "A Cripta do Rei Esquecido" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas");
    expect(useSessao.getState().conta).toEqual(conta);
  });

  it("sem cookie de sessão, vai para Entrar", async () => {
    usarApi({ "GET /sessao": () => ({ status: 401, corpo: { erro: "naoAutenticado" } }) });
    const { roteador } = await renderizarRota("/campanhas");
    expect(await screen.findByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/entrar");
  });

  it("cadastra mandando a senha e avisa e-mail em uso", async () => {
    let resposta = { status: 409, corpo: { erro: "emailEmUso" } as unknown };
    const api = usarApi({
      "POST /contas": () => resposta,
      "GET /campanhas": () => ({ corpo: [] }),
    });
    const usuario = userEvent.setup();
    await renderizarRota("/cadastro");
    expect(screen.queryByText(/Demonstração:/)).not.toBeInTheDocument();
    await usuario.type(screen.getByLabelText("Nome de exibição"), "Ana");
    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await usuario.type(screen.getByLabelText("Senha"), "demo1234");
    await usuario.type(screen.getByLabelText("Confirmar senha"), "demo1234");
    await usuario.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(await screen.findByText("Já existe uma conta com este e-mail.")).toBeInTheDocument();
    expect(api.chamadas[0]?.corpo).toEqual({
      nome: "Ana",
      email: "ana@exemplo.com",
      senha: "demo1234",
    });

    resposta = { status: 201, corpo: { id: "c2", nome: "Ana", email: "ana@exemplo.com" } };
    await usuario.click(screen.getByRole("button", { name: "Criar conta" }));
    await screen.findByRole("list", { name: "Suas campanhas" });
  });

  it("sem servidor, Recuperar senha avisa o erro de rede", async () => {
    definirFonteDeDados(
      criarFonteDaApi({ base: "/api", buscar: () => Promise.reject(new TypeError("sem rede")) }),
    );
    const usuario = userEvent.setup();
    await renderizarRota("/recuperar-senha");
    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await usuario.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(
      await screen.findByText("Não foi possível falar com o servidor. Tente de novo."),
    ).toBeInTheDocument();
  });
});

describe("Nova senha", () => {
  it("sem código no link, oferece pedir outro", async () => {
    await renderizarRota("/nova-senha");
    expect(
      screen.getByText("Este link de recuperação não vale mais. Peça um novo."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pedir outro link" })).toHaveAttribute(
      "href",
      "/recuperar-senha",
    );
  });

  it("confere a confirmação e salva a senha nova com o código do link", async () => {
    const api = usarApi({ "POST /recuperacao/nova-senha": () => ({ corpo: null }) });
    const usuario = userEvent.setup();
    await renderizarRota("/nova-senha?token=abc123");
    expect(screen.getByRole("heading", { level: 1, name: "Criar senha nova" })).toBeInTheDocument();
    await usuario.type(screen.getByLabelText("Senha nova"), "nova12345");
    await usuario.type(screen.getByLabelText("Confirmar senha"), "outra1234");
    await usuario.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(screen.getByText("As senhas não são iguais.")).toBeInTheDocument();

    await usuario.clear(screen.getByLabelText("Confirmar senha"));
    await usuario.type(screen.getByLabelText("Confirmar senha"), "nova12345");
    await usuario.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Senha nova salva. Entre com ela.");
    expect(api.chamadas[0]?.corpo).toEqual({ token: "abc123", senha: "nova12345" });
  });

  it("código vencido mostra o aviso", async () => {
    usarApi({
      "POST /recuperacao/nova-senha": () => ({ status: 400, corpo: { erro: "tokenInvalido" } }),
    });
    const usuario = userEvent.setup();
    await renderizarRota("/nova-senha?token=velho");
    await usuario.type(screen.getByLabelText("Senha nova"), "nova12345");
    await usuario.type(screen.getByLabelText("Confirmar senha"), "nova12345");
    await usuario.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(
      await screen.findByText("Este link de recuperação não vale mais. Peça um novo."),
    ).toBeInTheDocument();
  });
});
