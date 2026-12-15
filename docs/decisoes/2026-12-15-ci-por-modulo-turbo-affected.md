# O CI de um PR roda só os módulos afetados, e os testes de navegador ficam em pastas por funcionalidade

- Data: 15/12/2026
- Motivo: Com várias pessoas em módulos diferentes, um PR de um módulo não deve esperar os testes dos outros. Na main tudo roda sempre, então nada escapa na integração. A tabela de fronteiras é conferida em todo PR, porque um package.json de qualquer módulo pode quebrá-la. Os testes de navegador só rodam quando o PR mexe no web ou num módulo de que ele depende.
