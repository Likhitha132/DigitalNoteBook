/**
 * AI Quiz Question Generation API Route
 * 
 * This endpoint generates quiz questions using AI based on the content
 * from selected notebook chapters. It supports multiple question types
 * and difficulty levels.
 * 
 * Expected request body:
 * - notebookId: ID of the notebook containing the content
 * - chapterIds: Array of chapter IDs to generate questions from
 * - questionCount: Number of questions to generate
 * - questionType: Type of questions (multiple-choice, short-answer, true-false, mix)
 * - difficulty: Optional difficulty level (easy, medium, hard)
 * 
 * Returns:
 * - questions: Array of generated quiz questions
 * - totalQuestions: Total number of questions generated
 * - estimatedTime: Estimated time to complete the quiz
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'short-answer' | 'true-false';
  question: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    const body = await request.json();
    const { 
      notebookId, 
      chapterIds, 
      questionCount, 
      questionType, 
      difficulty = 'medium' 
    } = body;

    // Validate required fields
    if (!notebookId || !chapterIds || !questionCount || !questionType) {
      return NextResponse.json(
        { error: 'Missing required fields: notebookId, chapterIds, questionCount, questionType' },
        { status: 400 }
      );
    }

    // Validate question count
    if (questionCount < 1 || questionCount > 50) {
      return NextResponse.json(
        { error: 'Question count must be between 1 and 50' },
        { status: 400 }
      );
    }

    // Get notebook content from selected chapters
    const notebook = await prisma.notebook.findUnique({
      where: { id: notebookId },
      include: {
        chapters: {
          where: { id: { in: chapterIds } },
          include: {
            notes: true
          }
        }
      }
    });

    if (!notebook) {
      return NextResponse.json(
        { error: 'Notebook not found' },
        { status: 404 }
      );
    }

    // Check if user has access to this notebook
    if (notebook.userId !== user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Collect all content from selected chapters
    const contentSections = [];

    for (const chapter of notebook.chapters) {
      if (chapter.notes.length > 0) {
        const chapterContent = {
          chapterTitle: chapter.title,
          notes: chapter.notes.map(note => ({
            title: note.title,
            preview: note.preview || '',
            // Add any annotation content if available
            content: note.annotations || note.preview || ''
          }))
        };
        contentSections.push(chapterContent);
      }
    }

    if (contentSections.length === 0) {
      return NextResponse.json(
        { error: 'No content found in selected chapters' },
        { status: 400 }
      );
    }

    // Generate questions using AI
    const questions = await generateQuizQuestions(
      contentSections,
      questionCount,
      questionType,
      difficulty
    );

    // Calculate estimated time (roughly 1-2 minutes per question)
    const estimatedTime = Math.ceil(questions.length * 1.5);

    return NextResponse.json({
      questions,
      totalQuestions: questions.length,
      estimatedTime,
      notebookTitle: notebook.title,
      selectedChapters: notebook.chapters.map(ch => ch.title)
    });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    console.error('Quiz generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz questions', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

async function generateQuizQuestions(
  contentSections: unknown[],
  questionCount: number,
  questionType: string,
  difficulty: string
): Promise<QuizQuestion[]> {
  
  // Prepare content for AI
  const contentText = contentSections.map(section => 
    `Chapter: ${section.chapterTitle}\n` +
    section.notes.map(note => 
      `- ${note.title}: ${note.content || note.preview}`
    ).join('\n')
  ).join('\n\n');

  // Create system prompt for question generation
  const systemPrompt = `You are an expert educator creating exam-style quiz questions. Generate ${questionCount} ${difficulty} difficulty questions based on the provided study material.

Question Types:
- multiple-choice: 4 options with 1 correct answer
- short-answer: Open-ended questions requiring 1-2 sentence responses
- true-false: Statement that is either true or false
- mix: Combination of all types

Requirements:
- Questions should test understanding, not just memorization
- Include variety in topics covered
- For multiple-choice: provide 4 plausible options
- For true-false: make statements that require critical thinking
- For short-answer: ask for explanations or applications
- Always include brief explanations for correct answers
- Focus on key concepts and practical applications

Return valid JSON array of questions with this exact format:
[
  {
    "id": "q1",
    "type": "multiple-choice",
    "question": "Question text here?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": "A",
    "explanation": "Brief explanation of why this is correct",
    "difficulty": "medium"
  }
]`;

  const userPrompt = `Study Material:\n${contentText}\n\nGenerate ${questionCount} ${questionType} questions at ${difficulty} difficulty level.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content received from AI');
    }

    // Parse the JSON response
    let questions: QuizQuestion[];
    try {
      questions = JSON.parse(content);
    } catch {
      // Parse error handled below
      // If JSON parsing fails, try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Invalid JSON format in AI response');
      }
    }

    // Validate and clean questions
    const validQuestions = questions.filter(q => 
      q.id && q.type && q.question && q.correctAnswer && q.explanation
    ).slice(0, questionCount);

    if (validQuestions.length === 0) {
      throw new Error('No valid questions generated');
    }

    return validQuestions;

  } catch (aiError) {
    console.error('AI question generation error:', aiError);
    
    // Fallback: generate sample questions based on content
    return generateFallbackQuestions(contentSections, questionCount, questionType, difficulty);
  }
}

function generateFallbackQuestions(
  contentSections: unknown[],
  questionCount: number,
  questionType: string,
  difficulty: string
): QuizQuestion[] {
  const fallbackQuestions: QuizQuestion[] = [];
  
  // Generate basic questions from content
  for (let i = 0; i < Math.min(questionCount, 3); i++) {
    const section = contentSections[i % contentSections.length];
    const note = section.notes[0];
    
    if (questionType === 'multiple-choice' || questionType === 'mix') {
      fallbackQuestions.push({
        id: `q${i + 1}`,
        type: 'multiple-choice',
        question: `What is the main concept discussed in "${note.title}"?`,
        options: [
          'Key concept A',
          'Key concept B', 
          'Key concept C',
          'Key concept D'
        ],
        correctAnswer: 'Key concept A',
        explanation: 'Based on the content provided in the study material.',
        difficulty: difficulty as 'easy' | 'medium' | 'hard'
      });
    } else if (questionType === 'true-false') {
      fallbackQuestions.push({
        id: `q${i + 1}`,
        type: 'true-false',
        question: `The topic "${note.title}" is covered in this study material.`,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'This topic is included in the selected study material.',
        difficulty: difficulty as 'easy' | 'medium' | 'hard'
      });
    } else {
      fallbackQuestions.push({
        id: `q${i + 1}`,
        type: 'short-answer',
        question: `Explain the key points about "${note.title}".`,
        correctAnswer: 'Student should explain the main concepts covered in this topic.',
        explanation: 'Answer should demonstrate understanding of the core concepts.',
        difficulty: difficulty as 'easy' | 'medium' | 'hard'
      });
    }
  }
  
  return fallbackQuestions;
}