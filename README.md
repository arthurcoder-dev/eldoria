# Eldoria: mesa de RPG online (só com um link)

Os jogadores só abrem o link e digitam o código da mesa. Não precisam de conta nenhuma.

## Passo a passo: hospedar no Render (grátis)
1. Extraia este zip. Crie um repositório novo no GitHub (ex.: `eldoria`).
2. Envie para o repositório: `server.js`, `package.json`, `package-lock.json`, `README.md` e a pasta `public`.
   Não envie `node_modules` nem `data`.
3. Entre em render.com com sua conta do GitHub. Clique em New + > Web Service e escolha o repositório.
4. Configure: Runtime = Node, Build Command = `npm install`, Start Command = `npm start`, Instance Type = Free.
5. Clique em Create Web Service e espere o deploy (alguns minutos). O Render mostra o endereço: https://eldoria-xxxx.onrender.com
6. Abra o endereço, digite seu nome e um código de mesa difícil (ex.: `dragao-7x42`) e clique em Entrar como Mestre.
7. Mande o endereço e o código para os jogadores. Eles entram como Jogador.

## Rodar no seu computador (só rede local)
    npm install
    npm start
Abra http://localhost:3000. Só quem está no mesmo Wi-Fi acessa, pelo IP do seu PC.

## Como funciona
- O primeiro Mestre a entrar vira dono da sala (a chave fica no navegador dele). Só o Mestre envia mapa, ajusta PV e manda o histórico.
- A mesa do Mestre é salva na pasta `data/`, então dá para abrir em outro aparelho com a mesma chave.
- No plano grátis do Render a pasta `data/` apaga quando o serviço reinicia (use um disco persistente e a variável `DATA_DIR` para guardar). O serviço também "dorme" sem uso e leva uns 30 s para acordar.
- Funciona também em Railway, Fly.io, Glitch ou um VPS com Node 18+.
