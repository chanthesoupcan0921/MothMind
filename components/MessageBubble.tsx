import React from 'react';
import { Message, MessageRole } from '../types';
import { User, Bug } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  isLampOn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isLampOn }) => {
  const isUser = message.role === MessageRole.USER;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      
      {!isUser && (
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center mr-3 flex-shrink-0
          border-2 overflow-hidden
          ${isLampOn ? 'bg-yellow-500 border-yellow-300 animate-bounce' : 'bg-zinc-800 border-zinc-600'}
        `}>
            <Bug className={isLampOn ? 'text-yellow-100' : 'text-zinc-400'} size={24} />
        </div>
      )}

      <div className={`
        max-w-[85%] sm:max-w-[70%] rounded-2xl px-5 py-4 shadow-md
        ${isUser 
          ? (isLampOn ? 'bg-yellow-600 text-yellow-50 rounded-tr-none' : 'bg-zinc-700 text-zinc-100 rounded-tr-none') 
          : (isLampOn ? 'bg-yellow-100 text-yellow-900 rounded-tl-none border-2 border-yellow-400' : 'bg-zinc-900 text-zinc-300 rounded-tl-none border border-zinc-700 font-mono-moth')
        }
      `}>
        {message.imageUrl && (
          <div className="mb-3 rounded-lg overflow-hidden border border-black/10 shadow-sm">
            <img src={message.imageUrl} alt="Moth visualization" className="w-full h-auto object-cover" />
          </div>
        )}
        <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
          {message.text}
        </div>
        <div className={`text-[10px] mt-2 text-right opacity-50 uppercase tracking-wider`}>
            {isUser ? 'Human' : 'MothMind v2.5'}
        </div>
      </div>

      {isUser && (
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center ml-3 flex-shrink-0
          ${isLampOn ? 'bg-yellow-700' : 'bg-zinc-600'}
        `}>
          <User className="text-white" size={20} />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;