import React, { useState, useEffect, useRef } from 'react';
import { Send, Image as ImageIcon, Info, Loader2 } from 'lucide-react';
import { Message, MessageRole } from './types';
import { SAMPLE_QUESTIONS } from './constants';
import { sendMessageToMoth, generateMothImage } from './services/geminiService';
import LampSwitch from './components/LampSwitch';
import MessageBubble from './components/MessageBubble';

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'intro',
      role: MessageRole.MODEL,
      text: "Greetings, flightless one. I am MothMind. It is dark in here, which is... acceptable. But I sense you have access to the switches. How may I misguide you today?",
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLampOn, setIsLampOn] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    // Simple check to ensure env var is picked up (though we don't use it directly in client logic usually 
    // without a proxy, for this demo we assume built with process.env injected)
    if (process.env.API_KEY) {
      setHasApiKey(true);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (overrideText?: string) => {
    const textToSend = overrideText || input;
    if (!textToSend.trim() || isLoading) return;

    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: textToSend,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await sendMessageToMoth(messages, textToSend, isLampOn);
      
      const newMothMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: responseText,
        timestamp: Date.now(),
      };
      
      setMessages((prev) => [...prev, newMothMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: "*Sad antennae noises* I flew into a firewall. Please check your connection or API key.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!input.trim() || isLoading) return;
    
    const textToSend = input;
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: `Draw this for me: ${textToSend}`,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // First, acknowledge the request textually
      const ackMsg: Message = {
         id: (Date.now() + 1).toString(),
         role: MessageRole.MODEL,
         text: isLampOn ? "VISUALIZING PHOTONS! ONE MOMENT!" : "I shall weave this image from dust and silk...",
         timestamp: Date.now()
      };
      setMessages(prev => [...prev, ackMsg]);

      // Generate Image
      const imageUrl = await generateMothImage(textToSend);
      
      if (imageUrl) {
        const imageMsg: Message = {
            id: (Date.now() + 2).toString(),
            role: MessageRole.MODEL,
            text: "Here is what my compound eyes perceive.",
            imageUrl: imageUrl,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, imageMsg]);
      } else {
         throw new Error("Image generation failed");
      }

    } catch (error) {
        const errorMsg: Message = {
            id: (Date.now() + 3).toString(),
            role: MessageRole.MODEL,
            text: "My vision is blurry. The image could not be formed.",
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Dynamic Background Classes
  const containerClass = isLampOn 
    ? "bg-yellow-50 text-yellow-900" 
    : "bg-zinc-950 text-zinc-300";
  
  const headerClass = isLampOn
    ? "bg-yellow-400/90 border-b border-yellow-600 shadow-yellow-200/50"
    : "bg-zinc-900/90 border-b border-zinc-800 shadow-black/50";

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-700 ease-in-out overflow-hidden ${containerClass}`}>
      
      {/* Background Ambient Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
         {isLampOn && (
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-yellow-300 rounded-full blur-[150px] opacity-20 flicker animate-pulse" />
         )}
         {!isLampOn && (
             <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }}></div>
         )}
      </div>

      {/* Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-sm shadow-lg transition-colors duration-500 px-4 py-3 ${headerClass}`}>
        <div className="max-w-4xl mx-auto flex justify-between items-start">
          <div className="flex flex-col">
            <h1 className="text-2xl md:text-3xl font-bold font-mono-moth tracking-tighter flex items-center gap-2">
              MothMind
              <span className={`text-xs px-2 py-0.5 rounded-full border ${isLampOn ? 'bg-red-500 text-white border-red-700 animate-pulse' : 'bg-zinc-800 text-zinc-500 border-zinc-700'}`}>
                {isLampOn ? 'MANIC MODE' : 'DORMANT'}
              </span>
            </h1>
            <p className={`text-xs ${isLampOn ? 'text-yellow-800 font-bold' : 'text-zinc-500'}`}>
              {isLampOn ? 'DO NOT LOOK DIRECTLY AT THE ORACLE' : 'The Oracle is resting.'}
            </p>
          </div>
          
          <LampSwitch isOn={isLampOn} onToggle={() => setIsLampOn(!isLampOn)} />
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 z-10 overflow-y-auto p-4 md:p-6 scroll-smooth">
        <div className="max-w-3xl mx-auto pb-32">
          {!hasApiKey && (
             <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-lg mb-6 text-red-400 text-center">
                WARNING: API_KEY not found. The moth cannot speak. Please configure process.env.API_KEY.
             </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} isLampOn={isLampOn} />
          ))}

          {isLoading && (
            <div className="flex justify-start mb-6">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 border-2 ${isLampOn ? 'bg-yellow-500 border-yellow-300' : 'bg-zinc-800 border-zinc-600'}`}>
                   <Loader2 className={`animate-spin ${isLampOn ? 'text-yellow-100' : 'text-zinc-400'}`} />
               </div>
               <div className="flex items-center gap-1 text-sm opacity-60 font-mono-moth flutter-anim">
                  <span>*bumping into glass*</span>
               </div>
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 z-50 px-4 py-4">
        <div className="max-w-3xl mx-auto relative">
          
          {/* Suggested Questions (Only show if chat is short to avoid clutter) */}
          {messages.length < 4 && !isLoading && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-2 scrollbar-hide">
              {SAMPLE_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className={`
                    whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                    ${isLampOn 
                      ? 'bg-yellow-200 border-yellow-400 text-yellow-900 hover:bg-yellow-300' 
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'}
                  `}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className={`
            flex items-end gap-2 p-2 rounded-2xl shadow-2xl border backdrop-blur-md
            ${isLampOn ? 'bg-white/80 border-yellow-400' : 'bg-zinc-900/80 border-zinc-700'}
          `}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isLampOn ? "THE LAMP IS SO BRIGHT I CAN'T HEAR YOU" : "Whisper to the dust..."}
              className={`
                w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[44px] py-2.5 px-2
                ${isLampOn ? 'text-yellow-900 placeholder-yellow-700/50' : 'text-zinc-200 placeholder-zinc-600'}
              `}
              rows={1}
            />
            
            <div className="flex gap-1 pb-1">
                <button
                  onClick={handleGenerateImage}
                  disabled={isLoading || !input.trim()}
                  title="Ask Moth to Visualize (Generate Image)"
                  className={`
                    p-2.5 rounded-xl transition-all flex-shrink-0
                    ${isLampOn 
                      ? 'text-yellow-700 hover:bg-yellow-200 disabled:opacity-40' 
                      : 'text-zinc-400 hover:bg-zinc-700 disabled:opacity-40'}
                  `}
                >
                  <ImageIcon size={20} />
                </button>

                <button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !input.trim()}
                  className={`
                    p-2.5 rounded-xl transition-all flex-shrink-0
                    ${isLampOn 
                      ? 'bg-yellow-500 text-yellow-900 hover:bg-yellow-400 shadow-lg shadow-yellow-500/30 disabled:opacity-50 disabled:shadow-none' 
                      : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600'}
                  `}
                >
                  <Send size={20} strokeWidth={2.5} />
                </button>
            </div>
          </div>
          
          <div className={`text-[10px] text-center mt-2 opacity-40 ${isLampOn ? 'text-yellow-900' : 'text-zinc-500'}`}>
             MothMind may hallucinate light sources. Do not feed it wool.
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;