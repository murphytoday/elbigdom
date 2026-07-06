const { Comment, User, Barbershop } = require('../models/index');

exports.listarPorBarbearia = async (req, res) => {
  try {
    const comentarios = await Comment.findAll({
      where: { barbershop_id: req.params.barbershopId },
      include: [{ model: User, as: 'autor', attributes: ['id', 'nome', 'foto'] }],
      order: [['created_at', 'DESC']]
    });
    res.json(comentarios);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar comentários.' });
  }
};

exports.criar = async (req, res) => {
  try {
    const { barbershop_id, texto, nota } = req.body;

    const comentario = await Comment.create({
      autor_id: req.user.id,
      barbershop_id,
      texto,
      nota
    });

    // Atualiza avaliação média da barbearia
    const stats = await Comment.findOne({
      where: { barbershop_id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('nota')), 'media'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total']
      ],
      raw: true
    });

    await Barbershop.update(
      { avaliacao_media: parseFloat(stats.media).toFixed(1), total_avaliacoes: stats.total },
      { where: { id: barbershop_id } }
    );

    const comentarioCompleto = await Comment.findByPk(comentario.id, {
      include: [{ model: User, as: 'autor', attributes: ['id', 'nome', 'foto'] }]
    });

    res.status(201).json(comentarioCompleto);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar comentário.' });
  }
};