const { Appointment, Barbershop, Service, User } = require('../models/index');

exports.listar = async (req, res) => {
  try {
    let where = {};

    if (req.user.perfil === 'cliente') {
      where.cliente_id = req.user.id;
    } else if (req.user.perfil === 'barbeiro') {
      // Barbeiro vê agendamentos da sua barbearia
      const barbershopId = req.user.barbershop_id;
      if (!barbershopId) return res.json([]);
      where.barbershop_id = barbershopId;
    }
    // Admin vê todos

    const agendamentos = await Appointment.findAll({
      where,
      include: [
        { model: User, as: 'cliente', attributes: ['id', 'nome', 'email', 'telefone'] },
        { model: Barbershop, attributes: ['id', 'nome'] },
        { model: Service, attributes: ['id', 'nome', 'preco'] }
      ],
      order: [['data', 'DESC'], ['horario', 'DESC']]
    });
    res.json(agendamentos);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar agendamentos.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const { barbershop_id, service_id, data, horario } = req.body;

    if (req.user.perfil !== 'cliente') {
      return res.status(403).json({ error: 'Apenas clientes podem agendar.' });
    }

    // Verifica se o serviço pertence à barbearia
    const barbearia = await Barbershop.findByPk(barbershop_id, {
      include: [{ model: Service, where: { id: service_id } }]
    });
    if (!barbearia) {
      return res.status(400).json({ error: 'Serviço não disponível nesta barbearia.' });
    }

    const service = await Service.findByPk(service_id);

    // Verifica conflito de horário
    const conflito = await Appointment.findOne({
      where: { barbershop_id, data, horario, status: ['Confirmado', 'Pendente'] }
    });
    if (conflito) {
      return res.status(400).json({ error: 'Este horário já está reservado.' });
    }

    const agendamento = await Appointment.create({
      cliente_id: req.user.id,
      barbershop_id,
      service_id,
      data,
      horario,
      valor: service.preco,
      status: 'Pendente'
    });

    const agendamentoCompleto = await Appointment.findByPk(agendamento.id, {
      include: [
        { model: Barbershop, attributes: ['id', 'nome'] },
        { model: Service, attributes: ['id', 'nome', 'preco'] }
      ]
    });

    res.status(201).json(agendamentoCompleto);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar agendamento.' });
  }
};

exports.atualizarStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, pagamento_status, pagamento_metodo } = req.body;

    const agendamento = await Appointment.findByPk(id);
    if (!agendamento) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    // Barbeiro só pode atualizar agendamentos da sua barbearia
    if (req.user.perfil === 'barbeiro' && agendamento.barbershop_id !== req.user.barbershop_id) {
      return res.status(403).json({ error: 'Sem permissão.' });
    }

    await agendamento.update({ status, pagamento_status, pagamento_metodo });
    res.json(agendamento);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar agendamento.' });
  }
};