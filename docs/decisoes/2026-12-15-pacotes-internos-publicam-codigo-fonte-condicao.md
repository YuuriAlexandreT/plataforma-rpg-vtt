# Pacotes internos publicam o código-fonte na condição de export `fonte`; o app web compila direto dele, e serviços Node usam o `dist`

- Data: 15/12/2026
- Motivo: O app não precisa esperar o build dos pacotes, e o `tsc` continua gerando o pacote para o servidor
