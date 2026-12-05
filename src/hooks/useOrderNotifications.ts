
"use client";

import { useEffect, useState } from "react";
import { connectSocket } from "../lib/socket";

export type NewOrderNotification = {
  orderId: string;
  status: string;
  orderType: string;
  fulfillmentType: string;
  totalPrice: number;
  createdAt: string;
};

export type OrderStatusNotification = {
  orderId: string;
  status: string;
  updatedAt: string;
};

export const useOrderNotifications = () => {
  const [newOrders, setNewOrders] = useState<
    NewOrderNotification[]
  >([]);

  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = connectSocket();

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewOrder = (order: NewOrderNotification) => {
      setNewOrders((previousOrders) => [
        order,
        ...previousOrders,
      ]);
    };

    const handleStatusUpdate = (
      update: OrderStatusNotification
    ) => {
      setNewOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderId === update.orderId
            ? { ...order, status: update.status }
            : order
        )
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("orders:new", handleNewOrder);
    socket.on("orders:status-updated", handleStatusUpdate);

    if (socket.connected) {
      queueMicrotask(handleConnect);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("orders:new", handleNewOrder);
      socket.off("orders:status-updated", handleStatusUpdate);
    };
  }, []);

  return {
    newOrders,
    isConnected,
  };
};
