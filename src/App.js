import React, { useState } from "react";
import './App.css';
import { BrowserRouter as Router, Routes, Route, Link, useParams } from "react-router-dom";

const App = () => {
  const [programs, setPrograms] = useState([]);
  const [clients, setClients] = useState([]);

  const createProgram = (name) => {
    setPrograms([...programs, { id: Date.now(), name }]);
  };

  const registerClient = (name) => {
    setClients([...clients, { id: Date.now(), name, enrolledPrograms: [] }]);
  };

  const enrollClient = (clientId, programId) => {
    setClients(clients.map(client => 
      client.id === clientId
        ? { ...client, enrolledPrograms: [...client.enrolledPrograms, programId] }
        : client
    ));
  };

  return (
    <Router>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Health Information System</h1>
        <nav className="flex gap-4 mb-6">
          <Link to="/">Home</Link>
          <Link to="/programs">Programs</Link>
          <Link to="/clients">Clients</Link>
          <Link to="/api/clients">API (View JSON)</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/programs" element={<Programs programs={programs} createProgram={createProgram} />} />
          <Route path="/clients" element={<Clients clients={clients} programs={programs} registerClient={registerClient} enrollClient={enrollClient} />} />
          <Route path="/profile/:clientId" element={<ClientProfile clients={clients} programs={programs} />} />
          <Route path="/api/clients" element={<ApiClients clients={clients} />} />
        </Routes>
      </div>
    </Router>
  );
};

const Home = () => (
  <div>Welcome to the Health Information System!</div>
);

const Programs = ({ programs, createProgram }) => {
  const [programName, setProgramName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (programName) {
      createProgram(programName);
      setProgramName("");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Create a Program</h2>
      <form onSubmit={handleSubmit} className="mb-4">
        <input value={programName} onChange={(e) => setProgramName(e.target.value)} placeholder="Program name" className="border p-2 mr-2" />
        <button type="submit" className="bg-blue-500 text-white p-2">Add Program</button>
      </form>

      <h3 className="text-lg font-semibold">Existing Programs:</h3>
      <ul>
        {programs.map(p => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  );
};

const Clients = ({ clients, programs, registerClient, enrollClient }) => {
  const [clientName, setClientName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (clientName) {
      registerClient(clientName);
      setClientName("");
    }
  };

  const filteredClients = clients.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Register a Client</h2>
      <form onSubmit={handleSubmit} className="mb-4">
        <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client name" className="border p-2 mr-2" />
        <button type="submit" className="bg-green-500 text-white p-2">Register</button>
      </form>

      <h3 className="text-lg font-semibold">Search Clients:</h3>
      <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..." className="border p-2 mb-4 w-full" />

      <h3 className="text-lg font-semibold">Registered Clients:</h3>
      <ul>
        {filteredClients.map(c => (
          <li key={c.id} className="border p-2 mb-2">
            <Link to={`/profile/${c.id}`} className="font-semibold">{c.name}</Link>
            <div>
              <label>Enroll to Program: </label>
              <select onChange={(e) => enrollClient(c.id, parseInt(e.target.value))}>
                <option value="">Select Program</option>
                {programs.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ClientProfile = ({ clients, programs }) => {
  const { clientId } = useParams();
  const client = clients.find(c => c.id === parseInt(clientId));

  if (!client) {
    return <div>Client not found.</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">{client.name}'s Profile</h2>
      <h3 className="text-lg font-semibold mt-4">Enrolled Programs:</h3>
      <ul>
        {client.enrolledPrograms.length > 0 ? (
          client.enrolledPrograms.map(pid => {
            const program = programs.find(p => p.id === pid);
            return program ? <li key={pid}>{program.name}</li> : null;
          })
        ) : (
          <li>No programs enrolled yet.</li>
        )}
      </ul>
    </div>
  );
};

const ApiClients = ({ clients }) => {
  return (
    <pre className="bg-gray-100 p-4 rounded">
      {JSON.stringify(clients, null, 2)}
    </pre>
  );
};

export default App;
