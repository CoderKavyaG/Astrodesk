import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const astrologers = await db.astrologer.findMany({
      include: {
        consultations: {
          select: {
            amount: true,
            paid: true,
            status: true,
          },
        },
        _count: {
          select: { consultations: true },
        },
      },
      orderBy: {
        experience: 'desc',
      },
    });

    const result = astrologers.map((astro) => {
      const completedPaidSessions = astro.consultations.filter((c) => c.paid && c.status === 'completed');
      const totalRevenue = completedPaidSessions.reduce((acc, c) => acc + (c.amount || 0), 0);

      const totalSessions = astro._count.consultations;
      const avgPerSession = totalSessions > 0 ? Math.round(totalRevenue / totalSessions) : 0;

      const completedCount = astro.consultations.filter((c) => c.status === 'completed').length;
      const cancelledCount = astro.consultations.filter((c) => c.status === 'cancelled').length;
      const divisor = completedCount + cancelledCount;
      const completionRate = divisor > 0 ? Math.round((completedCount / divisor) * 100) : 100;

      return {
        id: astro.id,
        name: astro.name,
        specialization: astro.specialization,
        experience: astro.experience,
        phone: astro.phone,
        email: astro.email,
        bio: astro.bio,
        isActive: astro.isActive,
        joinedAt: astro.joinedAt,
        _count: astro._count,
        totalRevenue,
        avgPerSession,
        completionRate,
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error fetching astrologers:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch astrologers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, specialization, experience, phone, email, bio } = body;

    if (!name || !specialization || experience === undefined) {
      return NextResponse.json({ error: 'name, specialization, and experience are required fields' }, { status: 400 });
    }

    const astrologer = await db.astrologer.create({
      data: {
        name,
        specialization,
        experience: Number(experience),
        phone: phone || null,
        email: email || null,
        bio: bio || null,
        isActive: true,
      },
    });

    return NextResponse.json(astrologer, { status: 201 });
  } catch (error: any) {
    console.error('Error creating astrologer:', error);
    return NextResponse.json({ error: error.message || 'Failed to create astrologer' }, { status: 500 });
  }
}
