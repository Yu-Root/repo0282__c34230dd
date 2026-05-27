import { PrismaClient, UserRole, SessionStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const saltRounds = 10;

  console.log('Seeding database...');

  const hashedAdminPassword = await bcrypt.hash('admin123', saltRounds);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedAdminPassword,
      role: UserRole.ADMIN,
    },
  });
  console.log('Created admin user:', admin.username);

  const hashedAuditorPassword = await bcrypt.hash('auditor123', saltRounds);
  const auditor = await prisma.user.upsert({
    where: { username: 'auditor' },
    update: {},
    create: {
      username: 'auditor',
      password: hashedAuditorPassword,
      role: UserRole.AUDITOR,
    },
  });
  console.log('Created auditor user:', auditor.username);

  const hashedCandidatePassword = await bcrypt.hash('candidate123', saltRounds);
  const candidateUser = await prisma.user.upsert({
    where: { username: 'zhangsan' },
    update: {},
    create: {
      username: 'zhangsan',
      password: hashedCandidatePassword,
      role: UserRole.CANDIDATE,
    },
  });
  console.log('Created candidate user:', candidateUser.username);

  const candidate = await prisma.candidate.upsert({
    where: { userId: candidateUser.id },
    update: {},
    create: {
      userId: candidateUser.id,
      name: '张三',
      idCard: '110101199001011234',
      phone: '13800138001',
      email: 'zhangsan@example.com',
    },
  });
  console.log('Created candidate profile:', candidate.name);

  const candidateUser2 = await prisma.user.upsert({
    where: { username: 'lisi' },
    update: {},
    create: {
      username: 'lisi',
      password: hashedCandidatePassword,
      role: UserRole.CANDIDATE,
    },
  });
  console.log('Created second candidate user:', candidateUser2.username);

  await prisma.candidate.upsert({
    where: { userId: candidateUser2.id },
    update: {},
    create: {
      userId: candidateUser2.id,
      name: '李四',
      idCard: '110101199002025678',
      phone: '13800138002',
      email: 'lisi@example.com',
    },
  });

  const examDate = new Date();
  examDate.setMonth(examDate.getMonth() + 2);

  const session = await prisma.examSession.upsert({
    where: { id: 'session-2026-001' },
    update: {},
    create: {
      id: 'session-2026-001',
      name: '2026年上半年全国计算机等级考试',
      examDate: examDate,
      capacity: 100,
      description: '全国计算机等级考试（NCRE）二级考试',
      status: SessionStatus.OPEN,
      createdById: admin.id,
    },
  });
  console.log('Created exam session:', session.name);

  console.log('Seeding completed!');
  console.log('');
  console.log('Test Accounts:');
  console.log('  Admin:     admin / admin123');
  console.log('  Auditor:   auditor / auditor123');
  console.log('  Candidate: zhangsan / candidate123');
  console.log('  Candidate: lisi / candidate123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
