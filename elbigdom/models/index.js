// models/index.js
const User = require('./User');
const Barbershop = require('./Barbershop');
const Service = require('./Service');
const Appointment = require('./Appointment');
const Comment = require('./Comment');

// Barbershop -> Services
const BarbershopService = require('../config/database').define(
  'BarbershopService',
  {},
  {
    tableName: 'barbershop_services',
    timestamps: false
  }
);

Barbershop.belongsToMany(Service, {
  through: BarbershopService,
  foreignKey: 'barbershop_id'
});

Service.belongsToMany(Barbershop, {
  through: BarbershopService,
  foreignKey: 'service_id'
});

// Appointment -> User (cliente)
Appointment.belongsTo(User, {
  foreignKey: {
    name: 'cliente_id',
    allowNull: false
  },
  as: 'cliente',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

User.hasMany(Appointment, {
  foreignKey: 'cliente_id',
  as: 'appointments_cliente'
});

// Appointment -> Barbershop
Appointment.belongsTo(Barbershop, {
  foreignKey: 'barbershop_id'
});

Barbershop.hasMany(Appointment, {
  foreignKey: 'barbershop_id'
});

// Appointment -> Service
Appointment.belongsTo(Service, {
  foreignKey: 'service_id'
});

Service.hasMany(Appointment, {
  foreignKey: 'service_id'
});

// Comment -> User (autor)
Comment.belongsTo(User, {
  foreignKey: 'autor_id',
  as: 'autor'
});

User.hasMany(Comment, {
  foreignKey: 'autor_id'
});

// Comment -> Barbershop
Comment.belongsTo(Barbershop, {
  foreignKey: 'barbershop_id'
});

Barbershop.hasMany(Comment, {
  foreignKey: 'barbershop_id'
});

// User -> Barbershop
User.belongsTo(Barbershop, {
  foreignKey: 'barbershop_id',
  as: 'barbearia'
});

Barbershop.hasMany(User, {
  foreignKey: 'barbershop_id',
  as: 'barbeiros'
});

module.exports = {
  User,
  Barbershop,
  Service,
  Appointment,
  Comment,
  BarbershopService
};