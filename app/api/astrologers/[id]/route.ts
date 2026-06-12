import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const astrologer = await db.astrologer.findUnique({
      where: { id: params.id },
      include: {
        consultations: {
          include: {
            client: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            scheduledAt: 'desc',
          },
        },
      },
    });

    if (!astrologer) {
      return NextResponse.json({ error: 'Astrologer not found' }, { status: 404 });
    }

    return NextResponse.json(astrologer);
  } catch (error: any) {
    console.error('Error fetching astrologer details:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch astrologer' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { name, specialization, experience, phone, email, bio, isActive } = body;

    const existingAstro = await db.astrologer.findUnique({
      where: { id: params.id },
    });

    if (!existingAstro) {
      return NextResponse.json({ error: 'Astrologer not found' }, { status: 404 });
    }

    const updatedAstro = await db.astrologer.update({
      where: { id: params.id },
      data: {
        name: name !== undefined ? name : undefined,
        specialization: specialization !== undefined ? specialization : undefined,
        experience: experience !== undefined ? Number(experience) : undefined,
        phone: phone !== undefined ? (phone || null) : undefined,
        email: email !== undefined ? (email || null) : undefined,
        bio: bio !== undefined ? (bio || null) : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });

    return NextResponse.json(updatedAstro);
  } catch (error: any) {
    console.error('Error updating astrologer:', error);
    return NextResponse.json({ error: error.message || 'Failed to update astrologer' }, { status: 500 });
  }
}
