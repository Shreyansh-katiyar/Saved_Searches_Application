import { useEffect, useState } from "react";

// sample jobs data
const sampleJobs = [
  { id: 1, title: "Python Backend Engineer", location: "Bangalore", remote: false },
  { id: 2, title: "Senior Python Developer", location: "Bangalore", remote: true },
  { id: 3, title: "Frontend React Developer", location: "Mumbai", remote: true },
  { id: 4, title: "Fullstack Engineer", location: "Bangalore", remote: false },
  { id: 5, title: "Data Engineer", location: "Bangalore", remote: true },
];

function App() {
  // states
  const [label, setLabel] = useState("");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [remote, setRemote] = useState(false);
  const [minSalary, setMinSalary] = useState("");
  const [savedSearches, setSavedSearches] = useState([]);
  const [results, setResults] = useState([]);

  useEffect(() => {
    console.log("App loaded"); // debug
    fetchSavedSearches();
  }, []);

  // get data from api
  function fetchSavedSearches() {
    fetch("http://localhost:8000/api/v1/saved", {
      headers: { "X-User-Id": "demo-user" },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("saved searches: ", data);
        setSavedSearches(data);
      })
      .catch((err) => console.log(err));
  }

  // save button click
  const saveBtnClicked = (e) => {
    e.preventDefault();

    if (label === "") {
      alert("Label is required!");
      return;
    }

    let payload = {
      label: label,
      query_params: {
        q: keyword,
        location: location,
        remote: remote,
        min_salary: minSalary,
      },
    };

    fetch("http://localhost:8000/api/v1/saved-searches", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Id": "demo-user",
      },
      body: JSON.stringify(payload),
    }).then((res) => {
      if (res.ok) {
        alert("Saved!");
        setLabel("");
        fetchSavedSearches(); // call again to refresh
      } else {
        alert("Something went wrong");
      }
    });
  };

  // run search
  const runSearch = (id) => {
    fetch("http://localhost:8000/api/v1/saved-searches/" + id + "/run", {
      method: "POST",
      headers: { "X-User-Id": "demo-user" },
    })
      .then((res) => res.json())
      .then((data) => {
        // set form values
        setLabel(data.label);
        setKeyword(data.query_params.q || "");
        setLocation(data.query_params.location || "");
        setRemote(data.query_params.remote || false);
        setMinSalary(data.query_params.min_salary || "");

        // filter
        let finalJobs = [];
        for (let i = 0; i < sampleJobs.length; i++) {
          let job = sampleJobs[i];
          let match = true;
          if (data.query_params.q && !job.title.includes(data.query_params.q)) match = false;
          if (data.query_params.location && job.location !== data.query_params.location) match = false;
          if (data.query_params.remote && job.remote !== data.query_params.remote) match = false;

          if (match) {
            finalJobs.push(job);
          }
        }
        setResults(finalJobs);
      });
  };

  return (
    <div className="app-shell">
      <header>
        <h1>Saved Searches Application</h1>
        <p>Save query parameters with a label and replay them instantly.</p>
      </header>

      <main>
        <section className="panel">
          <h2>Create a saved search</h2>
          {/* forms */}
          <form className="search-form">
            <label>
              Label
              <input value={label} onChange={(e) => setLabel(e.target.value)} />
            </label>
            <label>
              Keyword
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </label>
            <label>
              Location
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
            <label className="checkbox-field">
              <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} />
              Remote friendly
            </label>
            <label>
              Minimum Salary
              <input type="number" value={minSalary} onChange={(e) => setMinSalary(e.target.value)} />
            </label>
            <button onClick={saveBtnClicked}>Save Search</button>
          </form>
        </section>

        <section className="panel">
          <h2>Saved searches</h2>
          <ul className="saved-list">
            {savedSearches.map((search) => {
              return (
                <li key={search.id}>
                  <div>
                    <strong>{search.label}</strong>
                  </div>
                  <button onClick={() => runSearch(search.id)}>Run</button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="panel">
          <h2>Search results</h2>
          <ul className="results-list">
            {results.map((job) => {
              return (
                <li key={job.id}>
                  <strong>{job.title}</strong>
                  <span>{job.location}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;
