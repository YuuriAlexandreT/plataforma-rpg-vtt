# A mesa e o editor PixiJS moram no `renderer`, em três caminhos: contratos (`@vtt/renderer`), motores (`/pixi`, carregado sob demanda) e motores falsos (`/teste`); os ícones entram por `caminhosDoIcone`

- Data: 15/12/2026
- Motivo: O PixiJS continua fora do pacote inicial, o motor falso segue o mesmo contrato do real e o renderer não depende do pacote de interface
