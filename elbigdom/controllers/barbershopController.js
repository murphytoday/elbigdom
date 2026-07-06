const { Barbershop, Service, Comment } = require('../models/index');
const { Op } = require('sequelize');

exports.listar = async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : { status: 'Ativo' }; // público só vê ativas

    const barbearias = await Barbershop.findAll({
      where,
      include: [
        { model: Service, through: { attributes: [] } }
      ]
    });
    res.json(barbearias);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar barbearias.' });
  }
};

exports.obterPorId = async (req, res) => {
  try {
    const barbearia = await Barbershop.findByPk(req.params.id, {
      include: [
        { model: Service, through: { attributes: [] } },
        { model: Comment, include: [{ model: User, as: 'autor', attributes: ['id', 'nome', 'foto'] }] }
      ]
    });
    if (!barbearia) {
      return res.status(404).json({ error: 'Barbearia não encontrada.' });
    }
    res.json(barbearia);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter barbearia.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const barbearia = await Barbershop.create(req.body);
    res.status(201).json(barbearia);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar barbearia.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    const barbearia = await Barbershop.findByPk(req.params.id);
    if (!barbearia) {
      return res.status(404).json({ error: 'Barbearia não encontrada.' });
    }
    await barbearia.update(req.body);
    res.json(barbearia);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar barbearia.' });
  }
};

exports.excluir = async (req, res) => {
  try {
    const barbearia = await Barbershop.findByPk(req.params.id);
    if (!barbearia) {
      return res.status(404).json({ error: 'Barbearia não encontrada.' });
    }
    await barbearia.destroy();
    res.json({ message: 'Barbearia excluída.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir barbearia.' });
  }
};