import react, { useState, useEffect, useRef } from "react";
import type { JSX } from "react";

const getWebSocketUrl = () => {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    // We must use the same host as the one used on web page,
    //  but with the WebSocket protocol
    return `ws://${host}:3000`;
  }
  return "ws://localhost:3000";
};

const WS_URL = getWebSocketUrl();

// const WS_URL = "wss://localhost:3000"; //secure
// const WS_URL = "ws://192.168.100.3:3000";   //  For mobile solution 1

export default function Notifications() {
  const [messages, setMessages] = useState<Array<string>>([]);
  const [input, setInput] = useState<string>("");
  //   const [ws, setWs] = useState<WebSocket | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<string>("Connecting...");

  useEffect(() => {
    const webSocket = new WebSocket(WS_URL);
    ws.current = webSocket;

    webSocket.onopen = () => {
      console.log("Connection is open");
      setStatus("Connected");
    };
    webSocket.onerror = (err) => {
      console.error("Error: ", err);
      setStatus("Disconnected");
    };
    webSocket.onmessage = (event) => {
      setMessages((prevMessages) => [...prevMessages, event.data]);
    };
    webSocket.onclose = () => {
      console.log("Disconnected from WebSocket server");
      setStatus("Disconnected");
    };

    return () => {
      webSocket.close();
    };
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setInput(event.currentTarget.value);
  }

  function sendMessage(): void {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(input);
      setInput("");
    } else {
      console.log("WebSocket not connected.");
    }
  }

  return (
    <>
      <div className="Notifications">
        <h2>Chat notifications</h2>
        <p>{status}</p>
        <div className="messages">
          {messages.map((message: string, index: number): JSX.Element => {
            return <p key={index}>{message}</p>;
          })}
        </div>
        <input type="text" value={input} onChange={handleChange} 
        className="border border-gray-500 rounded p-1" />
        <button onClick={sendMessage}>send</button>
      </div>
    </>
  );
}
