// lib/context/AvatarContext.tsx
'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

const AvatarContext = createContext<{
  avatarUrl: string;
  setAvatarUrl: (url: string) => void;
}>({
  avatarUrl: '',
  setAvatarUrl: () => {},
});

export const AvatarProvider = ({ children }: { children: React.ReactNode }) => {
  const [avatarUrl, setAvatarUrlState] = useState("");

  const setAvatarUrl = (url: string) => {
    setAvatarUrlState(url);
    localStorage.setItem("avatarUrl", url);
  };

  useEffect(() => {
    const storedUrl = localStorage.getItem("avatarUrl");
    if (storedUrl) {
      setAvatarUrlState(storedUrl);
    }
  }, []);

  return (
    <AvatarContext.Provider value={{ avatarUrl, setAvatarUrl }}>
      {children}
    </AvatarContext.Provider>
  );
};

export const useAvatar = () => useContext(AvatarContext);
