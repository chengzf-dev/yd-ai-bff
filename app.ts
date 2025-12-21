import 'dotenv/config';
import { addAliases } from 'module-alias';
addAliases({
  '@root': __dirname,
  '@interfaces': `${__dirname}/interface`,
  '@config': `${__dirname}/config`,
  '@middlewares': `${__dirname}/middlewares`,
});
import Koa from 'koa';
import serve from 'koa-static';
import historyApiFallback from 'koa2-connect-history-api-fallback';
import { configure, getLogger } from 'log4js';
import ErrorHandler from '@middlewares/ErrorHandler';
import { asValue, createContainer, Lifetime } from 'awilix';
import { loadControllers, scopePerRequest } from 'awilix-koa';
import render from '@koa/ejs';
import config from '@config/index';
import bodyParser from 'koa-bodyparser';

const app = new Koa();
//日志系统
const isLambda = !!process.env.LAMBDA_TASK_ROOT;
const isProduction = process.env.NODE_ENV === 'production';

if (isLambda || isProduction) {
  // Lambda 或生产环境：使用 console 输出，避免只读文件系统报错
  configure({
    appenders: { console: { type: 'console' } },
    categories: { default: { appenders: ['console'], level: 'info' } },
  });
} else {
  // 本地开发环境：使用文件日志
  configure({
    appenders: { cheese: { type: 'file', filename: `${__dirname}/logs/yd.log` } },
    categories: { default: { appenders: ['cheese'], level: 'error' } },
  });
}

const { port, viewDir, memoryFlag, staticDir } = config;
app.use(bodyParser());
//静态资源生效节点
app.use(serve(staticDir));
const container = createContainer();

container.loadModules([`${__dirname.replace(/\\/g, '/')}/services/*{.ts,.js}`], {
  formatName: 'camelCase',
  resolverOptions: {
    // 1.每次都new
    // 2.单例模式0的
    lifetime: Lifetime.SCOPED,
  },
});

app.use(scopePerRequest(container));
render(app, {
  root: viewDir,
  layout: false,
  viewExt: 'html',
  cache: memoryFlag,
  debug: false,
});
//除去api 以外的路由 全部映射回index.html 让前端路由来处理
app.use(historyApiFallback({ index: '/', whiteList: ['/api', '/fields', '/github'] }));
const logger = getLogger('cheese');
ErrorHandler.error(app, logger);
app.use(loadControllers(`${__dirname.replace(/\\/g, '/')}/routers/*{.ts,.js}`));

if (process.env.NODE_ENV !== 'development' && !isLambda) {
  //ECS EC2 本地运行listen
  app.listen(port || 3000, () => {
    console.log(`Server is running at http://localhost:${port || 3000}`);
  });
}
export default app;