import express from "express";
import { readFileSync } from "fs";
import { existsSync } from "fs";
// import { createServer } from "https"; //secure
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = 3000;

// console.log("cert.pem is real: " + existsSync("cert.pem"));
// console.log("key.pem is real: " + existsSync("key.pem"));

// const options = {
//   cert: readFileSync("cert.pem"),
//   key: readFileSync("key.pem"),
// };

// const httpsServer = createServer(options, app); //secure
const httpsServer = createServer(app);
const wsServer = new WebSocketServer({ server: httpsServer });

const users = new Map<string, WebSocket>();

wsServer.on("connection", function connection(ws: WebSocket): void {
  console.log("New client connected");
  let userId: string = uuidv4();
  console.log(`Client ID set as ${userId}`);

  users.set(userId, ws);

  ws.on("message", function message(data: WebSocket.RawData, isBinary: boolean): void {
    if(isBinary){
      console.log("We received Something binary");
      wsServer.clients.forEach(client=>{
        if(client !== ws && client.readyState === WebSocket.OPEN){
          client.send(data);
          console.log("Chunk sent");
        }
      })
    }else {
      const message: string = data.toString().trim();
    // if (!userId && message.startsWith("ID:")) {
    //   userId = message.split(":")[1]?.trim() as string;
    //   ws.send(`Welcome to our chat, ${userId}`);
    //   return;
    // Message must be sent in formats:
    // 'ALL: message' - sent to everyone
    // 'TO:<userId>:message' - sent to one peculiar person
    // }
    // if (message.startsWith("ALL:")) {
    //   const mesg = message.substring(4).trim();
    //   // Send to everyone except sender
    //   users.forEach((wsClient, id) => {
    //     if (id !== userId && wsClient.readyState === WebSocket.OPEN) {
    //       wsClient.send(`[Sent by ${userId}]: ${mesg}`);
    //     }
    //   });
    // } else if (message.startsWith("TO:")) {
    if (message) {
      if (message.startsWith("TO:")) {
        const fragments: Array<string> = message.split(":");
        if (fragments[1]) {
          const endId: string = fragments[1].trim();
          const mesg: string = fragments.slice(2).join(":");
          const endSocket: WebSocket | undefined = users.get(endId);
          if (endSocket && endSocket.readyState === WebSocket.OPEN) {
            endSocket.send(
              `[Sent by ${userId} personally to ${endId}: ${mesg}]`
            );
          } else {
            ws.send(`User ${endId} offline or does not exist`);
          }
        } else {
          ws.send(`Invalid message format`);
        }
      }else {
        wsServer.clients.forEach(client=>{
          if(client!==ws && client.readyState === WebSocket.OPEN){
            client.send(message.trim());
          }
        })
      }
    }
  }

    // console.log(`Received message: ${message}`);
  });
  ws.on("close", (): void => {
    if (userId) {
      users.delete(userId);
      console.log(`Client disconnected`);
    }
  });
});

app.get("/", (req, res) => {
  res.json("Hello there. Enter your name");
});

// httpsServer.listen(PORT, '192.168.100.3', () => {     // For mobile solution 1
httpsServer.listen(PORT, () => {
  console.log("Listening to port " + PORT);
});
