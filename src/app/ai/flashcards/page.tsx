'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  chapter: string;
  isFlipped: boolean;
  userKnows?: boolean;
}

function FlashcardsContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notebooks } = useNotebooks();

  // Get parameters from URL
  const notebookId = searchParams.get('notebookId');
  const chapters = searchParams.get('chapters')?.split(',') || [];
  const count = parseInt(searchParams.get('count') || '20');
  const mode = searchParams.get('mode') || 'word';

  // State management
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCards, setCompletedCards] = useState(0);
  const [knownCards, setKnownCards] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);

  // Touch/swipe handling
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Generate flashcards when component mounts
  useEffect(() => {
    if (notebookId && chapters.length > 0) {
      generateFlashcards();
    }
  }, [notebookId, chapters]);

  if (loading || !user) return null;

  const generateFlashcards = async () => {
    setIsLoading(true);
    
    try {
      // Get the notebook and selected chapters
      const notebook = notebooks.find(n => n.id === notebookId);
      if (!notebook) {
        console.error('Notebook not found');
        return;
      }

      const selectedChapters = notebook.chapters.filter(c => chapters.includes(c.id));
      
      // Generate AI flashcards based on chapter content
      const generatedCards = await generateAIFlashcards(selectedChapters, count, mode);
      
      setFlashcards(generatedCards);
    } catch (error) {
      console.error('Error generating flashcards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIFlashcards = async (selectedChapters: any[], requestedCount: number, displayMode: string): Promise<Flashcard[]> => {
    // For now, generate realistic sample flashcards based on chapter content
    // In a real implementation, this would call the AI API
    const cards: Flashcard[] = [];
    
    for (const chapter of selectedChapters) {
      const chapterCards = generateChapterFlashcards(chapter, Math.ceil(requestedCount / selectedChapters.length), displayMode);
      cards.push(...chapterCards);
    }
    
    // Shuffle and limit to requested count
    const shuffled = cards.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, requestedCount);
  };

  const generateChapterFlashcards = (chapter: any, cardCount: number, displayMode: string): Flashcard[] => {
    const cards: Flashcard[] = [];
    const chapterTitle = chapter.title.toLowerCase();
    
    // Generate context-appropriate flashcards
    if (chapterTitle.includes('cell') || chapterTitle.includes('biology')) {
      const biologyTerms = [
        { term: 'Photosynthesis', definition: 'The process by which plants convert light energy into chemical energy (glucose)' },
        { term: 'Mitochondria', definition: 'The powerhouse of the cell, responsible for producing ATP through cellular respiration' },
        { term: 'DNA', definition: 'Deoxyribonucleic acid, the molecule that contains genetic instructions for life' },
        { term: 'Osmosis', definition: 'The movement of water molecules through a selectively permeable membrane' },
        { term: 'Enzyme', definition: 'A protein that catalyzes biochemical reactions by lowering activation energy' },
        { term: 'Ribosome', definition: 'Cellular structure responsible for protein synthesis' },
        { term: 'Chloroplast', definition: 'Organelle in plant cells where photosynthesis occurs' },
        { term: 'Nucleus', definition: 'Control center of the cell containing DNA and regulating gene expression' }
      ];
      
      for (let i = 0; i < Math.min(cardCount, biologyTerms.length); i++) {
        const term = biologyTerms[i];
        cards.push({
          id: `${chapter.id}-${i}`,
          question: displayMode === 'word' ? term.term : term.definition,
          answer: displayMode === 'word' ? term.definition : term.term,
          chapter: chapter.title,
          isFlipped: false
        });
      }
    } else if (chapterTitle.includes('physics') || chapterTitle.includes('motion')) {
      const physicsTerms = [
        { term: 'Velocity', definition: 'The rate of change of displacement with respect to time' },
        { term: 'Acceleration', definition: 'The rate of change of velocity with respect to time' },
        { term: 'Force', definition: 'A push or pull that can cause an object to accelerate' },
        { term: 'Momentum', definition: 'The product of an object\'s mass and velocity' },
        { term: 'Kinetic Energy', definition: 'Energy possessed by an object due to its motion' },
        { term: 'Potential Energy', definition: 'Stored energy based on position or configuration' },
        { term: 'Friction', definition: 'A force that opposes the relative motion of two surfaces' },
        { term: 'Gravity', definition: 'The force of attraction between objects with mass' }
      ];
      
      for (let i = 0; i < Math.min(cardCount, physicsTerms.length); i++) {
        const term = physicsTerms[i];
        cards.push({
          id: `${chapter.id}-${i}`,
          question: displayMode === 'word' ? term.term : term.definition,
          answer: displayMode === 'word' ? term.definition : term.term,
          chapter: chapter.title,
          isFlipped: false
        });
      }
    } else {
      // Generic study terms
      const genericTerms = [
        { term: 'Analysis', definition: 'The detailed examination of elements or structure' },
        { term: 'Synthesis', definition: 'The combination of ideas to form a coherent whole' },
        { term: 'Hypothesis', definition: 'A proposed explanation for a phenomenon' },
        { term: 'Variable', definition: 'A factor that can change in an experiment' },
        { term: 'Control', definition: 'The standard against which comparisons are made' },
        { term: 'Data', definition: 'Facts and statistics collected for analysis' }
      ];
      
      for (let i = 0; i < Math.min(cardCount, genericTerms.length); i++) {
        const term = genericTerms[i];
        cards.push({
          id: `${chapter.id}-${i}`,
          question: displayMode === 'word' ? term.term : term.definition,
          answer: displayMode === 'word' ? term.definition : term.term,
          chapter: chapter.title,
          isFlipped: false
        });
      }
    }
    
    return cards;
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleKnow = () => {
    const currentCard = flashcards[currentIndex];
    if (currentCard && currentCard.userKnows === undefined) {
      setKnownCards(prev => prev + 1);
      setCompletedCards(prev => prev + 1);
      
      // Update the card
      const updatedCards = [...flashcards];
      updatedCards[currentIndex] = { ...currentCard, userKnows: true };
      setFlashcards(updatedCards);
      
      // Reset flip state when answered
      setIsFlipped(false);
      
      // Check if all cards are completed
      const allAnswered = updatedCards.every(card => card.userKnows !== undefined);
      if (allAnswered) {
        setTimeout(() => {
          setShowCompletion(true);
        }, 1000);
      }
    }
  };

  const handleDontKnow = () => {
    const currentCard = flashcards[currentIndex];
    if (currentCard && currentCard.userKnows === undefined) {
      setCompletedCards(prev => prev + 1);
      
      // Update the card
      const updatedCards = [...flashcards];
      updatedCards[currentIndex] = { ...currentCard, userKnows: false };
      setFlashcards(updatedCards);
      
      // Reset flip state when answered
      setIsFlipped(false);
      
      // Check if all cards are completed
      const allAnswered = updatedCards.every(card => card.userKnows !== undefined);
      if (allAnswered) {
        setTimeout(() => {
          setShowCompletion(true);
        }, 1000);
      }
    }
  };

  const moveToNext = () => {
    setIsFlipped(false);
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Show completion screen
      setShowCompletion(true);
    }
  };

  const moveToPrevious = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // Touch event handlers for swipe navigation
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && currentIndex < flashcards.length - 1) {
      moveToNext();
    }
    if (isRightSwipe && currentIndex > 0) {
      moveToPrevious();
    }
  };

  // Separate handler for card flipping (tap/click)
  const handleCardFlip = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setIsFlipped(!isFlipped);
  };

  const currentCard = flashcards[currentIndex];
  
  // Enhanced progress calculation - shows completion of marked cards
  const markedCards = flashcards.filter(card => card.userKnows !== undefined).length;
  const progress = flashcards.length > 0 ? (markedCards / flashcards.length) * 100 : 0;
  
  // Navigation state
  const isFirstCard = currentIndex === 0;
  const isLastCard = currentIndex === flashcards.length - 1;
  const hasAnswered = currentCard && currentCard.userKnows !== undefined;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900 mx-auto mb-4"></div>
          <p className="text-neutral-600">Generating flashcards...</p>
        </div>
      </div>
    );
  }

  if (showCompletion) {
    const accuracy = flashcards.length > 0 ? (knownCards / flashcards.length) * 100 : 0;
    
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-check text-green-600 text-2xl"></i>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">Great job!</h2>
          <p className="text-neutral-600 mb-6">You completed all {flashcards.length} flashcards</p>
          
          <div className="bg-neutral-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-neutral-600">Known</span>
              <span className="text-sm font-medium text-green-600">{knownCards} cards</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-neutral-600">Need Review</span>
              <span className="text-sm font-medium text-orange-600">{flashcards.length - knownCards} cards</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-neutral-600">Accuracy</span>
              <span className="text-sm font-medium text-neutral-900">{accuracy.toFixed(0)}%</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => {
                setCurrentIndex(0);
                setCompletedCards(0);
                setKnownCards(0);
                setShowCompletion(false);
                setIsFlipped(false);
                // Reset user responses
                const resetCards = flashcards.map(card => ({ ...card, userKnows: undefined }));
                setFlashcards(resetCards);
              }}
              className="w-full bg-neutral-900 text-white py-3 px-6 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Study Again
            </button>
            <button
              onClick={() => router.push('/ai-tools')}
              className="w-full bg-neutral-100 text-neutral-700 py-3 px-6 rounded-lg hover:bg-neutral-200 transition-colors"
            >
              Back to AI Tools
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
        <button 
          onClick={() => router.push('/ai-tools')}
          className="p-2"
        >
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">Flashcards</h1>
        <div className="w-8"></div>
      </header>

      {/* Progress Bar */}
      <div className="px-4 py-3 border-b border-neutral-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-neutral-600">Progress ({markedCards} marked)</span>
          <span className="text-sm text-neutral-900">{currentIndex + 1} of {flashcards.length}</span>
        </div>
        <div className="w-full bg-neutral-200 rounded-full h-2">
          <div 
            className="bg-neutral-900 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        {hasAnswered && (
          <div className="mt-2 flex items-center justify-center">
            <div className={`px-2 py-1 rounded-full text-xs ${
              currentCard.userKnows 
                ? 'bg-green-100 text-green-700' 
                : 'bg-orange-100 text-orange-700'
            }`}>
              {currentCard.userKnows ? 'Known' : 'Needs Review'}
            </div>
          </div>
        )}
      </div>

      {/* Main Flashcard Area */}
      <main className="flex-1 flex flex-col justify-center items-center px-6 py-8">
        {currentCard ? (
          <>
            {/* Flashcard */}
            <div 
              ref={cardRef}
              className={`w-full max-w-xs bg-white border-2 rounded-xl shadow-lg p-8 text-center cursor-pointer hover:shadow-xl transition-all duration-300 min-h-[200px] flex flex-col justify-center ${
                hasAnswered 
                  ? currentCard.userKnows 
                    ? 'border-green-300 bg-green-50' 
                    : 'border-orange-300 bg-orange-50'
                  : 'border-neutral-200'
              }`}
              onClick={handleCardFlip}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <div className="flex-1 flex items-center justify-center">
                <p className="text-lg text-neutral-900 leading-relaxed">
                  {isFlipped ? currentCard.answer : currentCard.question}
                </p>
              </div>
              <div className="mt-4 text-xs text-neutral-500">
                <i className="fa-solid fa-hand-pointer mr-1"></i>
                {isFlipped ? 'Tap to see question' : 'Tap to flip'}
              </div>
            </div>

            {/* Chapter indicator */}
            <div className="mt-4 text-xs text-neutral-500">
              {currentCard.chapter}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-center mt-6 space-x-6">
              <button 
                onClick={moveToPrevious}
                disabled={isFirstCard}
                className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                  isFirstCard 
                    ? 'text-neutral-300 bg-neutral-100 cursor-not-allowed' 
                    : 'text-neutral-600 bg-neutral-100 hover:bg-neutral-200'
                }`}
              >
                <i className="fa-solid fa-chevron-left text-sm mr-2"></i>
                <span className="text-xs">Previous</span>
              </button>
              
              <div className="flex space-x-1">
                {flashcards.map((card, index) => (
                  <div 
                    key={card.id}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentIndex 
                        ? 'bg-neutral-900' 
                        : card.userKnows !== undefined 
                          ? card.userKnows 
                            ? 'bg-green-400' 
                            : 'bg-orange-400'
                          : 'bg-neutral-300'
                    }`}
                  />
                ))}
              </div>
              
              <button 
                onClick={moveToNext}
                disabled={isLastCard}
                className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                  isLastCard 
                    ? 'text-neutral-300 bg-neutral-100 cursor-not-allowed' 
                    : 'text-neutral-600 bg-neutral-100 hover:bg-neutral-200'
                }`}
              >
                <span className="text-xs">Next</span>
                <i className="fa-solid fa-chevron-right text-sm ml-2"></i>
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <p className="text-neutral-500">No flashcards available</p>
          </div>
        )}
      </main>

      {/* Action Buttons */}
      <div className="px-6 pb-6">
        <div className="flex space-x-4">
          <button 
            onClick={handleDontKnow}
            disabled={!currentCard || hasAnswered}
            className={`flex-1 border rounded-lg py-3 px-4 flex items-center justify-center transition-colors ${
              !currentCard || hasAnswered
                ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                : 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100'
            }`}
          >
            <i className={`fa-solid fa-times mr-2 ${hasAnswered ? 'text-neutral-400' : 'text-orange-600'}`}></i>
            <span className="text-sm">Don't Know</span>
          </button>
          <button 
            onClick={handleKnow}
            disabled={!currentCard || hasAnswered}
            className={`flex-1 border rounded-lg py-3 px-4 flex items-center justify-center transition-colors ${
              !currentCard || hasAnswered
                ? 'bg-neutral-100 border-neutral-200 text-neutral-400 cursor-not-allowed'
                : 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
            }`}
          >
            <i className={`fa-solid fa-check mr-2 ${hasAnswered ? 'text-neutral-400' : 'text-green-600'}`}></i>
            <span className="text-sm">Know</span>
          </button>
        </div>
        
        {/* Show selected answer feedback */}
        {hasAnswered && (
          <div className="mt-4 text-center">
            <div className={`inline-flex items-center px-4 py-2 rounded-lg text-sm ${
              currentCard.userKnows 
                ? 'bg-green-100 text-green-800' 
                : 'bg-orange-100 text-orange-800'
            }`}>
              <i className={`fa-solid ${currentCard.userKnows ? 'fa-check' : 'fa-times'} mr-2`}></i>
              {currentCard.userKnows ? 'Marked as Known' : 'Marked for Review'}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Hint */}
      <div className="px-4 py-2 bg-neutral-50 border-t border-neutral-200">
        <p className="text-xs text-neutral-500 text-center">
          <i className="fa-solid fa-hand-point-left mr-1"></i>
          Swipe left or right to navigate cards
        </p>
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading flashcards...</p>
        </div>
      </div>
    }>
      <FlashcardsContent />
    </Suspense>
  );
}