async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('✅ Banco de dados conectado com sucesso.');

        await sequelize.sync();

        console.log('✅ Modelos sincronizados.');

        app.listen(PORT, () => {
            console.log('');
            console.log('====================================');
            console.log(`🚀 Servidor iniciado`);
            console.log(`🌐 URL: http://localhost:${PORT}`);
            console.log(`📡 API: http://localhost:${PORT}/api`);
            console.log(`❤️ Health: http://localhost:${PORT}/api/health`);
            console.log('====================================');
            console.log('');
        });

    } catch (error) {
        console.error('');
        console.error('❌ ERRO AO INICIAR O SERVIDOR');
        console.error(error);
        console.error('');
        process.exit(1);
    }
}

startServer();