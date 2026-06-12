import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.consultation.deleteMany();
  await prisma.client.deleteMany();
  await prisma.astrologer.deleteMany();

  console.log('Seeding astrologers...');
  const astrologersData = [
    {
      name: 'Pandit Ramesh Joshi',
      specialization: 'Vedic',
      experience: 18,
      phone: '+91 98100 12345',
      email: 'ramesh@astrodesk.in',
      bio: 'Senior Vedic astrologer with expertise in birth chart analysis and muhurta calculations.',
      isActive: true,
    },
    {
      name: 'Dr. Kavya Menon',
      specialization: 'KP System',
      experience: 11,
      phone: '+91 98200 23456',
      email: 'kavya@astrodesk.in',
      bio: 'KP System specialist focused on prashna and event timing. Known for precise predictions.',
      isActive: true,
    },
    {
      name: 'Sunita Agarwal',
      specialization: 'Numerology',
      experience: 7,
      phone: '+91 98300 34567',
      email: 'sunita@astrodesk.in',
      bio: 'Numerologist and Tarot reader. Handles remedial sessions and gemstone consultations.',
      isActive: true,
    },
    {
      name: 'Vikram Sinha',
      specialization: 'Vastu',
      experience: 14,
      phone: '+91 98400 45678',
      email: 'vikram@astrodesk.in',
      bio: 'Vastu Shastra consultant. Works with residential and commercial properties.',
      isActive: false,
    },
  ];

  const astrologerInstances = [];
  for (const astro of astrologersData) {
    const instance = await prisma.astrologer.create({ data: astro });
    astrologerInstances.push(instance);
  }

  const ramesh = astrologerInstances.find(a => a.name.includes('Ramesh'))!;
  const kavya = astrologerInstances.find(a => a.name.includes('Kavya'))!;
  const sunita = astrologerInstances.find(a => a.name.includes('Sunita'))!;

  console.log('Seeding clients...');
  const clientsData = [
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      dateOfBirth: new Date('1990-04-15T08:30:00Z'),
      birthPlace: 'Delhi, India',
      zodiacSign: 'Aries',
      occupation: 'Software Engineer',
      notes: 'Consulted for career growth and timing for job change.',
      tags: JSON.stringify(['vip', 'repeat']),
    },
    {
      name: 'Ishaan Patel',
      email: 'ishaan.patel@example.com',
      phone: '+91 87654 32109',
      dateOfBirth: new Date('1985-05-10T14:45:00Z'),
      birthPlace: 'Ahmedabad, India',
      zodiacSign: 'Taurus',
      occupation: 'Business Owner',
      notes: 'Interested in business expansion and financial stability.',
      tags: JSON.stringify(['vip']),
    },
    {
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      phone: '+91 76543 21098',
      dateOfBirth: new Date('1995-06-21T11:15:00Z'),
      birthPlace: 'Chennai, India',
      zodiacSign: 'Gemini',
      occupation: 'Marketing Manager',
      notes: 'Consulted about personal relationships and higher education opportunities.',
      tags: JSON.stringify(['repeat']),
    },
    {
      name: 'Riya Sen',
      email: 'riya.sen@example.com',
      phone: '+91 65432 10987',
      dateOfBirth: new Date('1992-07-12T23:30:00Z'),
      birthPlace: 'Kolkata, India',
      zodiacSign: 'Cancer',
      notes: 'Highly sensitive, consulted regarding health issues and family harmony.',
      tags: JSON.stringify([]),
    },
    {
      name: 'Kabir Malhotra',
      email: 'kabir.m@example.com',
      phone: '+91 99887 76655',
      dateOfBirth: new Date('1988-08-20T05:10:00Z'),
      birthPlace: 'Mumbai, India',
      zodiacSign: 'Leo',
      occupation: 'Film Producer',
      notes: 'Consults before launching new projects. Prefers Muhurta timings.',
      tags: JSON.stringify(['vip', 'repeat']),
    },
    {
      name: 'Diya Joshi',
      email: 'diya.j@example.com',
      phone: '+91 88776 65544',
      dateOfBirth: new Date('1998-09-05T09:00:00Z'),
      birthPlace: 'Pune, India',
      zodiacSign: 'Virgo',
      occupation: 'Data Analyst',
      notes: 'Detail-oriented. Focuses on daily routines and health remedies.',
      tags: JSON.stringify([]),
    },
    {
      name: 'Arjun Verma',
      email: 'arjun.v@example.com',
      phone: '+91 77665 54433',
      dateOfBirth: new Date('1991-10-18T17:20:00Z'),
      birthPlace: 'Lucknow, India',
      zodiacSign: 'Libra',
      occupation: 'Architect',
      notes: 'Consults for balance in partnership and relationship disputes.',
      tags: JSON.stringify(['repeat']),
    },
    {
      name: 'Meera Deshmukh',
      email: 'meera.d@example.com',
      phone: '+91 66554 43322',
      dateOfBirth: new Date('1983-11-04T02:40:00Z'),
      birthPlace: 'Nagpur, India',
      zodiacSign: 'Scorpio',
      occupation: 'Doctor',
      notes: 'Interested in spiritual growth, occult learning, and inheritance issues.',
      tags: JSON.stringify(['vip']),
    },
    {
      name: 'Ranveer Singh',
      email: 'ranveer.s@example.com',
      phone: '+91 95555 44433',
      dateOfBirth: new Date('1993-12-15T13:00:00Z'),
      birthPlace: 'Jaipur, India',
      zodiacSign: 'Sagittarius',
      occupation: 'Travel Vlogger',
      notes: 'Consulted on foreign travel prospects, visa approvals, and publication.',
      tags: JSON.stringify([]),
    },
    {
      name: 'Aditi Rao',
      email: 'aditi.rao@example.com',
      phone: '+91 85555 33322',
      dateOfBirth: new Date('1994-01-08T07:15:00Z'),
      birthPlace: 'Hyderabad, India',
      zodiacSign: 'Capricorn',
      occupation: 'Corporate Lawyer',
      notes: 'Consulted for career milestone timing, litigation success, and investments.',
      tags: JSON.stringify(['repeat']),
    },
    {
      name: 'Devansh Hegde',
      email: 'devansh.h@example.com',
      phone: '+91 75555 22211',
      dateOfBirth: new Date('1987-02-14T19:50:00Z'),
      birthPlace: 'Bengaluru, India',
      zodiacSign: 'Aquarius',
      occupation: 'AI Researcher',
      notes: 'Very analytical. Interested in planetary alignments regarding research publishing.',
      tags: JSON.stringify([]),
    },
    {
      name: 'Kriti Nair',
      email: 'kriti.nair@example.com',
      phone: '+91 94444 33322',
      dateOfBirth: new Date('1996-03-03T10:45:00Z'),
      birthPlace: 'Trivandrum, India',
      zodiacSign: 'Pisces',
      occupation: 'Classical Dancer',
      notes: 'Extremely spiritual. Seeks advice on mental peace, yoga, and meditation path.',
      tags: JSON.stringify(['repeat']),
    },
  ];

  const clientInstances = [];
  for (const clientData of clientsData) {
    const instance = await prisma.client.create({ data: clientData });
    clientInstances.push(instance);
  }

  const consultationTypes = ['birth-chart', 'yearly', 'muhurta', 'prashna', 'remedial'];
  const sessionNotesPool = [
    'Reviewed transit of Saturn over natal moon. Recommended fasting on Saturdays.',
    'Detailed analysis of the 10th house lord position. Suggested yellow sapphire for career growth.',
    'Muhurta chosen for new business launch. Specified exact time window between 9:15 AM and 10:00 AM.',
    'Prashna chart analyzed for question on lost property. Indications point to recovery within 3 weeks.',
    'Remedial measures discussed for Jupiter dasha. Suggested donating sweets at a local orphanage.',
    'Reviewed marital compatibility chart. Recommended chanting Vishnu Sahasranama daily.',
    'Analyzed health indicators in the 6th house. Recommended dietary adjustments and Surya Namaskar.',
    'Discussed foreign travel prospects. Astrological indicators show high likelihood of travel next month.',
  ];

  const remediesPool = [
    'Wear a natural yellow sapphire of 5 carats in a gold ring on the index finger.',
    'Chant Rahu Beej Mantra 108 times every evening after sunset.',
    'Offer water to the Sun daily in the morning and chant Surya Gayatri.',
    'Keep a copper vessel filled with water at your bedside and pour it on a plants roots next morning.',
    'Donate green moong dal on Wednesdays to a temple or charity.',
    'Observe fast on Thursdays and avoid salt during the day.',
  ];

  console.log('Seeding consultations...');
  let totalConsultations = 0;

  // Function to assign astrologer based on target distribution
  // Ramesh: 40%, Kavya: 35%, Sunita: 25%, Vikram: 0%
  const getAssignedAstrologer = () => {
    const rand = Math.random();
    if (rand < 0.40) return ramesh;
    if (rand < 0.75) return kavya;
    return sunita;
  };

  // 1. First, seed past completed/cancelled consultations across the last 6 months (Jan-Jun 2026)
  // Let's seed around 40 completed consultations
  const basePastDate = new Date('2026-01-01T09:00:00Z');
  
  for (let i = 0; i < 40; i++) {
    const client = clientInstances[i % clientInstances.length];
    const astrologer = getAssignedAstrologer();
    
    // Spread dates over ~160 days
    const scheduledAt = new Date(basePastDate.getTime() + i * 4 * 24 * 60 * 60 * 1000);
    scheduledAt.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0);

    const type = consultationTypes[Math.floor(Math.random() * consultationTypes.length)];
    const amount = Math.floor(Math.random() * 10) * 500 + 500; // 500 to 5000 INR
    const paid = Math.random() > 0.15; // 85% paid
    const status = Math.random() > 0.08 ? 'completed' : 'cancelled';

    const sessionNotes = status === 'completed' ? sessionNotesPool[Math.floor(Math.random() * sessionNotesPool.length)] : null;
    const remedies = status === 'completed' && Math.random() > 0.3 ? remediesPool[Math.floor(Math.random() * remediesPool.length)] : null;

    await prisma.consultation.create({
      data: {
        clientId: client.id,
        astrologerId: astrologer.id,
        type,
        status,
        scheduledAt,
        durationMinutes: Math.random() > 0.5 ? 60 : 45,
        amount,
        paid,
        sessionNotes,
        remedies,
      },
    });
    totalConsultations++;
  }

  // 2. Seed at least 6 future-dated scheduled consultations (Upcoming Panel check)
  const futureDates = [1, 3, 5, 7, 9, 12];
  const futureClients = [
    clientInstances[0], // Aarav
    clientInstances[3], // Riya
    clientInstances[4], // Kabir
    clientInstances[7], // Meera
    clientInstances[11], // Kriti
    clientInstances[1], // Ishaan
  ];
  const futureAstrologers = [ramesh, kavya, sunita, ramesh, kavya, ramesh];
  const futureTypes = ['birth-chart', 'yearly', 'prashna', 'muhurta', 'remedial', 'yearly'];

  for (let i = 0; i < 6; i++) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() + futureDates[i]);
    scheduledAt.setHours(10 + (i % 3), 0, 0, 0); // 10:00 AM, 11:00 AM, etc.

    await prisma.consultation.create({
      data: {
        clientId: futureClients[i].id,
        astrologerId: futureAstrologers[i].id,
        type: futureTypes[i],
        status: 'scheduled',
        scheduledAt,
        durationMinutes: 60,
        amount: 1500 + (i * 500),
        paid: false,
      },
    });
    totalConsultations++;
  }

  // 3. Seed at least 3 consultations with paid: false and status: "completed" (for Unpaid Action Center card)
  const unpaidClients = [clientInstances[2], clientInstances[5], clientInstances[8]];
  for (let i = 0; i < 3; i++) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() - (5 + i * 5)); // 5, 10, 15 days ago

    await prisma.consultation.create({
      data: {
        clientId: unpaidClients[i].id,
        astrologerId: getAssignedAstrologer().id,
        type: 'remedial',
        status: 'completed',
        scheduledAt,
        durationMinutes: 45,
        amount: 2000,
        paid: false,
        sessionNotes: 'Completed remedial session. Client promised to send money online.',
      },
    });
    totalConsultations++;
  }

  // 4. Seed at least 2 clients with followUpDate in the past (for Overdue Action Center card)
  // Let's modify or create 2 completed consultations in the past with followUpDate set to past dates
  const overdueClients = [clientInstances[6], clientInstances[9]];
  for (let i = 0; i < 2; i++) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() - 40); // 40 days ago
    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() - (10 + i * 5)); // 10, 15 days ago

    await prisma.consultation.create({
      data: {
        clientId: overdueClients[i].id,
        astrologerId: getAssignedAstrologer().id,
        type: 'yearly',
        status: 'completed',
        scheduledAt,
        durationMinutes: 60,
        amount: 3000,
        paid: true,
        sessionNotes: 'Yearly reading completed. Asked client to report back.',
        followUpDate,
      },
    });
    totalConsultations++;
  }

  // 5. Seed at least 2 consultations with status: "cancelled" in the last 30 days (for No-show Action Center card)
  const cancelledClients = [clientInstances[10], clientInstances[7]];
  for (let i = 0; i < 2; i++) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() - (12 + i * 6)); // 12, 18 days ago

    await prisma.consultation.create({
      data: {
        clientId: cancelledClients[i].id,
        astrologerId: getAssignedAstrologer().id,
        type: 'birth-chart',
        status: 'cancelled',
        scheduledAt,
        durationMinutes: 60,
        amount: 1200,
        paid: false,
      },
    });
    totalConsultations++;
  }

  console.log(`Seeding complete. Seeded 4 astrologers, 12 clients, and ${totalConsultations} consultations total.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
