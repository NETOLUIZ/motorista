# Publicar na VPS (Ubuntu/Debian)

Domínio sugerido: `motorista.korentech.com.br` (não use o domínio raiz se ele já tem o site da Korentech).

## 1. DNS
Crie um registro **A**: `motorista` → IP da VPS.

## 2. Pacotes
```bash
sudo apt update && sudo apt install -y nginx postgresql git certbot python3-certbot-nginx
# Node 22+ (NodeSource ou nvm). Confira: node -v
```

## 3. Banco
```bash
sudo -u postgres psql -c "CREATE USER luiz WITH PASSWORD 'SENHA_FORTE';"
sudo -u postgres psql -c "CREATE DATABASE luiz OWNER luiz;"
```

## 4. Projeto
```bash
sudo useradd -r -m -d /opt/motorista motorista
sudo -u motorista git clone https://github.com/NETOLUIZ/motorista /opt/motorista
cd /opt/motorista
sudo -u motorista cp .env.example .env     # preencha (abaixo)
sudo -u motorista npm install
sudo -u motorista npm run db:migrate
sudo -u motorista npm run build
```
`.env` de produção (gere valores NOVOS, não copie os do seu computador):
```
DATABASE_URL=postgresql://luiz:SENHA_FORTE@127.0.0.1:5432/luiz
ADMIN_TOKEN=<64 hex>        # openssl rand -hex 32
IP_HASH_SECRET=<64 hex>     # openssl rand -hex 32
PORT=3001
TRUST_PROXY=1
```
Depois: `sudo chmod 600 /opt/motorista/.env`.

## 5. Serviço e Nginx
```bash
sudo cp deploy/motorista.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now motorista
sudo cp deploy/nginx.conf /etc/nginx/sites-available/motorista
sudo ln -s /etc/nginx/sites-available/motorista /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d motorista.korentech.com.br
```

## 6. Conferir
- `https://motorista.korentech.com.br/luiz` abre a página.
- `https://motorista.korentech.com.br/moderar` pede o `ADMIN_TOKEN` (avaliações e banners).

## Atualizar depois
```bash
cd /opt/motorista && sudo -u motorista git pull && sudo -u motorista npm install \
  && sudo -u motorista npm run db:migrate && sudo -u motorista npm run build \
  && sudo systemctl restart motorista
```

## Atenção
- Faça backup do banco (`pg_dump luiz`): os banners e as avaliações ficam nele.
- Firewall: abra só 22, 80 e 443. A porta 3001 e a 5432 não devem ficar expostas.
