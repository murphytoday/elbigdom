const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Barbershop = sequelize.define('Barbershop', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nome: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  endereco: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  telefone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  imagem: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('Ativo', 'Pendente', 'Inativo'),
    defaultValue: 'Pendente'
  },
  avaliacao_media: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  total_avaliacoes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  horario_abertura: {
    type: DataTypes.TIME,
    allowNull: true
  },
  horario_fechamento: {
    type: DataTypes.TIME,
    allowNull: true
  }
}, {
  tableName: 'barbershops'
});

module.exports = Barbershop;