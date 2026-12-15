# As fronteiras entre módulos ficam em `tools/fronteiras/fronteiras.json`, aplicadas pelo lint (`no-restricted-imports`) e por um teste dos `package.json`; o dono de cada pasta fica em `.github/CODEOWNERS`. A tabela segue a proposta, com dois acréscimos: o web usa o `content-srd` (amostra do protótipo) e o `renderer` pode usar o `ui` (tokens de cor)

- Data: 15/12/2026
- Motivo: O acoplamento não volta depois de corrigido, e cada PR pede a revisão do dono certo
