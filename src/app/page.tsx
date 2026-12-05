
"use client";

import { useStaffOrderAlerts } from "../hooks/useStaffOrderAlerts";

export default function Home() {
  const {
    newOrders,
    isConnected,
    soundEnabled,
    enableSound,
  } = useStaffOrderAlerts();

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Staff Dashboard
            </h1>
            <p className="mt-2 text-slate-400">
              Order management and notifications
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${
                isConnected ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span className="text-sm">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              New Orders Received
            </p>
            <p className="mt-2 text-4xl font-bold">
              {newOrders.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Notification Sound
            </p>

            <button
              onClick={enableSound}
              disabled={soundEnabled}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-green-700"
            >
              {soundEnabled ? "Sound Enabled" : "Enable Sound"}
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-5 text-xl font-semibold">
            Order Notifications
          </h2>

          {newOrders.length === 0 ? (
            <p className="py-10 text-center text-slate-400">
              No new orders yet.
            </p>
          ) : (
            <div className="space-y-4">
              {newOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        Order #{order.orderId.slice(-6)}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {order.fulfillmentType} · {order.orderType}
                      </p>
                    </div>

                    <span className="rounded-full bg-yellow-500/15 px-3 py-1 text-sm text-yellow-400">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between text-sm">
                    <span className="text-slate-400">
                      Total
                    </span>
                    <span className="font-semibold">
                      AED {order.totalPrice.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
