# Teste em massa de combate (1.2.150)
Lutas máquina x máquina no navegador sem tela, com relógio acelerado. Rodar de dentro desta pasta, com kinfo.json/fardos.json gerados pela página.
- `node run.mjs res.jsonl todos 2` — 20 personagens todos contra todos (8 vezes) + 11 Pesadelos contra cada um (6 vezes)
- lotes: `sapiencia` (Oniro 5), `fardos` (níveis 1 a 4), `devaneios` (com e sem), `livre` (baralho de todas as cartas possíveis), `refaz` (sementes de refaz.txt)
- `python3 export2.py`, `python3 fardos_an.py`, `python3 extras_an.py` — geram os CSV do relatório em dados/
- `node replay.mjs <semente>` — repete uma luta com o registro completo (as lutas não são 100% determinísticas)
