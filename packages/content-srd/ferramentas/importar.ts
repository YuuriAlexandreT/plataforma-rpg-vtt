/*
 * Importador do SRD 5.2.1 a partir de 5e-bits/5e-srd-api.
 *
 * Junta os arquivos em inglês (números, listas e identificadores) com a
 * tradução pt-BR (textos) pelo `index`, converte pés em metros e libras em
 * quilos, recorta classes e magias para o MVP e grava `src/dados/*.json`.
 * Os testes do pacote validam o resultado contra os esquemas do protocolo.
 *
 * Uso: node ferramentas/importar.ts <pasta do clone do 5e-srd-api>
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Commit do 5e-srd-api usado na última importação (15/12/2026). */
const COMMIT_DA_FONTE = "ed73ede71b4466780fc608ef93e1a610b66ec811";

type Bruto = Record<string, unknown>;
type Ref = { index: string; name: string };
type Registro = Record<string, unknown>;

const RACAS: Record<string, string> = {
  dwarf: "anao",
  elf: "elfo",
  human: "humano",
  halfling: "halfling",
  dragonborn: "draconato",
  gnome: "gnomo",
  orc: "orc",
  tiefling: "tiefling",
  goliath: "golias",
};
const CLASSES: Record<string, string> = {
  fighter: "guerreiro",
  rogue: "ladino",
  cleric: "clerigo",
  wizard: "mago",
};
const ANTECEDENTES: Record<string, string> = {
  acolyte: "acolito",
  criminal: "criminoso",
  sage: "sabio",
  soldier: "soldado",
};
const ATRIBUTOS: Record<string, string> = {
  str: "forca",
  dex: "destreza",
  con: "constituicao",
  int: "inteligencia",
  wis: "sabedoria",
  cha: "carisma",
};
const ESCOLAS: Record<string, string> = {
  abjuration: "abjuracao",
  divination: "adivinhacao",
  conjuration: "conjuracao",
  enchantment: "encantamento",
  evocation: "evocacao",
  illusion: "ilusao",
  necromancy: "necromancia",
  transmutation: "transmutacao",
};
const TAMANHOS: Record<string, string> = {
  Tiny: "miudo",
  Small: "pequeno",
  Medium: "medio",
  Large: "grande",
  Huge: "enorme",
  Gargantuan: "imenso",
};
const MOEDAS: Record<string, string> = { cp: "pc", sp: "pp", ep: "pe", gp: "po", pp: "pl" };
const RARIDADES: Record<string, string> = {
  Common: "comum",
  Uncommon: "incomum",
  Rare: "raro",
  "Very Rare": "muitoRaro",
  Legendary: "lendario",
};
const DESLOCAMENTOS: Record<string, string> = {
  walk: "andar",
  swim: "nadar",
  fly: "voar",
  climb: "escalar",
  burrow: "escavar",
};
const SENTIDOS: Record<string, string> = {
  blindsight: "Percepção às Cegas",
  darkvision: "Visão no Escuro",
  tremorsense: "Sismiconsciência",
  truesight: "Visão Verdadeira",
};

function mapa<T>(valor: string, tabela: Record<string, T>): T {
  const resultado = tabela[valor];
  if (resultado === undefined) throw new Error(`Sem correspondência para "${valor}"`);
  return resultado;
}

/** 5 pés = 1,5 metro, como no livro em português. */
export function pesEmMetros(pes: number): number {
  return Math.round((pes / 5) * 1.5 * 10) / 10;
}

/** "30 ft." vira "9 metros". */
function textoEmMetros(texto: string): string {
  return texto.replace(/(\d+) ?(ft\.?|feet|foot)/g, (_, pes: string) => {
    const metros = pesEmMetros(Number(pes));
    return `${String(metros).replace(".", ",")} ${metros === 1.5 ? "metro" : "metros"}`;
  });
}

/** Meio quilo por libra, como no livro em português. */
export function librasEmQuilos(libras: number): number {
  return Math.round((libras / 2) * 100) / 100;
}

const semPrefixo = (nome: string) => nome.replace(/^[^:]+: /, "");
const texto = (valor: unknown) => (typeof valor === "string" ? valor.trim() : "");
const nulo = (valor: unknown) => texto(valor) || null;

class Fonte {
  avisos: string[] = [];
  private readonly pasta: string;
  constructor(pasta: string) {
    this.pasta = pasta;
  }

  /** Lê um arquivo nas duas línguas, indexado pelo `index`. */
  ler(nome: string): { en: Bruto[]; pt: Map<string, Bruto> } {
    const caminho = (lingua: string) =>
      join(this.pasta, "packages/5e-database/src/2024", lingua, `5e-SRD-${nome}.json`);
    const en = JSON.parse(readFileSync(caminho("en"), "utf8")) as Bruto[];
    const pt = JSON.parse(readFileSync(caminho("pt-BR"), "utf8")) as Bruto[];
    return { en, pt: new Map(pt.map((r) => [r["index"] as string, r])) };
  }

  /** O registro em português; sem tradução, usa o inglês e avisa. */
  traducao(pt: Map<string, Bruto>, en: Bruto): Bruto {
    const registro = pt.get(en["index"] as string);
    if (registro) return registro;
    this.avisos.push(`sem tradução: ${String(en["index"])}`);
    return en;
  }
}

function racas(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Species");
  const tracos = fonte.ler("Traits").pt;
  return en.map((r) => {
    const t = fonte.traducao(pt, r);
    const opcoes = (r["size_options"] as { from: { options: { size: string }[] } } | undefined)
      ?.from.options;
    const tamanhos = opcoes ? opcoes.map((o) => o.size) : [r["size"] as string];
    return {
      id: mapa(r["index"] as string, RACAS),
      idDoSrd: r["index"],
      nome: t["name"],
      tipo: t["type"],
      tamanhos: tamanhos.map((tamanho) => mapa(tamanho, TAMANHOS)),
      deslocamento: pesEmMetros(r["speed"] as number),
      tracos: (t["traits"] as Ref[]).map((ref) => {
        const traco = tracos.get(ref.index);
        return { nome: traco?.["name"] ?? ref.name, descricao: texto(traco?.["description"]) };
      }),
      linhagens: ((t["subspecies"] as Ref[] | undefined) ?? []).map((s) => ({
        idDoSrd: s.index,
        nome: s.name,
      })),
    };
  });
}

type Caracteristica = Registro & { classe: string; subclasse: string | null; nivel: number };

function caracteristicas(fonte: Fonte): Caracteristica[] {
  const { en, pt } = fonte.ler("Features");
  return en
    .filter((r) => (r["class"] as Ref).index in CLASSES)
    .map((r) => {
      const t = fonte.traducao(pt, r);
      const nivel = Number(/-(\d+)$/.exec((r["level"] as Ref).index)?.[1]);
      return {
        id: r["index"] as string,
        idDoSrd: r["index"],
        nome: t["name"],
        classe: mapa((r["class"] as Ref).index, CLASSES),
        subclasse: (r["subclass"] as Ref | undefined)?.index ?? null,
        nivel,
        descricao: texto(t["description"]) || texto(r["description"]),
      };
    });
}

function classes(fonte: Fonte, todas: Caracteristica[]): Registro[] {
  const { en, pt } = fonte.ler("Classes");
  const niveis = fonte.ler("Levels").en.filter((n) => !("subclass" in n));
  return en
    .filter((r) => (r["index"] as string) in CLASSES)
    .map((r) => {
      const t = fonte.traducao(pt, r);
      const principal = r["primary_ability"] as {
        ability_scores?: Ref[];
        ability_score_options?: { from: { options: { item: Ref }[] } };
      };
      const atributoPrincipal =
        principal.ability_scores ??
        principal.ability_score_options?.from.options.map((o) => o.item) ??
        [];
      const escolhas = (t["proficiency_choices"] as Bruto[]).find((e) =>
        (e["from"] as { options: { item?: Ref }[] }).options.some((o) =>
          o.item?.index.startsWith("skill-"),
        ),
      );
      const opcoes = (escolhas?.["from"] as { options: { item: Ref }[] }).options;
      const conjuracao = t["spellcasting"] as { spellcasting_ability: Ref } | null | undefined;
      const idDaClasse = mapa(r["index"] as string, CLASSES);
      return {
        id: idDaClasse,
        idDoSrd: r["index"],
        nome: t["name"],
        dadoDeVida: r["hit_die"],
        atributoPrincipal: atributoPrincipal.map((a) => mapa(a.index, ATRIBUTOS)),
        salvaguardas: (r["saving_throws"] as Ref[]).map((a) => mapa(a.index, ATRIBUTOS)),
        proficiencias: (t["proficiencies"] as Ref[])
          .filter((p) => !p.index.startsWith("saving-throw-"))
          .map((p) => p.name),
        pericias: {
          escolha: escolhas?.["choose"],
          opcoes: opcoes.map((o) => semPrefixo(o.item.name)),
        },
        conjuracao: conjuracao ? mapa(conjuracao.spellcasting_ability.index, ATRIBUTOS) : null,
        subclasses: (r["subclasses"] as Ref[]).map((s) => s.index),
        niveis: niveis
          .filter((n) => (n["class"] as Ref).index === r["index"])
          .sort((a, b) => (a["level"] as number) - (b["level"] as number))
          .map((n) => ({
            nivel: n["level"],
            caracteristicas: (n["features"] as Ref[])
              .map((c) => c.index)
              .filter((id) => todas.some((c) => c["id"] === id)),
          })),
      };
    });
}

function subclasses(fonte: Fonte, todas: Caracteristica[]): Registro[] {
  const { en, pt } = fonte.ler("Subclasses");
  return en
    .filter((r) => (r["class"] as Ref).index in CLASSES)
    .map((r) => {
      const t = fonte.traducao(pt, r);
      return {
        id: r["index"],
        idDoSrd: r["index"],
        nome: t["name"],
        classe: mapa((r["class"] as Ref).index, CLASSES),
        resumo: texto(t["summary"]),
        descricao: texto(t["description"]),
        caracteristicas: todas
          .filter((c) => c.subclasse === r["index"])
          .sort((a, b) => a.nivel - b.nivel)
          .map((c) => c["id"]),
      };
    });
}

function antecedentes(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Backgrounds");
  return en.map((r) => {
    const t = fonte.traducao(pt, r);
    const proficiencias = t["proficiencies"] as Ref[];
    const talento = t["feat"] as Ref & { note?: string };
    const ferramenta = proficiencias.find((p) => p.index.startsWith("tool-"));
    return {
      id: mapa(r["index"] as string, ANTECEDENTES),
      idDoSrd: r["index"],
      nome: t["name"],
      atributos: (r["ability_scores"] as Ref[]).map((a) => mapa(a.index, ATRIBUTOS)),
      talento: talento.note ? `${talento.name} (${talento.note})` : talento.name,
      pericias: proficiencias
        .filter((p) => p.index.startsWith("skill-"))
        .map((p) => semPrefixo(p.name)),
      ferramenta: ferramenta ? semPrefixo(ferramenta.name) : null,
      equipamento: texto((t["equipment_options"] as Bruto[] | undefined)?.[0]?.["desc"]),
    };
  });
}

function magias(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Spells");
  return en.flatMap((r) => {
    const classesDoMvp = (r["classes"] as Ref[])
      .filter((c) => c.index in CLASSES)
      .map((c) => mapa(c.index, CLASSES));
    if (classesDoMvp.length === 0) return [];
    const t = fonte.traducao(pt, r);
    return [
      {
        id: r["index"],
        idDoSrd: r["index"],
        nome: t["name"],
        circulo: r["level"],
        escola: mapa((r["school"] as Ref).index, ESCOLAS),
        tempo: texto(t["casting_time"]),
        alcance: texto(t["range"]),
        componentes: r["components"],
        material: nulo(t["material"]),
        duracao: texto(t["duration"]),
        concentracao: r["concentration"],
        ritual: r["ritual"],
        classes: classesDoMvp,
        descricao: texto(t["description"]),
        emCirculosMaiores: nulo(t["higher_level"]),
      },
    ];
  });
}

type Dano = { damage_dice?: string; damage_type?: Ref };
type Distancia = { normal: number; long?: number };

function equipamentos(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Equipment");
  return en.map((r) => {
    const t = fonte.traducao(pt, r);
    const custo = r["cost"] as { quantity: number; unit: string } | undefined;
    const dano = r["damage"] as Dano | undefined;
    const danoEmPt = t["damage"] as Dano | undefined;
    const ehArma = dano !== undefined || "properties" in r;
    const distancia = (r["throw_range"] ?? r["range"]) as Distancia | undefined;
    const ca = r["armor_class"] as
      { base: number; dex_bonus: boolean; max_bonus?: number } | undefined;
    return {
      id: r["index"],
      idDoSrd: r["index"],
      nome: t["name"],
      categorias: ((t["equipment_categories"] ?? r["equipment_categories"]) as Ref[]).map(
        (c) => c.name,
      ),
      custo: custo ? { quantidade: custo.quantity, moeda: mapa(custo.unit, MOEDAS) } : null,
      peso: typeof r["weight"] === "number" ? librasEmQuilos(r["weight"]) : null,
      descricao: texto(t["description"]),
      arma: ehArma
        ? {
            dano: dano?.damage_dice ?? null,
            tipoDeDano: danoEmPt?.damage_type?.name ?? dano?.damage_type?.name ?? null,
            danoComDuasMaos: (r["two_handed_damage"] as Dano | undefined)?.damage_dice ?? null,
            propriedades: ((t["properties"] ?? r["properties"] ?? []) as Ref[]).map((p) => p.name),
            maestria: (t["mastery"] as Ref | undefined)?.name ?? null,
            alcance:
              distancia?.long !== undefined
                ? [pesEmMetros(distancia.normal), pesEmMetros(distancia.long)]
                : null,
          }
        : null,
      armadura: ca
        ? {
            ca: ca.base,
            somaDestreza: ca.dex_bonus,
            destrezaMaxima: ca.dex_bonus ? (ca.max_bonus ?? null) : 0,
            forcaMinima: r["str_minimum"] ?? 0,
            desvantagemEmFurtividade: r["stealth_disadvantage"] ?? false,
          }
        : null,
    };
  });
}

function itensMagicos(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Magic-Items");
  return en.map((r) => {
    const t = fonte.traducao(pt, r);
    return {
      id: r["index"],
      idDoSrd: r["index"],
      nome: t["name"],
      categoria: (t["equipment_category"] as Ref).name,
      raridade: RARIDADES[(r["rarity"] as { name: string }).name] ?? null,
      raridadeEmTexto: (t["rarity"] as { name: string }).name,
      sintonizacao: r["attunement"] === true,
      descricao: (t["desc"] as string[]).join("\n\n"),
    };
  });
}

type Acao = { name: string; desc?: string };

function criaturas(fonte: Fonte): Registro[] {
  const { en, pt } = fonte.ler("Monsters");
  const acoes = (lista: unknown) =>
    ((lista ?? []) as Acao[]).map((a) => ({ nome: a.name, descricao: texto(a.desc) }));
  return en.map((r) => {
    const t = fonte.traducao(pt, r);
    const deslocamento = Object.entries(
      (t["speed"] ?? r["speed"]) as Record<string, string | boolean>,
    ).flatMap(([tipo, valor]): [string, string][] =>
      typeof valor === "string" ? [[mapa(tipo, DESLOCAMENTOS), textoEmMetros(valor)]] : [],
    );
    const sentidos = (t["senses"] ?? r["senses"]) as Record<string, string | number>;
    const textoDosSentidos = [
      ...Object.entries(sentidos)
        .filter(([tipo]) => tipo !== "passive_perception")
        .map(([tipo, valor]) => `${mapa(tipo, SENTIDOS)} ${textoEmMetros(String(valor))}`),
      `Percepção Passiva ${String(sentidos["passive_perception"])}`,
    ].join("; ");
    return {
      id: r["index"],
      idDoSrd: r["index"],
      nome: t["name"],
      tamanho: t["size"],
      tipo: t["type"],
      alinhamento: texto(t["alignment"]),
      ca: (r["armor_class"] as { value: number }[])[0]?.value,
      pv: r["hit_points"],
      dadosDeVida: r["hit_points_roll"],
      deslocamento: Object.fromEntries(deslocamento),
      atributos: Object.fromEntries(
        ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"].map(
          (nome, i): [string, unknown] => [Object.values(ATRIBUTOS)[i] ?? nome, r[nome]],
        ),
      ),
      nd: r["challenge_rating"],
      xp: r["xp"],
      sentidos: textoDosSentidos,
      idiomas: texto(t["languages"]),
      habilidades: acoes(t["special_abilities"]),
      acoes: acoes(t["actions"]),
      acoesBonus: acoes(t["bonus_actions"]),
      reacoes: acoes(t["reactions"]),
      acoesLendarias: acoes(t["legendary_actions"]),
    };
  });
}

function importar(pasta: string, destino: string): void {
  const fonte = new Fonte(pasta);
  const todas = caracteristicas(fonte);
  const dados: Record<string, Registro[]> = {
    racas: racas(fonte),
    classes: classes(fonte, todas),
    subclasses: subclasses(fonte, todas),
    caracteristicas: todas,
    antecedentes: antecedentes(fonte),
    magias: magias(fonte),
    equipamentos: equipamentos(fonte),
    itensMagicos: itensMagicos(fonte),
    criaturas: criaturas(fonte),
  };
  mkdirSync(destino, { recursive: true });
  for (const [tipo, registros] of Object.entries(dados)) {
    writeFileSync(join(destino, `${tipo}.json`), `${JSON.stringify(registros, null, 1)}\n`);
    console.log(`${tipo}: ${String(registros.length)}`);
  }
  writeFileSync(
    join(destino, "fonte.json"),
    `${JSON.stringify({ repositorio: "5e-bits/5e-srd-api", commit: COMMIT_DA_FONTE }, null, 1)}\n`,
  );
  for (const aviso of fonte.avisos) console.warn(aviso);
}

const pasta = process.argv[2];
if (pasta) importar(pasta, join(import.meta.dirname, "../src/dados"));
