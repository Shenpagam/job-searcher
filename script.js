  const API_KEY = "5f06f80da3mshe66fe828223ced5p1a096cjsn1f235ebb263c";
      const jobsContainer = document.getElementById("jobs");
      const savedJobsContainer = document.getElementById("savedJobs");
      const loadMoreBtn = document.getElementById("loadMore");
      const viewSavedBtn = document.getElementById("viewSaved");

      let currentPage = 1;
      let lastQuery = { keyword: "", location: "" };
      let savedJobs = JSON.parse(localStorage.getItem("savedJobs")) || [];

      document
        .getElementById("searchForm")
        .addEventListener("submit", async (e) => {
          e.preventDefault();
          currentPage = 1;
          jobsContainer.innerHTML = "";
          savedJobsContainer.style.display = "none"; // Hide saved jobs when searching
          lastQuery.keyword = document.getElementById("keyword").value;
          lastQuery.location = document.getElementById("location").value;
          await fetchJobs();
        });

      loadMoreBtn.addEventListener("click", async () => {
        currentPage++;
        await fetchJobs();
      });

      viewSavedBtn.addEventListener("click", () => {
        displaySavedJobs();
      });

      async function fetchJobs() {
        const { keyword, location } = lastQuery;
        const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(
          keyword
        )}+in+${encodeURIComponent(location)}&page=${currentPage}&num_pages=1`;

        try {
          const res = await fetch(url, {
            method: "GET",
            headers: {
              "X-RapidAPI-Key": API_KEY,
              "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
            },
          });
          const data = await res.json();g
          if (data.data.length) {
            displayJobs(data.data);
            loadMoreBtn.style.display = "block";
            viewSavedBtn.style.display = "block"; // <-- Ensure view saved button is always visible
          } else {
            loadMoreBtn.style.display = "none";
          }
        } catch (error) {
          console.error("Error fetching jobs:", error);
          alert("Failed to load jobs. Check your API key or network.");
        }
      }

      function displayJobs(jobs) {
        jobs.forEach((job) => {
          const isSaved = savedJobs.some((j) => j.job_id === job.job_id);
          const jobEl = document.createElement("div");
          jobEl.className = "job";
          jobEl.innerHTML = `
          <h3>${job.job_title}</h3>
          <p>${job.job_description?.slice(0,500) || ""}...</p>
          <small>${job.employer_name} - ${job.job_city || ""}</small>
          <button class="${isSaved ? "saved" : ""}">
            ${isSaved ? "Saved" : "Save Job"}
          </button>
        `;
          const saveBtn = jobEl.querySelector("button");
          saveBtn.addEventListener("click", () => toggleSaveJob(job, saveBtn));
          jobsContainer.appendChild(jobEl);
        });
      }

      function toggleSaveJob(job, btn) {
        const index = savedJobs.findIndex((j) => j.job_id === job.job_id);
        if (index === -1) {
          savedJobs.push(job);
          btn.textContent = "Saved";
          btn.classList.add("saved");
        } else {
          savedJobs.splice(index, 1);
          btn.textContent = "Save Job";
          btn.classList.remove("saved");
        }
        localStorage.setItem("savedJobs", JSON.stringify(savedJobs));
      }

      function displaySavedJobs() {
        savedJobsContainer.innerHTML = "<h2>Saved Jobs</h2>";
        savedJobsContainer.style.display = "block";
        jobsContainer.innerHTML = ""; // Optional: clear current jobs
        loadMoreBtn.style.display = "none";

        if (savedJobs.length === 0) {
          savedJobsContainer.innerHTML += "<p>No saved jobs.</p>";
          return;
        }

        savedJobs.forEach((job) => {
          const jobEl = document.createElement("div");
          jobEl.className = "job";
          jobEl.innerHTML = `
          <h3>${job.job_title}</h3>
          <p>${job.job_description?.slice(0, 150) || ""}...</p>
          <small>${job.employer_name} - ${job.job_city || ""}</small>
          <button class="deleteBtn">Delete</button>
        `;
          const deleteBtn = jobEl.querySelector(".deleteBtn");
          deleteBtn.addEventListener("click", () => deleteSavedJob(job.job_id));
          savedJobsContainer.appendChild(jobEl);
        });
      }

      function deleteSavedJob(jobId) {
        savedJobs = savedJobs.filter((job) => job.job_id !== jobId);
        localStorage.setItem("savedJobs", JSON.stringify(savedJobs));
        displaySavedJobs();
      }