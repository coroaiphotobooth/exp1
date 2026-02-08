
import React, { useEffect, useState } from 'react';
import { CyberPanel, MatrixLoader, TypewriterText, HoloButton } from '../HUD';
import { AnalysisResult } from '../../types';
import { playSmartTTS } from '../../services/soundService';

interface AnalysisPageProps {
  imageSrc: string;
  analysis: AnalysisResult | null;
  onNext: () => void;
  typingSpeed?: number; // New Prop
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({ imageSrc, analysis, onNext, typingSpeed = 50 }) => {
  const [textComplete, setTextComplete] = useState(false);
  const [ttsComplete, setTtsComplete] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);

  // Use the new explicit narration text, fallback to legacy
  // This ensures the full text is available for both display and audio
  const displayText = analysis?.narrationText || analysis?.faceAnalysis || "";

  useEffect(() => {
    let mounted = true;
    const playAudio = async () => {
      if (displayText && mounted) {
        // Wait slightly before starting TTS to match visual flow
        await new Promise(r => setTimeout(r, 500)); 
        
        // Play the full text. 
        // In API mode, this awaits the fetch & decode, ensuring we don't show text until audio is ready.
        const duration = await playSmartTTS(displayText, undefined, 1.1);
        
        if (mounted) {
            setAudioStarted(true); // Start typing visual text only after audio starts
            setTimeout(() => setTtsComplete(true), duration);
        }
      } else if (!displayText && mounted) {
          // Fallback if no text exists
          setAudioStarted(true);
          setTextComplete(true);
          setTtsComplete(true);
      }
    };
    
    // Only trigger if analysis is present
    if (analysis) {
        playAudio();
    }
    
    return () => { mounted = false; };
  }, [displayText, analysis]);

  return (
    <div className="page-container page-analysis absolute inset-0 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 md:p-8 pt-24">
      {/* Left: Photo - Changed animation to slide-in-slow */}
      <div className="relative h-[40vh] md:h-full animate-slide-in-slow">
         <CyberPanel title="SUBJECT" noPadding className="w-full h-full">
            <img src={imageSrc} alt="Captured" className="w-full h-full object-cover rounded-[2.5rem]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>
            <div className="absolute bottom-6 left-6 font-cyber text-2xl text-white">
                {analysis?.name || "ANALYZING..."}
            </div>
         </CyberPanel>
      </div>

      {/* Right: Analysis Text - Changed animation to slide-in-slow with delay */}
      <div className="relative h-[50vh] md:h-full animate-slide-in-slow" style={{ animationDelay: '0.3s' }}>
        <CyberPanel title="AI ANALYSIS LOG" className="w-full h-full flex flex-col">
            {!analysis || !audioStarted ? (
                // Replaced generic loading ring with Matrix Loader
                // Kept visible while waiting for Audio API to fetch
                <div className="flex-1 w-full h-full overflow-hidden rounded-2xl relative">
                    <MatrixLoader />
                    {analysis && (
                        <div className="absolute inset-0 flex items-center justify-center z-20">
                             <div className="bg-black/80 px-6 py-2 rounded-full border border-cyan-500/30 text-cyan-400 font-mono text-xs animate-pulse tracking-widest shadow-lg">
                                 SYNTHESIZING VOICE STREAM...
                             </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex-1 p-4 flex flex-col">
                     <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <div className="font-mono text-lg md:text-xl text-cyan-100 leading-relaxed tracking-wide whitespace-pre-wrap drop-shadow-md">
                            <span className="text-cyan-500 mr-2">{'>'}</span>
                            <TypewriterText 
                                text={displayText} 
                                delay={typingSpeed} // Use configurable speed
                                onComplete={() => setTextComplete(true)} 
                            />
                            <span className="animate-pulse inline-block w-2 h-5 bg-cyan-400 ml-1 align-middle"></span>
                        </div>
                     </div>

                     {/* Action Button - Appears only when text and audio are done */}
                     {textComplete && ttsComplete && (
                        <div className="mt-4 pt-4 border-t border-white/10 animate-slide-in-bottom">
                            <HoloButton onClick={onNext} className="w-full">
                                PROCEED TO MATCHING &rarr;
                            </HoloButton>
                        </div>
                     )}
                </div>
            )}
        </CyberPanel>
      </div>
    </div>
  );
};
