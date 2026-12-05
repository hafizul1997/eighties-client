
"use client";

import { useEffect, useState } from "react";
import {
  connectSocket,
  getSocket,
  disconnectSocket,
} from "../lib/socket";

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(
    () => getSocket()?.connected ?? false
  );

  useEffect(() => {
    const currentSocket = connectSocket();

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    currentSocket.on("connect", handleConnect);
    currentSocket.on("disconnect", handleDisconnect);

    return () => {
      currentSocket.off("connect", handleConnect);
      currentSocket.off("disconnect", handleDisconnect);
      disconnectSocket();
    };
  }, []);

  return {
    socket: getSocket(),
    isConnected,
  };
};
