export async function sendFile(ws: WebSocket, file:File):Promise<void>{
  const startTime = Date.now();
  const chunkSize = 1024*1024*4;
  let offset = 0;
  const fileId = crypto.randomUUID();
  ws.send(JSON.stringify({type:"file-start", id: fileId, name: file.name, size: file.size, MIME: file.type}));
  while(offset<file.size){
    const chunk = file.slice(offset, offset+chunkSize);
    // const buffer = await chunk.arrayBuffer();
    // ws.send(buffer);
    ws.send(chunk);
    let complete = Math.round((offset/file.size)*100);
    console.log(`${file.name}: ${complete}% completed`);
    offset+=chunkSize;
  }
  ws.send(JSON.stringify({type:file.type, id: fileId}));
  ws.send(JSON.stringify("end"));
  let endTime = Date.now();
  let elapsedTime = (endTime-startTime)/1000;
  console.log(`Finished in ${elapsedTime} seconds`);
}