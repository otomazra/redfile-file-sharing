import { useState } from "react";
import type { JSX } from "react";

export default function FileUploader() {
  const [files, setFiles] = useState<Array<File>>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.currentTarget.files) {
      const fileList: Array<File> = Array.from(e.currentTarget.files);
      setFiles((prevFiles: Array<File>): Array<File> => {
        return [...prevFiles, ...fileList];
      });
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFiles: Array<File> = Array.from(e.dataTransfer.files);
    setFiles(droppedFiles);
    console.log("Dropped files: ", droppedFiles);
    console.log("files state: ", setFiles);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div>
      <input type="file" onChange={handleInputChange} />
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border border-blue-700 border-[2px] rounded p-20 w-[50%] bg-blue-100 hover:bg-blue-300"
      >
        <p>Drop files here</p>
        <ul>
          {files.map((file: File, index: number) => {
            return <li key={index}>{file.name}</li>;
          })}
        </ul>
      </div>
      <button>Send</button> 
      {/* Send files to server. Manage it with props
      functions from the connection component (create it) */}
    </div>
  );
}
