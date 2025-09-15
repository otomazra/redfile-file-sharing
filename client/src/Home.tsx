import React from "react";
import FileUploader from "./components/FileUploader.tsx";
import Notifications from "./components/Notifications";

export default function Home(){


    return(
        <div className="flex gap-10 justify-between items-end">
            <Notifications />
            <FileUploader />
        </div>
    )
}