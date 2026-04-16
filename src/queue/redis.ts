import Redis from 'ioredis';
import { redisConfig } from '../config';

// 创建Redis连接
export const redisConnection = new Redis({
  host: redisConfig.host,
  port: redisConfig.port,
  password: redisConfig.password,
  db: redisConfig.db,
  maxRetriesPerRequest: redisConfig.maxRetriesPerRequest,
  retryStrategy: redisConfig.retryStrategy,
});

redisConnection.on('connect', () => {
  console.log('🔗 Redis connected');
});

redisConnection.on('error', (err) => {
  console.error('Redis error:', err);
});

export default redisConnection;
