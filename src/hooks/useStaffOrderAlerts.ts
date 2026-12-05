
"use client";

import { useEffect, useRef } from "react";
import { useOrderNotifications } from "./useOrderNotifications";
import { useOrderSound } from "./useOrderSound";

export const useStaffOrderAlerts = () => {
  const {
    newOrders,
    isConnected,
  } = useOrderNotifications();

  const {
    soundEnabled,
    enableSound,
    playNotificationSound,
  } = useOrderSound();

  const previousOrderCount = useRef(0);

  useEffect(() => {
    if (newOrders.length > previousOrderCount.current) {
      playNotificationSound();
    }

    previousOrderCount.current = newOrders.length;
  }, [newOrders, playNotificationSound]);

  return {
    newOrders,
    isConnected,
    soundEnabled,
    enableSound,
  };
};
