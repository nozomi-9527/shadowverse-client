import React, { useEffect, useState } from "react";
import { socket } from "../../sockets";

// 全局连接状态条：服务器断开/重连中时在页面顶部提示。
export default function ConnectionBanner() {
  const [status, setStatus] = useState(socket.connected ? "online" : "offline");

  useEffect(() => {
    const onConnect = () => setStatus("online");
    const onDisconnect = () => setStatus("offline");
    const onReconnectAttempt = () => setStatus("reconnecting");
    const onError = () => setStatus("offline");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("reconnect_attempt", onReconnectAttempt);
    socket.on("connect_error", onError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("reconnect_attempt", onReconnectAttempt);
      socket.off("connect_error", onError);
    };
  }, []);

  if (status === "online") return null;

  const reconnecting = status === "reconnecting";
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100000,
        padding: "6px 12px",
        textAlign: "center",
        fontSize: 13,
        fontFamily: '"Microsoft YaHei", sans-serif',
        color: "#fff",
        background: reconnecting ? "rgba(200,150,20,0.92)" : "rgba(190,40,60,0.94)",
        boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
        pointerEvents: "none",
      }}
    >
      {reconnecting ? "连接断开，正在重新连接…" : "与游戏服务器的连接已断开，正在重试…"}
    </div>
  );
}
