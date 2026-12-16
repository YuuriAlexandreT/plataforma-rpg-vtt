import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarApiDeTeste, criarNavegador, type ApiDeTeste } from "./teste/api.js";

let api: ApiDeTeste;
beforeAll(() => {
  api = criarApiDeTeste();
});
afterAll(() => api.descartar());

describe("contas", () => {
  it("cadastra, já entra, lê a conta e sai", async () => {
    const chamar = criarNavegador(api);
    const cadastro = await chamar("POST", "/contas", {
      nome: "Yuri",
      email: "Yuri@Exemplo.com",
      senha: "demo1234",
    });
    expect(cadastro.status).toBe(201);
    expect(cadastro.corpo).toMatchObject({ nome: "Yuri", email: "yuri@exemplo.com" });

    expect(await chamar("GET", "/sessao")).toMatchObject({ status: 200, corpo: { nome: "Yuri" } });
    expect(await chamar("DELETE", "/sessao")).toMatchObject({ status: 200, corpo: null });
    expect(await chamar("GET", "/sessao")).toMatchObject({
      status: 401,
      corpo: { erro: "naoAutenticado" },
    });
  });

  it("recusa e-mail já cadastrado", async () => {
    const chamar = criarNavegador(api);
    const resposta = await chamar("POST", "/contas", {
      nome: "Outro",
      email: "yuri@exemplo.com",
      senha: "outra1234",
    });
    expect(resposta).toMatchObject({ status: 409, corpo: { erro: "emailEmUso" } });
  });

  it("devolve os campos inválidos como chaves de tradução", async () => {
    const chamar = criarNavegador(api);
    const resposta = await chamar("POST", "/contas", { nome: "Y", email: "x", senha: "1" });
    expect(resposta).toEqual({
      status: 400,
      corpo: {
        erro: "dadosInvalidos",
        campos: { nome: "nomeCurto", email: "emailInvalido", senha: "senhaCurta" },
      },
    });
  });

  it("entra com a senha certa e recusa a errada", async () => {
    const chamar = criarNavegador(api);
    expect(
      await chamar("POST", "/sessao", { email: "yuri@exemplo.com", senha: "errada123" }),
    ).toMatchObject({ status: 401, corpo: { erro: "credenciais" } });
    expect(
      await chamar("POST", "/sessao", { email: "yuri@exemplo.com", senha: "demo1234" }),
    ).toMatchObject({ status: 200, corpo: { nome: "Yuri" } });
  });

  it("renomeia a conta da sessão", async () => {
    const chamar = criarNavegador(api);
    await chamar("POST", "/sessao", { email: "yuri@exemplo.com", senha: "demo1234" });
    expect(await chamar("PATCH", "/contas/eu", { nome: " Yuri Mestre " })).toMatchObject({
      status: 200,
      corpo: { nome: "Yuri Mestre" },
    });
    expect(await chamar("GET", "/sessao")).toMatchObject({ corpo: { nome: "Yuri Mestre" } });
  });

  it("recupera a senha pelo link enviado e derruba as sessões antigas", async () => {
    const antigo = criarNavegador(api);
    await antigo("POST", "/sessao", { email: "yuri@exemplo.com", senha: "demo1234" });

    const chamar = criarNavegador(api);
    expect(await chamar("POST", "/recuperacao", { email: "yuri@exemplo.com" })).toMatchObject({
      status: 200,
      corpo: null,
    });
    const mensagem = api.carteiro.enviadas.at(-1);
    expect(mensagem?.para).toBe("yuri@exemplo.com");
    const token = new URL(mensagem?.link ?? "http://x").searchParams.get("token");
    expect(mensagem?.link.startsWith("http://localhost:5173/nova-senha?token=")).toBe(true);

    expect(
      await chamar("POST", "/recuperacao/nova-senha", { token: "errado", senha: "nova12345" }),
    ).toMatchObject({ status: 400, corpo: { erro: "tokenInvalido" } });
    expect(
      await chamar("POST", "/recuperacao/nova-senha", { token, senha: "nova12345" }),
    ).toMatchObject({ status: 200 });

    expect(await antigo("GET", "/sessao")).toMatchObject({ status: 401 });
    expect(
      await chamar("POST", "/sessao", { email: "yuri@exemplo.com", senha: "nova12345" }),
    ).toMatchObject({ status: 200 });
  });

  it("não revela se o e-mail existe na recuperação", async () => {
    const chamar = criarNavegador(api);
    const antes = api.carteiro.enviadas.length;
    expect(await chamar("POST", "/recuperacao", { email: "ninguem@exemplo.com" })).toMatchObject({
      status: 200,
      corpo: null,
    });
    expect(api.carteiro.enviadas.length).toBe(antes);
  });
});

describe("rotas próprias do Better Auth", () => {
  it("repassa /autenticacao/* com corpo e cookies", async () => {
    const entrada = await api.servidor.inject({
      method: "POST",
      url: "/autenticacao/sign-in/email",
      headers: { origin: "http://localhost:5173" },
      payload: { email: "yuri@exemplo.com", password: "nova12345" },
    });
    expect(entrada.statusCode).toBe(200);
    expect(entrada.cookies.length).toBeGreaterThan(0);

    const cookie = entrada.cookies.map((c) => `${c.name}=${c.value}`).join("; ");
    const sessao = await api.servidor.inject({
      method: "GET",
      url: "/autenticacao/get-session",
      headers: { cookie },
    });
    expect(sessao.statusCode).toBe(200);
    expect(sessao.json<{ user: { email: string } }>().user.email).toBe("yuri@exemplo.com");
  });
});
