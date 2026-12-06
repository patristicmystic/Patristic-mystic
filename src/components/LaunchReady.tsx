import React from 'react';
export const LaunchReadyContext=React.createContext(false);
export const useLaunchReady=()=>React.useContext(LaunchReadyContext);
