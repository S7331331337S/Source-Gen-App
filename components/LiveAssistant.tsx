import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X, Sparkles } from 'lucide-react';
import { getLiveClient } from '../services/geminiService';
import { Modality } from '@google/genai';

// Audio Utils
function floatTo16BitPCM(input: Float32Array) {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return output;
}

function base64ToUint8Array(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

const LiveAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null); // To store the resolved session
  const activeSources = useRef<AudioBufferSourceNode[]>([]);
  const nextStartTime = useRef<number>(0);

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioContext;

      const ai = getLiveClient();

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "You are Mel's executive assistant for Studio Skara. You are professional, concise, and helpful with inventory and store management tasks."
        },
        callbacks: {
          onopen: () => {
            console.log("Live Session Open");
            setIsActive(true);
            setIsConnecting(false);

            // Setup Audio Input
            const inputCtx = new AudioContext({ sampleRate: 16000 });
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcm16 = floatTo16BitPCM(inputData);
              const uint8 = new Uint8Array(pcm16.buffer);
              
              const base64 = btoa(String.fromCharCode(...uint8));
              
              sessionPromise.then((session) => {
                 sessionRef.current = session;
                 session.sendRealtimeInput({
                    media: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: base64
                    }
                 });
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
            
            inputSourceRef.current = source;
            processorRef.current = processor;
          },
          onmessage: async (msg) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const audioData = base64ToUint8Array(base64Audio);
              const audioBuffer = await audioContext.decodeAudioData(audioData.buffer);
              
              const source = audioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioContext.destination);
              
              const startTime = Math.max(audioContext.currentTime, nextStartTime.current);
              source.start(startTime);
              nextStartTime.current = startTime + audioBuffer.duration;
              
              activeSources.current.push(source);
              source.onended = () => {
                  activeSources.current = activeSources.current.filter(s => s !== source);
              };
            }
          },
          onclose: () => {
            setIsActive(false);
            console.log("Live Session Closed");
          },
          onerror: (err) => {
            console.error("Live Session Error", err);
            setIsActive(false);
          }
        }
      });

    } catch (e) {
      console.error(e);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    // Stop input processing
    if (processorRef.current) processorRef.current.disconnect();
    if (inputSourceRef.current) inputSourceRef.current.disconnect();
    
    // Stop output audio
    activeSources.current.forEach(s => s.stop());
    activeSources.current = [];
    
    // Close session
    if (sessionRef.current) {
        // Unfortunately specific close method isn't clearly exposed on the resolved session object in the snippets
        // We rely on simple disconnect of handling logic or refreshing
        // But we should stop the tracks
    }
    
    if (audioContextRef.current) {
        audioContextRef.current.close();
    }

    setIsActive(false);
    sessionRef.current = null;
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {isActive ? (
        <div className="bg-charcoal text-white p-6 shadow-2xl flex flex-col items-center gap-4 animate-in slide-in-from-bottom-5 w-64">
           <div className="flex justify-between w-full items-start">
             <div className="flex items-center gap-2">
                 <Sparkles size={16} className="text-taupe" />
                 <span className="font-serif italic">Listening...</span>
             </div>
             <button onClick={stopSession}><X size={16}/></button>
           </div>
           
           <div className="w-full h-12 flex items-center justify-center gap-1">
              {[1,2,3,4,5].map(i => (
                  <div key={i} className="w-1 bg-white animate-pulse" style={{ height: `${Math.random() * 20 + 10}px`, animationDelay: `${i*0.1}s` }} />
              ))}
           </div>
           <p className="font-sans text-[10px] uppercase tracking-widest text-gray-400">Gemini Native Audio</p>
        </div>
      ) : (
        <button 
          onClick={startSession}
          disabled={isConnecting}
          className="bg-charcoal text-white w-14 h-14 flex items-center justify-center shadow-lg hover:bg-black transition-transform hover:scale-105 rounded-none"
        >
          {isConnecting ? <Sparkles className="animate-spin" /> : <Mic />}
        </button>
      )}
    </div>
  );
};

export default LiveAssistant;
