import { useState } from "react";

export default function StudentView() {
  const [id, setId] = useState("");
  const [data, setData] = useState(null);

  const fetchStudent = async () => {
    const res = await fetch(`:5000/api/student/${id}`);
    const json = await res.json();
    setData(json);
  };

  return (
    <div>
      <h2>Student Result Portal</h2>
      <input
        placeholder="Enter Student ID (S001)"
        value={id}
        onChange={e => setId(e.target.value)}
      />
      <button onClick={fetchStudent}>Search</button>

      {data && (
        <div>
          <h3>{data.name}</h3>
          <p>Semester: {data.semester}</p>
          <h4>Marks</h4>
          {Object.entries(data.marks).map(([sub, mark]) => (
            <p key={sub}>{sub}: {mark}</p>
          ))}
          <h3>Total: {data.total}</h3>
          <h3>Percentage: {data.percentage}%</h3>
        </div>
      )}
    </div>
  );
}
