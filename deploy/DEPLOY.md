# Deploying flysimer-nextjs to the VPS

Everything here is prepared but **not yet executed** — run this only after you've
tested locally and are ready to go live. The Laravel backend (api.flysimer.online)
is not touched by any of this.

## 0. What's already true on the server
- Node v20 and PM2 are already installed.
- Port 3000 is taken by `wa-app` — this app uses **port 3100** instead
  (see `ecosystem.config.js` and `deploy/flysimer.online.conf`).
- The current live site is served as static files from
  `/home/flysimer/htdocs/flysimer.online/` via the Vite build. This deploy
  replaces that with a reverse proxy to a running Next.js process — the
  static files aren't needed anymore once this is live, but keep the backup
  (step 2) until you've confirmed everything works.

## 1. Build locally, upload the whole project (not just dist)
Next.js's SSG/ISR needs the Node runtime + `.next` server output on the
server — this isn't a static-file deploy like the old Vite site.

```
# from E:\local-sites\flysimer-nextjs
npm run build          # verify it builds clean locally first
```

Upload the project (excluding node_modules/.next — install/build fresh on
the server, safer than shipping a Windows-built .next folder to a Linux box):

```
tar --exclude=node_modules --exclude=.next --exclude=.git -czf flysimer-nextjs.tar.gz .
pscp -P 2222 flysimer-nextjs.tar.gz root@187.52.125.230:/root/
```

## 2. On the server: back up, place the app, install, build
```
ssh -p 2222 root@187.52.125.230

# back up the current live docroot (static Vite build) just in case
tar -czf /root/nginx-config-backups/flysimer-docroot-backup-pre-nextjs-$(date +%Y%m%d%H%M%S).tar.gz -C /home/flysimer/htdocs/flysimer.online .

mkdir -p /home/flysimer/nextjs
cd /home/flysimer/nextjs
tar -xzf /root/flysimer-nextjs.tar.gz

# production env - point at the LIVE API, not localhost
cat > .env.production.local <<'EOF'
NEXT_PUBLIC_API_BASE=https://api.flysimer.com/api/v1
NEXT_PUBLIC_API_ORIGIN=https://api.flysimer.com
NEXT_PUBLIC_SITE_URL=https://flysimer.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=718843553711-032h3c3u93k50sne81fddjiheu3ug7b6.apps.googleusercontent.com
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=test_4fc5072822052d9b1d026a90170
NEXT_PUBLIC_PADDLE_ENV=sandbox
EOF

npm install
npm run build
```

## 3. Start it under PM2
```
cd /home/flysimer/nextjs
pm2 start ecosystem.config.js
pm2 list          # confirm "flysimer-nextjs" is online, listening on 3100
curl -I http://127.0.0.1:3100/   # sanity check before touching nginx
```

`wa-app` runs under its own system user with its own `pm2 startup` systemd
service (`pm2-waapp`) - there's no equivalent for root yet, so PM2-managed
apps running as root won't currently survive a server reboot. One-time setup:
```
pm2 startup systemd -u root --hp /root
# ^ prints a command to run - copy/paste and run exactly what it outputs
pm2 save           # persists the current process list (including flysimer-nextjs) across reboots
```

## 4. Swap nginx to reverse-proxy
```
cp /home/clp/services/nginx/sites-enabled/flysimer.online.conf \
   /root/nginx-config-backups/flysimer.online.conf.bak-$(date +%Y%m%d%H%M%S)

cp /home/flysimer/nextjs/deploy/flysimer.online.conf \
   /home/clp/services/nginx/sites-enabled/flysimer.online.conf

nginx -t -c /home/clp/services/nginx/nginx.conf   # must say "syntax is ok" / "test is successful"
systemctl reload clp-nginx
```

## 5. Verify live
```
curl -I https://flysimer.com/
curl -s https://flysimer.com/esims-in-japan | grep '<title'
curl -s https://flysimer.com/sitemap.xml | grep -c '<loc>'   # should be ~219
```
Then check in a real browser: homepage, a country page, region page, blog
post, login (Google sign-in — the live domain is already an authorized
origin, no extra Google Cloud Console step needed there), checkout flow.

## Rollback (if anything's wrong)
```
cp /root/nginx-config-backups/flysimer.online.conf.bak-<timestamp> \
   /home/clp/services/nginx/sites-enabled/flysimer.online.conf
nginx -t -c /home/clp/services/nginx/nginx.conf && systemctl reload clp-nginx
pm2 stop flysimer-nextjs
```
This immediately reverts to the old static Vite site (the docroot backup
from step 2, or whatever's still in `/home/flysimer/htdocs/flysimer.online/`
if you didn't delete it).

## ISR cache note
`revalidate: 300` means content (new countries, price changes, new blog
posts) refreshes automatically within 5 minutes of the next visit to that
page — no rebuild/redeploy needed for routine content updates. A full
`npm run build && pm2 restart flysimer-nextjs` is only needed for actual
code changes.
