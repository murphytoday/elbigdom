-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS el_bigdom CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE el_bigdom;

-- Tabelas (criadas automaticamente pelo Sequelize, mas aqui como referência)
-- Este script é opcional; o Sequelize cria as tabelas ao iniciar

CREATE TABLE IF NOT EXISTS barbershops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  endereco VARCHAR(255),
  telefone VARCHAR(20),
  descricao TEXT,
  imagem VARCHAR(255),
  status ENUM('Ativo', 'Pendente', 'Inativo') DEFAULT 'Pendente',
  avaliacao_media FLOAT DEFAULT 0,
  total_avaliacoes INT DEFAULT 0,
  horario_abertura TIME,
  horario_fechamento TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  telefone VARCHAR(20),
  foto VARCHAR(255),
  perfil ENUM('cliente', 'barbeiro', 'admin') DEFAULT 'cliente',
  barbershop_id INT,
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (barbershop_id) REFERENCES barbershops(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  descricao TEXT,
  categoria ENUM('cabelo', 'barba', 'estetica', 'combo') NOT NULL,
  duracao_minutos INT NOT NULL DEFAULT 30,
  preco DECIMAL(10,2) NOT NULL DEFAULT 0,
  imagem VARCHAR(255),
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS barbershop_services (
  barbershop_id INT NOT NULL,
  service_id INT NOT NULL,
  PRIMARY KEY (barbershop_id, service_id),
  FOREIGN KEY (barbershop_id) REFERENCES barbershops(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  barbershop_id INT NOT NULL,
  service_id INT NOT NULL,
  data DATE NOT NULL,
  horario TIME NOT NULL,
  status ENUM('Confirmado', 'Pendente', 'Cancelado', 'Concluído') DEFAULT 'Pendente',
  valor DECIMAL(10,2) NOT NULL DEFAULT 0,
  pagamento_status ENUM('Pendente', 'Pago', 'Cancelado') DEFAULT 'Pendente',
  pagamento_metodo ENUM('Cartão de Crédito', 'Boleto Bancário', 'PIX'),
  observacao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (barbershop_id) REFERENCES barbershops(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  autor_id INT NOT NULL,
  barbershop_id INT NOT NULL,
  texto TEXT NOT NULL,
  nota INT NOT NULL DEFAULT 5 CHECK (nota >= 1 AND nota <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (autor_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (barbershop_id) REFERENCES barbershops(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Dados iniciais de exemplo
INSERT INTO barbershops (nome, endereco, telefone, status) VALUES
('Navalha de Ouro', 'Centro', '(63) 3333-1111', 'Ativo'),
('Barbearia Ribeiro', 'Jardim América', '(63) 3333-2222', 'Ativo'),
('Cortes & Cia Elite', 'Norte', '(63) 3333-3333', 'Pendente');

INSERT INTO services (nome, categoria, duracao_minutos, preco) VALUES
('Corte de Cabelo', 'cabelo', 45, 50.00),
('Barboterapia', 'barba', 50, 40.00),
('Combo Completo', 'combo', 90, 80.00),
('Design de Sobrancelha', 'estetica', 20, 25.00),
('Pigmentação de Barba', 'barba', 30, 35.00),
('Hidratação Capilar', 'estetica', 40, 45.00);

-- Associa serviços às barbearias
INSERT INTO barbershop_services (barbershop_id, service_id) VALUES
(1,1), (1,2), (1,5),
(2,3), (2,4),
(3,6);