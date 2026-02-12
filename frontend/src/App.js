import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [items, setItems] = useState([]);
  const [apiStatus, setApiStatus] = useState('loading');

  useEffect(() => {
    fetch('http://localhost:8000/api/items')
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items);
        setApiStatus('connected');
      })
      .catch(() => setApiStatus('error'));
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>NachoCheese River</h1>
        <p className="status">
          Backend status: <span className={apiStatus}>{apiStatus}</span>
        </p>
        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong> &mdash; {item.description}
            </li>
          ))}
        </ul>
      </header>
    </div>
  );
}

export default App;
