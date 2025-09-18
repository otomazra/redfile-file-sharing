import { useState, useEffect, useRef } from "react";
import type { JSX } from "react";
import * as action from "../functions.ts";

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
// const WS_URL = "ws://192.168.100.9:3000";   //  For mobile solution 1

export default function Home() {
  // const [messages, setMessages] = useState<Array<string>>([]);
  // const [input, setInput] = useState<string>("");
  const ws = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<string>("Connecting...");
  const reconnectTimeout = useRef<number | null>(null);
  const [files, setFiles] = useState<Array<File>>([]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      ws.current?.close();
    };
  }, []);

  function connect() {
    setStatus("Connecting...");
    const webSocket: WebSocket | null = new WebSocket(WS_URL);
    ws.current = webSocket;

    webSocket.onopen = () => {
      console.log("Connection is open");
      setStatus("Connected");
    };
    webSocket.onerror = (err) => {
      console.error("Error: ", err);
      setStatus("Disconnected");
    };
    webSocket.onmessage = (event: MessageEvent) => {
      // setMessages((prevMessages) => [...prevMessages, event.data]);
      // console.log("We received a text message: ", event.data);
    };
    webSocket.onclose = () => {
      console.log("Disconnected from WebSocket server");
      setStatus("Disconnected");
      //   reconnectTimeout.current = setTimeout(()=>{
      //   connect();
      // }, 3000);
    };
  }

  // function sendMessage(): void {
  //   if (ws.current && ws.current.readyState === WebSocket.OPEN) {
  //     ws.current.send(input);
  //     setInput("");
  //   } else {
  //     console.log("WebSocket not connected.");
  //   }
  // }

  const handleDrop = (event: React.DragEvent<HTMLInputElement>):void => {
    event.preventDefault();
    if (event.dataTransfer.files) {
      const fileList: FileList = event.dataTransfer.files;
      setFiles((prevFiles): Array<File> => {
        return [...prevFiles, ...fileList];
      });
    }
    console.log(files);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>):void => {
    event.preventDefault();
    console.log("event.currentTarget", event.currentTarget);
    console.log("event.currentTarget.files", event.currentTarget.files);
    if (event.currentTarget.files) {
      const fileList: FileList = event.currentTarget.files;
      setFiles((prevFiles): Array<File> => {
        return [...prevFiles, ...fileList];
      });
    }
    console.log(files);
  };

  const handleClick= (): void=>{
    files.map((file:File):void=>{
      if(ws.current){
        console.log("Sending file", file.name)
        action.sendFile(ws.current, file);
      }
    })
    setFiles([]);
  }

  return (
    <div className="flex gap-10 justify-center items-center border border-black h-[60vh]">
      {/* <div className="Notifications border border-black">
        <h2>Chat notifications</h2>
        <p>{status}</p>
        <div className="messages border">
          {messages.map((message: string, index: number): JSX.Element => {
            return <p key={index}>{message}</p>;
          })}
        </div>
        <input
          className="border border-gray-300"
          type="text"
          // value={input}
          // onChange={handleInputChange}
        />
        <button onClick={sendMessage}>send</button>
      </div> */}
      {/* File Upload */}
        <p>{status}</p>
      <div className="flex  gap-10 p-5 border border-black">
        <div>
          <div className=" flex flex-col items-center justify-center gap-10 border border-green-600 h-full">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border border-red-300 w-xl h-[50%]
               flex justify-center items-center bg-blue-200 hover:bg-blue-400"
            >
              <p className="text-xl text-blue-700">Drop your files Here</p>
            </div>
            <input
              type="file"
              onChange={handleFileInput}
              placeholder="Browse files to send"
              // value={fileInput?.name}
              className="w-[50%] p-2 px-10 border border-blue-200 text-center cursor-pointer hover:bg-gray-200"
              multiple
            />
          </div>
        </div>
        <div className="max-w-[200px] border">
          <p>Uploaded files ready to be sent:</p>
          <ol>
            {files.map((file: File, index) => {
              return <li key={index}>{file.name}</li>
            })}
          </ol>
          <button className="border bg-blue-400 hover:bg-blue-700 " onClick={handleClick}>Send files</button>
          <button className="border bg-red-400 hover:bg-red-700" onClick={()=>{console.log(files)}}>Show uploaded files</button>

        </div>
      </div>
    </div>
  );
}
