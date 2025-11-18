import React from 'react';

interface LampSwitchProps {
  isOn: boolean;
  onToggle: () => void;
}

const LampSwitch: React.FC<LampSwitchProps> = ({ isOn, onToggle }) => {
  return (
    <div className="relative flex flex-col items-center z-50">
      {/* The Cord */}
      <div 
        className={`w-1 bg-gray-400 h-16 transition-all duration-300 origin-top ${isOn ? 'h-12' : 'h-16'}`}
      ></div>
      
      {/* The Handle */}
      <button
        onClick={onToggle}
        className={`
          group relative w-8 h-12 rounded-full border-2 border-gray-600 shadow-lg
          transition-all duration-200 ease-in-out active:scale-95
          flex items-center justify-center overflow-hidden
          ${isOn ? 'bg-yellow-300 shadow-[0_0_20px_rgba(253,224,71,0.8)]' : 'bg-gray-800 shadow-none'}
        `}
        aria-label="Toggle Lamp"
      >
        <div className={`absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
        <span className={`text-xs font-bold ${isOn ? 'text-yellow-900' : 'text-gray-500'}`}>
            {isOn ? 'ON' : 'OFF'}
        </span>
      </button>
      
      <div className="mt-2 text-xs font-mono-moth tracking-widest opacity-60 uppercase">
        {isOn ? 'LÄMP DETECTED' : 'DARKNESS'}
      </div>
    </div>
  );
};

export default LampSwitch;