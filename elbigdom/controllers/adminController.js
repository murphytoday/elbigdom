const { User, Barbershop, Service, Appointment, Comment } = require('../models/index');
const { Op, fn, col } = require('sequelize');
const sequelize = require('../config/database');

exports.dashboard = async (req, res) => {
  try {
    const totalBarbearias = await Barbershop.count();
    const totalClientes = await User.count({ where: { perfil: 'cliente' } });
    const totalAgendamentosMes = await Appointment.count({
      where: { created_at: { [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } }
    });
    const receitaMes = await Appointment.sum('valor', {
      where: {
        pagamento_status: 'Pago',
        created_at: { [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      }
    });

    // Agendamentos por dia da última semana
    const hoje = new Date();
    const seteDiasAtras = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000);
    const agendamentosPorDia = await Appointment.findAll({
      attributes: [
        [fn('DATE', col('created_at')), 'data'],
        [fn('COUNT', col('id')), 'total']
      ],
      where: { created_at: { [Op.gte]: seteDiasAtras } },
      group: [fn('DATE', col('created_at'))],
      order: [[fn('DATE', col('created_at')), 'ASC']],
      raw: true
    });

    res.json({
      totalBarbearias,
      totalClientes,
      totalAgendamentosMes,
      receitaMes: receitaMes || 0,
      agendamentosPorDia
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar dashboard.' });
  }
};

exports.listarUsuarios = async (req, res) => {
  try {
    const usuarios = await User.findAll({
      attributes: { exclude: ['senha'] },
      include: ['barbearia']
    });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar usuários.' });
  }
};