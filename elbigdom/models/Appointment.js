const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  data: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  horario: {
    type: DataTypes.TIME,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Confirmado', 'Pendente', 'Cancelado', 'Concluído'),
    defaultValue: 'Pendente'
  },
  valor: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  pagamento_status: {
    type: DataTypes.ENUM('Pendente', 'Pago', 'Cancelado'),
    defaultValue: 'Pendente'
  },
  pagamento_metodo: {
    type: DataTypes.ENUM('Cartão de Crédito', 'Boleto Bancário', 'PIX'),
    allowNull: true
  },
  observacao: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'appointments'
});

module.exports = Appointment;