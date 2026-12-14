// Importação de arquivos como texto (recurso do Vite), usada para as licenças das fontes.
declare module "*?raw" {
  const conteudo: string;
  export default conteudo;
}
