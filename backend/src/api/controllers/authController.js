const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const config = require('../../config');

const prisma = new PrismaClient();

function signToken(user) {
  return jwt.sign(
    { sub: user.user_id, displayName: `${user.first_name} ${user.last_name}` },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function safeUser(user) {
  return {
    id: user.user_id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    displayName: `${user.first_name} ${user.last_name}`,
    signupDate: user.signup_date,
  };
}

async function register(req, res) {
  const { email, password, firstName, lastName, recommenderEmail } = req.body;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return res.status(409).json({ error: '이미 사용 중인 이메일입니다.' });
  }

  let recommender_id = null;
  if (recommenderEmail) {
    const recommender = await prisma.user.findUnique({ where: { email: recommenderEmail } });
    if (recommender) recommender_id = recommender.user_id;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      password: passwordHash,
      first_name: firstName,
      last_name: lastName,
      recommender_id,
    },
  });

  await prisma.ranking.create({ data: { user_id: user.user_id } });

  const token = signToken(user);
  res.status(201).json({ token, user: safeUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }

  const token = signToken(user);
  res.json({ token, user: safeUser(user) });
}

async function getMe(req, res) {
  const user = await prisma.user.findUnique({
    where: { user_id: req.user.id },
    include: { ranking: true },
  });
  if (!user) return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });

  res.json({ ...safeUser(user), ranking: user.ranking });
}

module.exports = { register, login, getMe };
