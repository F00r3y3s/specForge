import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/db/prisma';
import DOMPurify from 'isomorphic-dompurify';
import { auditLog } from "@/lib/security/audit";
import { moderateContent } from "@/lib/ai/moderation";
import { issueStrike } from "@/lib/security/strikes";

// Cursor-based fetching for optimized polling
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const solutionId = (await params).id;
    const url = new URL(req.url);
    const after = url.searchParams.get('after');

    // Verify user owns either the solution or the problem it's attached to
    const solution = await prisma.solution.findUnique({
      where: { id: solutionId },
      include: { problem: true }
    });

    if (!solution || (solution.authorId !== session.user.id && solution.problem.authorId !== session.user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const messages = await prisma.solutionInquiry.findMany({
      where: { solutionId },
      ...(after ? { cursor: { id: after }, skip: 1 } : {}),
      orderBy: { createdAt: 'asc' },
      take: 50
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Error fetching inquiries:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const solutionId = (await params).id;
    const { message } = await req.json();
    
    if (!message) return NextResponse.json({ error: 'Message is required' }, { status: 400 });

    const solution = await prisma.solution.findUnique({
      where: { id: solutionId },
      include: { problem: true }
    });

    if (!solution || (solution.authorId !== session.user.id && solution.problem.authorId !== session.user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = DOMPurify.sanitize(message);

    // Synchronous Moderation block
    const moderationResult = await moderateContent(body, session.user.id, "INQUIRY");
    if (moderationResult.flagged) {
      await issueStrike(session.user.id, "INQUIRY", "PRE-PUBLISH-BLOCK", moderationResult.flagCategories);
      return NextResponse.json({ error: `Message blocked: ${moderationResult.flagCategories.join(', ')}` }, { status: 400 });
    }

    const inquiry = await prisma.solutionInquiry.create({
      data: {
        message: body,
        solutionId,
        senderId: session.user.id
      }
    });

    // If this is the first inquiry message, automatically update the parent state to track that an inquiry started
    if (solution.status === 'PROPOSED') {
        await prisma.solution.update({
            where: { id: solutionId },
            data: { status: 'INQUIRING' }
        });
        
        await auditLog({
            action: 'INQUIRY_STARTED',
            userId: session.user.id,
            targetType: 'SOLUTION',
            targetId: solutionId
        });
    }

    return NextResponse.json({ inquiry });
  } catch (error) {
    console.error('Error posting inquiry:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
