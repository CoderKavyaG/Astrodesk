import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.consultation.deleteMany();
  await prisma.client.deleteMany();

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

  const consultationTypes = ['birth-chart', 'yearly', 'muhurta', 'prashna', 'remedial'];
  const statuses = ['completed', 'scheduled', 'cancelled'];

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

  // Base date around 6 months ago to spread consultations
  const baseDate = new Date();
  baseDate.setMonth(baseDate.getMonth() - 6);

  console.log('Seeding consultations...');
  for (const clientData of clientsData) {
    const client = await prisma.client.create({ data: clientData });

    // 3 to 5 consultations per client
    const numConsultations = Math.floor(Math.random() * 3) + 3;

    for (let i = 0; i < numConsultations; i++) {
      // Calculate a progressive date
      const scheduledAt = new Date(baseDate);
      scheduledAt.setDate(scheduledAt.getDate() + Math.floor(Math.random() * 180));
      // Random hour between 9 AM and 6 PM
      scheduledAt.setHours(9 + Math.floor(Math.random() * 9), 0, 0, 0);

      // Determine status based on relation to current time (Jun 12, 2026)
      const now = new Date();
      let status = 'completed';
      if (scheduledAt > now) {
        status = Math.random() > 0.15 ? 'scheduled' : 'cancelled';
      } else {
        status = Math.random() > 0.1 ? 'completed' : 'cancelled';
      }

      const type = consultationTypes[Math.floor(Math.random() * consultationTypes.length)];
      const amount = Math.floor(Math.random() * 10) * 500 + 500; // 500, 1000, ..., 5000
      const paid = status === 'completed' ? true : Math.random() > 0.5;

      const sessionNotes = status !== 'scheduled' ? sessionNotesPool[Math.floor(Math.random() * sessionNotesPool.length)] : null;
      const remedies = status === 'completed' && Math.random() > 0.3 ? remediesPool[Math.floor(Math.random() * remediesPool.length)] : null;

      const followUpDate = status === 'completed' && Math.random() > 0.5
        ? new Date(scheduledAt.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days later
        : null;

      await prisma.consultation.create({
        data: {
          clientId: client.id,
          type,
          status,
          scheduledAt,
          durationMinutes: Math.random() > 0.5 ? 60 : 45,
          amount,
          paid,
          sessionNotes,
          remedies,
          followUpDate,
        },
      });
    }
  }

  console.log('Seeding complete successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
