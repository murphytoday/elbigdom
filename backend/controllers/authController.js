const jwt = require('jsonwebtoken');
const { User } = require('../models/index');

exports.registrar = async (req, res) => {
  try {
    const { nome, email, senha, telefone, perfil } = req.body;

    const userExistente = await User.findOne({ where: { email } });
    if (userExistente) {
      return res.status(400).json({ error: 'E-mail já cadastrado.' });
    }

    const user = await User.create({
      nome,
      email,
      senha,
      telefone,
      perfil: perfil || 'cliente'
    });

    const token = gerarToken(user);

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso!',
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        perfil: user.perfil
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao cadastrar usuário.', details: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    const senhaValida = await user.validarSenha(senha);
    if (!senhaValida) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    if (!user.ativo) {
      return res.status(403).json({ error: 'Conta desativada.' });
    }

    const token = gerarToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        perfil: user.perfil
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao fazer login.', details: error.message });
  }
};

exports.perfil = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['senha'] },
      include: ['barbearia']
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter perfil.' });
  }
};

exports.atualizarPerfil = async (req, res) => {
  try {
    const { nome, telefone, foto, senhaAtual, novaSenha } = req.body;

    const user = await User.findByPk(req.user.id);

    if (senhaAtual && novaSenha) {
      const senhaValida = await user.validarSenha(senhaAtual);
      if (!senhaValida) {
        return res.status(400).json({ error: 'Senha atual incorreta.' });
      }
      user.senha = novaSenha;
    }

    await user.update({
      nome: nome || user.nome,
      telefone: telefone || user.telefone,
      foto: foto || user.foto
    });

    res.json({ message: 'Perfil atualizado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar perfil.' });
  }
};

function gerarToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, perfil: user.perfil },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}