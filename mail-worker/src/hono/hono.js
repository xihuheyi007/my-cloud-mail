import { Hono } from 'hono';
const app = new Hono();

import result from '../model/result';
import { cors } from 'hono/cors';

app.use('*', cors({
	origin: (origin, c) => {
		if (!origin) return '';
		const allowed = ['http://localhost:3001', 'http://127.0.0.1:3001'];
		// 从环境变量扩展允许的域名（逗号分隔）
		try {
			const extra = c?.env?.ALLOWED_ORIGINS;
			if (extra) {
				allowed.push(...extra.split(',').map(s => s.trim()).filter(Boolean));
			}
		} catch (_) {
			// env 不可用时使用默认列表
		}
		return allowed.includes(origin) ? origin : '';
	},
	credentials: true,
	allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowHeaders: ['Authorization', 'Content-Type', 'Accept'],
}));

app.use('*', async (c, next) => {
	await next();
	c.header('X-Content-Type-Options', 'nosniff');
	c.header('X-Frame-Options', 'DENY');
	c.header('X-XSS-Protection', '0');
	c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

app.onError((err, c) => {
	if (err.name === 'BizError') {
		console.log(err.message);
	} else {
		console.error(err);
	}

	const message = err.message || '';

	// Check if service bindings are missing
	if (!c.env.db || !c.env.kv) {
		return c.json(result.fail('D1/KV数据库未绑定<br/>D1/KV database not bound', 502));
	}

	if (message === `Cannot read properties of undefined (reading 'get')`
		|| message === `Cannot read properties of undefined (reading 'put')`) {
		return c.json(result.fail('KV数据库未绑定<br/>KV database not bound', 502));
	}

	if (message === `Cannot read properties of undefined (reading 'prepare')`) {
		return c.json(result.fail('D1数据库未绑定<br/>D1 database not bound', 502));
	}

	if (message.includes('D1_ERROR: no such column')) {
		return c.json(result.fail('请按照文档更新数据库<br/>Please update the database as documented', 502));
	}

	// BizError passes its message and code to the client
	if (err.name === 'BizError') {
		return c.json(result.fail(err.message, err.code));
	}

	// Other errors return generic message to avoid information leakage
	return c.json(result.fail('Internal server error', 500));
});

export default app;


