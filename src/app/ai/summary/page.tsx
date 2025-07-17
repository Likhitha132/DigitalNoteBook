'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useNotebooks } from '@/lib/useNotebooks';

interface SummarySetupData {
  noteId?: string; // Optional for global access
  notebookId?: string; // Added for global access
  summaryType: 'chapter' | 'note';
  selectedChapters: string[];
  selectedNoteId: string;
  concepts: string;
  isContextAware?: boolean; // Added to distinguish access types
}

export default function SummaryPage() {
  const { user, loading } = useAuth();
  const { getNote, notebooks } = useNotebooks();
  const router = useRouter();
  
  const [setupData, setSetupData] = useState<SummarySetupData | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // Get setup data from sessionStorage
    const storedSetup = sessionStorage.getItem('summarySetup');
    if (storedSetup) {
      try {
        const parsedSetup = JSON.parse(storedSetup);
        setSetupData(parsedSetup);
        // Simulate AI generation time
        setTimeout(() => setIsGenerating(false), 2000);
      } catch (error) {
        console.error('Error parsing setup data:', error);
        router.push('/dashboard');
      }
    } else {
      router.push('/dashboard');
    }
  }, [router]);

  if (loading || !user || !setupData) return null;

  // Helper function to generate actual note content (same logic as note detail page)
  const generateNoteContent = (noteTitle: string): string => {
    const title = noteTitle.toLowerCase();
    
    if (title.includes('cell') || title.includes('membrane')) {
      return `Cell Structure and Function

The cell membrane is a selectively permeable barrier that controls what enters and exits the cell. It consists of a phospholipid bilayer with embedded proteins.

Key Components:
• Phospholipids - form the basic structure
• Cholesterol - maintains membrane fluidity
• Membrane proteins - facilitate transport
• Carbohydrates - cell recognition

The fluid mosaic model describes how these components work together to create a dynamic, flexible boundary that maintains cellular homeostasis.

Transport mechanisms include:
1. Passive transport (diffusion, osmosis)
2. Active transport (requires energy)
3. Endocytosis and exocytosis`;
    } else if (title.includes('organelle')) {
      return `Cellular Organelles

Each organelle has a specific function that contributes to overall cell health and survival.

Nucleus:
- Controls cell activities
- Contains DNA and genetic material
- Surrounded by nuclear membrane

Mitochondria:
- "Powerhouse of the cell"
- Produces ATP through cellular respiration
- Has double membrane structure

Endoplasmic Reticulum (ER):
- Rough ER: protein synthesis
- Smooth ER: lipid synthesis
- Network of membranes throughout cell

Golgi Apparatus:
- Processes and packages proteins
- Modifies proteins from rough ER
- Ships materials to destinations`;
    } else if (title.includes('velocity') || title.includes('motion')) {
      return `Velocity and Motion Analysis

Velocity is a vector quantity that describes both speed and direction of motion.

Key Concepts:
• Displacement vs. Distance
• Average velocity = Δx/Δt
• Instantaneous velocity
• Acceleration = Δv/Δt

Motion Graphs:
- Position vs. time graphs
- Velocity vs. time graphs
- Acceleration vs. time graphs

Important Equations:
v = v₀ + at
x = x₀ + v₀t + ½at²
v² = v₀² + 2a(x - x₀)

Understanding these relationships helps analyze motion in one dimension and solve kinematics problems.`;
    } else if (title.includes('acceleration')) {
      return `Acceleration and Motion Graphs

Acceleration represents the rate of change of velocity over time.

Types of Acceleration:
• Constant acceleration
• Variable acceleration
• Centripetal acceleration (circular motion)

Motion Graph Analysis:
- Slope of position-time = velocity
- Slope of velocity-time = acceleration
- Area under velocity-time = displacement

Free Fall Motion:
- Acceleration due to gravity: g = 9.8 m/s²
- Independent of mass
- Air resistance affects real motion

Problem-solving strategy:
1. Identify known variables
2. Choose appropriate equation
3. Solve for unknown
4. Check units and reasonableness`;
    } else {
      return `Study Notes: ${noteTitle}

This section contains important concepts and key information for understanding the topic.

Main Points:
• Core concepts and definitions
• Important formulas and relationships
• Key examples and applications
• Study tips and common mistakes

Practice Problems:
Work through examples to reinforce understanding and identify areas that need more review.

Review Questions:
1. What are the main concepts?
2. How do these relate to other topics?
3. What are practical applications?

Remember to review these notes regularly and connect them to broader course themes for better retention and understanding.`;
    }
  };

  // Helper function to synthesize content from multiple related notes
  const synthesizeNoteContent = (notes: Array<{title: string, content: string}>): string => {
    if (notes.length === 0) return '';
    
    // Group notes by subject area for better synthesis
    const cellNotes = notes.filter(note => 
      note.title.toLowerCase().includes('cell') || 
      note.title.toLowerCase().includes('membrane') || 
      note.title.toLowerCase().includes('organelle')
    );
    
    const motionNotes = notes.filter(note => 
      note.title.toLowerCase().includes('velocity') || 
      note.title.toLowerCase().includes('motion') || 
      note.title.toLowerCase().includes('acceleration')
    );
    
    if (cellNotes.length >= 2) {
      return `The cell membrane is composed of a phospholipid bilayer with embedded proteins, forming a fluid mosaic structure that allows selective permeability. Key transport processes include passive diffusion (down concentration gradients), facilitated diffusion (through protein channels), and active transport (requiring energy to move against gradients). Cellular organelles work in coordination: the nucleus controls cell activities and contains genetic material, mitochondria produce ATP energy through cellular respiration, while the endoplasmic reticulum synthesizes proteins (rough ER) and lipids (smooth ER). The Golgi apparatus processes and packages these proteins for transport to their destinations, maintaining cellular homeostasis through compartmentalized functions.`;
    } else if (motionNotes.length >= 2) {
      return `Motion analysis begins with understanding velocity as a vector quantity that includes both magnitude and direction. Key kinematic relationships show that acceleration represents the rate of change of velocity over time, with motion graphs providing visual representations where slopes indicate relationships (position-time slope = velocity, velocity-time slope = acceleration). Essential equations v = v₀ + at, x = x₀ + v₀t + ½at², and v² = v₀² + 2a(x - x₀) enable solving constant acceleration problems. Free fall motion represents a special case where acceleration equals g = 9.8 m/s² regardless of mass, while motion graph analysis reveals that the area under velocity-time curves equals displacement.`;
    } else if (cellNotes.length === 1) {
      return `The cell membrane functions as a selectively permeable barrier composed of a phospholipid bilayer with embedded proteins. This fluid mosaic structure enables various transport mechanisms including passive diffusion, facilitated diffusion through protein channels, and active transport requiring cellular energy. Key components like cholesterol maintain membrane fluidity while carbohydrates provide cell recognition functions, working together to maintain cellular homeostasis.`;
    } else if (motionNotes.length === 1) {
      return `Velocity represents a vector quantity combining both speed and direction, fundamental to kinematic analysis. Motion relationships demonstrate that acceleration equals the rate of velocity change, with graphical analysis showing position-time slopes equal velocity and velocity-time slopes equal acceleration. Essential kinematic equations enable problem-solving for constant acceleration scenarios.`;
    } else {
      // For mixed or general content, provide a synthesis based on the first note's content
      const mainContent = notes[0].content;
      const keyPoints = mainContent.split('\n').filter(line => 
        line.includes('•') || line.includes('-') || line.includes(':')
      ).slice(0, 3);
      
      return `This material covers fundamental concepts including ${keyPoints.join(', ').replace(/[•-]/g, '').toLowerCase()}. The content emphasizes key relationships and practical applications essential for understanding the topic.`;
    }
  };

  // Helper function to generate content-based insights from synthesized material
  const generateContentBasedInsights = (
    synthesizedContent: string,
    allNotes: Array<{title: string, content: string, chapterTitle: string}>
  ): string[] => {
    const insights: string[] = [];
    const content = synthesizedContent.toLowerCase();
    
    // Analyze synthesized content for key concepts and relationships
    if (content.includes('phospholipid bilayer') && content.includes('transport')) {
      insights.push('Membrane structure directly enables function - the phospholipid bilayer\'s selective permeability allows different transport mechanisms');
    }
    
    if (content.includes('organelles') && content.includes('coordination')) {
      insights.push('Cellular organelles function as an integrated system - protein synthesis (ER) → processing (Golgi) → energy production (mitochondria)');
    }
    
    if (content.includes('velocity') && content.includes('acceleration') && content.includes('graphs')) {
      insights.push('Motion graphs reveal mathematical relationships - slopes and areas provide direct links between position, velocity, and acceleration');
    }
    
    if (content.includes('kinematic') && content.includes('equations') && content.includes('constant acceleration')) {
      insights.push('The three kinematic equations are interconnected - each emphasizes different variable relationships for constant acceleration problems');
    }
    
    if (content.includes('diffusion') && content.includes('concentration gradients')) {
      insights.push('Transport mechanisms follow energy principles - passive processes use existing gradients while active transport requires cellular energy');
    }
    
    if (content.includes('vector quantity') && content.includes('magnitude and direction')) {
      insights.push('Vector nature of motion quantities is fundamental - direction matters as much as magnitude in physics problem-solving');
    }
    
    // Cross-topic insights based on actual content analysis
    const cellTopics = allNotes.filter(note => 
      note.content.toLowerCase().includes('membrane') || note.content.toLowerCase().includes('organelle')
    );
    const motionTopics = allNotes.filter(note => 
      note.content.toLowerCase().includes('velocity') || note.content.toLowerCase().includes('acceleration')
    );
    
    if (cellTopics.length >= 2) {
      insights.push('Cell biology demonstrates structure-function relationships at every level - from molecular components to organelle organization');
    }
    
    if (motionTopics.length >= 2) {
      insights.push('Motion analysis builds systematically from basic concepts to complex problem-solving using mathematical relationships');
    }
    
    // Multi-chapter insights
    if (allNotes.length >= 3) {
      const hasMultipleChapters = new Set(allNotes.map(note => note.chapterTitle)).size > 1;
      if (hasMultipleChapters) {
        insights.push('Concepts across chapters share common principles - mathematical relationships in physics, structure-function in biology');
      }
    }
    
    // Return meaningful insights based on actual content
    return insights.filter(insight => insight.length > 0);
  };

  // Generate different content based on summary type
  const getSummaryContent = () => {
    if (setupData.summaryType === 'note') {
      const targetNote = getNote(setupData.selectedNoteId);
      if (!targetNote) {
        return {
          title: 'Note Summary',
          summary: 'Selected note not found.',
          insights: []
        };
      }
      
      // Generate actual content for the note and synthesize it
      const noteContent = generateNoteContent(targetNote.title);
      const notesArray = [{title: targetNote.title, content: noteContent, chapterTitle: 'Single Note'}];
      const synthesizedSummary = synthesizeNoteContent(notesArray);
      
      // Generate insights from the actual content
      const insights = generateContentBasedInsights(synthesizedSummary, notesArray);
      
      return {
        title: `${targetNote.title} Summary`,
        summary: synthesizedSummary,
        insights: insights
      };
    } else {
      // Chapter summary content - find notebook either from context or global selection
      let notebook;
      
      if (setupData.isContextAware && setupData.noteId) {
        // Context-aware: find notebook from note
        const sourceNote = getNote(setupData.noteId);
        if (!sourceNote) {
          return {
            title: 'Chapter Summary',
            summary: 'Unable to find source content.',
            insights: []
          };
        }
        notebook = notebooks.find(nb => nb.id === sourceNote.notebookId);
      } else if (setupData.notebookId) {
        // Global access: use selected notebook ID
        notebook = notebooks.find(nb => nb.id === setupData.notebookId);
      }
      
      if (!notebook) {
        return {
          title: 'Chapter Summary',
          summary: 'Unable to find notebook content.',
          insights: []
        };
      }

      // Get selected chapters and their notes
      const selectedChapters = notebook.chapters.filter(chapter => 
        setupData.selectedChapters.includes(chapter.id)
      );

      // Collect all notes with their actual content
      const allNotes: Array<{title: string, content: string, chapterTitle: string}> = [];
      selectedChapters.forEach(chapter => {
        chapter.notes.forEach(note => {
          const noteContent = generateNoteContent(note.title);
          allNotes.push({
            title: note.title,
            content: noteContent,
            chapterTitle: chapter.title
          });
        });
      });

      // Generate synthesized summary based on actual content
      let synthesizedSummary = '';
      if (allNotes.length === 0) {
        synthesizedSummary = 'The selected chapters contain no notes yet.';
      } else {
        // Group notes by chapter and synthesize content
        const chapterSyntheses: string[] = [];
        selectedChapters.forEach(chapter => {
          const chapterNotes = allNotes.filter(note => note.chapterTitle === chapter.title);
          if (chapterNotes.length > 0) {
            const chapterSynthesis = synthesizeNoteContent(chapterNotes);
            chapterSyntheses.push(`**${chapter.title}**\n\n${chapterSynthesis}`);
          } else {
            chapterSyntheses.push(`**${chapter.title}**\n\nThis chapter contains no notes yet.`);
          }
        });
        synthesizedSummary = chapterSyntheses.join('\n\n');
      }

      // Generate insights based on synthesized content
      const insights = generateContentBasedInsights(synthesizedSummary, allNotes);

      return {
        title: `Summary of ${selectedChapters.length} Chapter${selectedChapters.length > 1 ? 's' : ''}`,
        summary: synthesizedSummary,
        insights: insights
      };
    }
  };

  const summaryContent = getSummaryContent();

  const handleBack = () => {
    if (setupData.isContextAware && setupData.noteId) {
      // Context-aware: go back to the note
      router.push(`/notes/${setupData.noteId}`);
    } else {
      // Global access: go back to AI tools
      router.push('/ai-tools');
    }
  };

  const handleClose = () => {
    handleBack();
  };

  const handleCopySummary = () => {
    // Convert markdown-style bold to plain text
    const summaryText = summaryContent.summary.replace(/\*\*(.*?)\*\*/g, '$1');
    
    // Add insights to the copied text
    const insightsText = summaryContent.insights.map(insight => `• ${insight}`).join('\n');
    
    const fullText = `${summaryText}\n\nKey Insights:\n${insightsText}`;
    
    navigator.clipboard.writeText(fullText).then(() => {
      // Could add a toast notification here
      console.log('Summary copied to clipboard');
    });
  };

  const handleExportNotes = () => {
    // This would typically create a downloadable file
    console.log('Exporting notes...');
  };

  if (isGenerating) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen">
        <header className="flex items-center justify-between p-4 border-b border-neutral-200">
          <button onClick={handleBack} className="p-2">
            <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
          </button>
          <h1 className="text-lg text-neutral-900">AI Summary</h1>
          <button onClick={handleClose} className="p-2">
            <i className="fa-solid fa-xmark text-neutral-600 text-lg"></i>
          </button>
        </header>
        
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-600 mx-auto mb-4"></div>
            <p className="text-neutral-600">Generating your summary...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-neutral-200">
        <button onClick={handleBack} className="p-2">
          <i className="fa-solid fa-arrow-left text-neutral-600 text-lg"></i>
        </button>
        <h1 className="text-lg text-neutral-900">AI Summary</h1>
        <button onClick={handleClose} className="p-2">
          <i className="fa-solid fa-xmark text-neutral-600 text-lg"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="p-4 space-y-6">
        {/* Summary Box */}
        <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
          <h2 className="text-base text-neutral-900 mb-3">Summary</h2>
          <div className="max-h-64 overflow-y-auto">
            <div 
              className="text-sm text-neutral-700 leading-relaxed"
              dangerouslySetInnerHTML={{ 
                __html: summaryContent.summary.replace(/\*\*(.*?)\*\*/g, '<strong class="text-neutral-900">$1</strong>') 
              }}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-200"></div>

        {/* Key Insights */}
        <div className="space-y-4">
          <h2 className="text-base text-neutral-900">Must-Know Connections</h2>
          
          <div className="space-y-3">
            {summaryContent.insights.map((insight, index) => (
              <div key={index} className="bg-white border border-neutral-200 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-neutral-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-sm text-neutral-700">
                    {insight}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4">
          <button 
            onClick={handleCopySummary}
            className="w-full bg-white border border-neutral-300 rounded-lg py-3 px-4 flex items-center justify-center space-x-2 hover:bg-neutral-50"
          >
            <i className="fa-solid fa-copy text-neutral-600"></i>
            <span className="text-sm text-neutral-700">Copy Summary</span>
          </button>
          
          <button 
            onClick={handleExportNotes}
            className="w-full bg-white border border-neutral-300 rounded-lg py-3 px-4 flex items-center justify-center space-x-2 hover:bg-neutral-50"
          >
            <i className="fa-solid fa-download text-neutral-600"></i>
            <span className="text-sm text-neutral-700">Export as Notes</span>
          </button>
        </div>
      </main>

      {/* Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto bg-white border-t border-neutral-200 p-4">
        <button 
          onClick={handleBack}
          className="w-full bg-neutral-900 text-white rounded-lg py-3 px-4"
        >
          Back to Notebook
        </button>
      </div>
    </div>
  );
}