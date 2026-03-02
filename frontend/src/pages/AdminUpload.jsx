import { useState } from "react";

export default function AdminUpload() {
  const [jsonText, setJsonText] = useState("");

  const uploadData = async () => {
    const data = JSON.parse(jsonText);

    await fetch(":5000/api/upload-json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    alert("Uploaded Successfully!");
  };

  return (
    <div>
      <h2>Admin Upload Student Data (JSON)</h2>
      <textarea
        rows="15"
        cols="80"
        value={jsonText}
        onChange={e => setJsonText(e.target.value)}
        placeholder="Paste JSON here (array of students)"
      />
      <br />
      <button onClick={uploadData}>Upload</button>
    </div>
  );
}
