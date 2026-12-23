import cluster from 'node:cluster';
import os from 'node:os';

const numWorkers = Math.max(
  1,
  Math.min(Number(process.env.WEB_CONCURRENCY) || os.cpus().length, 4)
);

if (cluster.isPrimary) {
  console.log(`[LoadBalancer] Primary PID ${process.pid} starting ${numWorkers} workers...`);

  for (let i = 0; i < numWorkers; i += 1) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    console.warn(
      `[LoadBalancer] Worker ${worker.process.pid} exited (code=${code}, signal=${signal}). Respawning...`
    );
    cluster.fork();
  });
} else {
  await import('./index.js');
}
