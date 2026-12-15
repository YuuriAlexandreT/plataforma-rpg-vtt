import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EMAIL_JA_CADASTRADO, SENHA_DEMO } from "../../nucleo/demo/contas.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

describe("Tela inicial", () => {
  it("leva para Entrar e para Criar conta", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/");
    expect(screen.getByText("Protótipo: as contas e os dados são de exemplo.")).toBeInTheDocument();

    await usuario.click(screen.getByRole("link", { name: "Entrar" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/entrar");

    await usuario.click(screen.getByRole("link", { name: "Voltar" }));
    await usuario.click(await screen.findByRole("link", { name: "Criar conta" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Criar conta" }),
    ).toBeInTheDocument();
  });

  it("o rodapé leva ao catálogo e aos créditos", async () => {
    await renderizarRota("/");
    const rodape = screen.getByRole("contentinfo", { name: "Rodapé" });
    expect(within(rodape).getByRole("link", { name: "Catálogo de componentes" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
    expect(within(rodape).getByRole("link", { name: "Créditos e licenças" })).toHaveAttribute(
      "href",
      "/creditos",
    );
  });
});

describe("Entrar", () => {
  it("valida os campos antes de enviar", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/entrar");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Preencha este campo.");
    expect(screen.getByLabelText("Senha")).toHaveAccessibleDescription("Preencha este campo.");

    await usuario.type(screen.getByLabelText("E-mail"), "ana");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription(
      "Informe um e-mail válido, como ana@exemplo.com.",
    );
  });

  it("avisa quando a senha está errada", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/entrar");
    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await usuario.type(screen.getByLabelText("Senha"), "errada");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha incorretos.");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("com a senha de demonstração, entra e abre o salão das campanhas", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/entrar");
    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await usuario.type(screen.getByLabelText("Senha"), `${SENHA_DEMO}{Enter}`);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Salão das campanhas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Boas-vindas, Ana!")).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas");

    await usuario.click(screen.getByRole("link", { name: "Sair" }));
    expect(await screen.findByRole("link", { name: "Entrar" })).toBeInTheDocument();
  });

  it("o atalho de teste entra sem digitar nada", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/entrar");
    await usuario.click(screen.getByRole("button", { name: "Entrar com a conta de teste" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Salão das campanhas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Boas-vindas, Ana!")).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas");
  });

  it("leva para recuperar a senha", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/entrar");
    await usuario.click(screen.getByRole("link", { name: "Esqueci minha senha" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Recuperar senha" }),
    ).toBeInTheDocument();
  });
});

describe("Criar conta", () => {
  async function preencher(email: string) {
    const usuario = userEvent.setup();
    await renderizarRota("/cadastro");
    await usuario.type(screen.getByLabelText("Nome de exibição"), "Ana");
    await usuario.type(screen.getByLabelText("E-mail"), email);
    await usuario.type(screen.getByLabelText("Senha"), "segredo123");
    await usuario.type(screen.getByLabelText("Confirmar senha"), "segredo123");
    await usuario.click(screen.getByRole("button", { name: "Criar conta" }));
  }

  it("mostra a ajuda e confere a confirmação da senha", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/cadastro");
    expect(screen.getByLabelText("Nome de exibição")).toHaveAccessibleDescription(
      "É assim que o grupo vai ver você na mesa.",
    );
    await usuario.type(screen.getByLabelText("Senha"), "segredo123");
    await usuario.type(screen.getByLabelText("Confirmar senha"), "outra-coisa");
    await usuario.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(screen.getByLabelText("Confirmar senha")).toHaveAccessibleDescription(
      "As senhas não são iguais.",
    );
  });

  it("avisa quando o e-mail já tem conta", async () => {
    await preencher(EMAIL_JA_CADASTRADO);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe uma conta com este e-mail.",
    );
  });

  it("cria a conta e entra", async () => {
    await preencher("ana@exemplo.com");
    expect(await screen.findByText("Boas-vindas, Ana!")).toBeInTheDocument();
  });
});

describe("Recuperar senha", () => {
  it("confirma o envio sem revelar se a conta existe", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/recuperar-senha");
    await usuario.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Preencha este campo.");

    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.com{Enter}");
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Se existir uma conta com ana@exemplo.com, o link chega em alguns minutos.",
    );
    await usuario.click(screen.getByRole("link", { name: "Voltar para Entrar" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
  });
});

describe("Página não encontrada", () => {
  it("oferece o caminho de volta", async () => {
    await renderizarRota("/nao-existe");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Página não encontrada" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para a tela inicial" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
