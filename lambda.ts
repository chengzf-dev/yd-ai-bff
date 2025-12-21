import serverless from 'serverless-http';

// 动态加载 Handler，用于捕获初始化错误
export const handler = async (event: any, context: any) => {
    console.log('🚀 Lambda Handler Wrapper Started');
    console.log('🌍 Environment Variables Check:');
    console.log(`  - NODE_ENV: ${process.env.NODE_ENV}`);
    console.log(`  - DATABASE_URL provided: ${!!process.env.DATABASE_URL}`);
    if (process.env.DATABASE_URL) {
        console.log(`  - DATABASE_URL host: ${process.env.DATABASE_URL.split('@')[1]}`);
    }
    
    try {
        console.log('📦 Require App (Lazy Loading)...');
        // 动态 require app，这样如果依赖缺失，会在这里报错被捕获，而不是直接导致 Runtime.ImportModuleError
        const appModule = require('./app');
        const app = appModule.default || appModule;
        
        console.log('✅ App Loaded Successfully');
        
        const serverlessHandler = serverless(app);
        return await serverlessHandler(event, context);
        
    } catch (error: any) {
        console.error('❌ Critical Error during module load:', error);
        
        // 返回一个 HTTP 响应，方便调试
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: 'Internal Server Error (Module Load Failed)',
                errorType: error.name,
                errorMessage: error.message,
                stack: error.stack,
                env: {
                    LAMBDA_TASK_ROOT: process.env.LAMBDA_TASK_ROOT,
                    NODE_PATH: process.env.NODE_PATH
                }
            })
        };
    }
};