// PM2 process config for running the Next.js production server on the VPS.
// Usage on the server: pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'flysimer-nextjs',
      cwd: __dirname,
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3100', // 3000 is already taken by wa-app on this VPS
      instances: 2, // small VPS - 2 instances is enough headroom without starving the API process
      exec_mode: 'cluster',
      autorestart: true,
      max_memory_restart: '400M',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'flysimer-order-worker',
      cwd: __dirname,
      script: 'workers/order-worker.mjs',
      instances: 1, // single consumer by design - see the comment in the worker file
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
}
