import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '../contexts/i18n';
import { MessageCircleIcon, XIcon, SendIcon, BotIcon, UserIcon } from './icons';
import { startChat } from '../services/geminiService';
import type { Chat } from '@google/genai';

interface Message {
  text: string;
  sender: 'user' | 'ai';
}

interface ChatBotProps {
  apiKeyError: boolean;
}

const ChatBot: React.FC<ChatBotProps> = ({ apiKeyError }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { t, language } = useTranslation();
  const chatRef = useRef<Chat | null>(null);
  const chatLanguageRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && (!chatRef.current || chatLanguageRef.current !== language)) {
      try {
        chatRef.current = startChat(language);
        chatLanguageRef.current = language;
        setMessages([{ text: t('chatbot.greeting'), sender: 'ai' }]);
      } catch (error) {
        console.error("Failed to start chat:", error);
        setMessages([{ text: 'Error initializing chat.', sender: 'ai' }]);
      }
    }
  }, [isOpen, language, t]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !chatRef.current) return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: input });
      const aiMessage: Message = { text: response.text, sender: 'ai' };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = { text: "Sorry, I encountered an error.", sender: 'ai' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading]);

  if (apiKeyError) {
    return null; // Don't render the chatbot if API key is missing
  }

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-transform duration-200 ease-in-out transform hover:scale-110"
          aria-label={t('chatbot.title')}
        >
          {isOpen ? <XIcon className="w-6 h-6" /> : <MessageCircleIcon className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[calc(100vw-3rem)] max-w-md h-[70vh] max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 animate-fade-in">
          <header className="bg-green-600 text-white p-4 rounded-t-2xl">
            <h2 className="text-lg font-bold">{t('chatbot.title')}</h2>
          </header>

          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                      <BotIcon className="w-5 h-5 text-slate-600" />
                    </div>
                  )}
                  <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-xl ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-slate-100 text-gray-800 rounded-bl-none'}`}>
                    <div className="text-sm markdown-content">
                       <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                       </ReactMarkdown>
                    </div>
                  </div>
                   {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-5 h-5 text-slate-600" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                 <div className="flex items-start gap-3">
                   <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                      <BotIcon className="w-5 h-5 text-slate-600" />
                    </div>
                    <div className="max-w-xs md:max-w-sm px-4 py-2 rounded-xl bg-slate-100 text-gray-800 rounded-bl-none">
                       <div className="flex items-center space-x-2">
                          <span className="h-2 w-2 bg-green-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="h-2 w-2 bg-green-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="h-2 w-2 bg-green-500 rounded-full animate-bounce"></span>
                       </div>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.placeholder')}
                className="w-full pr-12 pl-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-green-600 text-white p-2 rounded-full hover:bg-green-700 disabled:bg-gray-400"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
              >
                <SendIcon className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBot;