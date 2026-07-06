const { Service, Barbershop } = require('../models/index');

exports.listar = async (req, res) => {
  try {
    const { categoria } = req.query;
    const where = categoria ? { categoria, ativo: true } : { ativo: true };
    const servicos = await Service.findAll({ where });
    res.json(servicos);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar serviços.' });
  }
};

exports.obterPorId = async (req, res) => {
  try {
    const servico = await Service.findByPk(req.params.id, {
      include: [{ model: Barbershop, through: { attributes: [] } }]
    });
    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }
    res.json(servico);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter serviço.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const servico = await Service.create(req.body);
    res.status(201).json(servico);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar serviço.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    const servico = await Service.findByPk(req.params.id);
    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }
    await servico.update(req.body);
    res.json(servico);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar serviço.' });
  }
};

exports.excluir = async (req, res) => {
  try {
    const servico = await Service.findByPk(req.params.id);
    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }
    await servico.destroy();
    res.json({ message: 'Serviço excluído.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir serviço.' });
  }
};