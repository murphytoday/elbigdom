const express = require('express');
const { Sequelize } = require('sequelize');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// CONFIGURAÇÃO DO BANCO DE DADOS (ajuste conforme necessário)
// ============================================

const sequelize = require('./config/database');
const sequelize = new Sequelize('el_bigdom', 'root', '92645234', {
  host: 'localhost',
  dialect: 'mysql',   // 'mysql', 'sqlite', 'mssql' etc.
  logging: false,        // para desabilitar logs SQL
});

// (Opcional) Configurar middlewares do Express, rotas, etc.
// app.use(express.json());
// app.use('/api', ...);

// ============================================
// FUNÇÃO DE INICIALIZAÇÃO
// ============================================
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

// Inicia o servidor
startServer();