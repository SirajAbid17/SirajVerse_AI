import React, { useState, useContext, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { FaExternalLinkAlt } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthUserContext } from "../Context/Authcontext";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Jobs() {
  const { serveruri } = useContext(AuthUserContext);
  const [query, setQuery] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);

  
  useEffect(() => {
    if (!serveruri || initialLoaded) return;

    const fetchInitialJobs = async () => {
      setLoading(true);
      try {
        const response = await axios.post(
          `${serveruri}/api/jobs/search`,
          { query: "", maxResults: 10 },
          { withCredentials: true }
        );

        if (response.data.success && response.data.jobs.length > 0) {
          setJobs(response.data.jobs);
        }
      } catch (error) {
        console.error("INITIAL LOAD ERROR:", error);
      } finally {
        setLoading(false);
        setInitialLoaded(true);
      }
    };

    fetchInitialJobs();
  }, [serveruri, initialLoaded]);


  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) {
      toast.warning("Please enter a job title or keyword.");
      return;
    }

    setSearching(true);
    setJobs([]);
    setLoading(true);
    setHasSearched(true);

    try {
      const response = await axios.post(
        `${serveruri}/api/jobs/search`,
        { query: query.trim(), maxResults: 20 },
        { withCredentials: true }
      );

      if (response.data.success && response.data.jobs.length > 0) {
        setJobs(response.data.jobs);
        toast.success(`${response.data.jobs.length} jobs found!`);
      } else {
        toast.info("No jobs found. Try different keywords.");
      }
    } catch (error) {
      console.error("SEARCH ERROR:", error);
      toast.error(
        error?.response?.data?.message || "Search failed. Check backend."
      );
    } finally {
      setSearching(false);
      setLoading(false);
    }
  };

  
  const handleLoadMore = async () => {
    if (loading) return;

    setLoading(true);

    try {
      const moreQuery = query.trim()
        ? `${query.trim()} jobs hiring urgently`
        : "latest jobs hiring urgently";

      const response = await axios.post(
        `${serveruri}/api/jobs/search`,
        { query: moreQuery, maxResults: 20 },
        { withCredentials: true }
      );

      if (response.data.success && response.data.jobs.length > 0) {
        const existingUrls = new Set(jobs.map((j) => j.url));
        const newJobs = response.data.jobs
          .filter((j) => !existingUrls.has(j.url))
          .slice(0, 10);

        if (newJobs.length > 0) {
          setJobs((prev) => [...prev, ...newJobs]);
          toast.success(`${newJobs.length} more jobs loaded!`);
        } else {
          toast.info("No new jobs found.");
        }
      } else {
        toast.info("No more jobs available.");
      }
    } catch (error) {
      console.error("LOAD MORE ERROR:", error);
      toast.error("Failed to load more jobs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />

      <Navbar />

     
      <div className="min-h-screen bg-gray-50 pt-[140px] sm:pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto">
         
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Find Your Next Job
          </h1>
          <p className="text-gray-600 mb-6">
            Powered by{" "}
            <span className="font-semibold text-blue-600">Tavily Search</span>
          </p>

        
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-2 mb-8"
          >
            <div className="flex-1 flex items-center bg-white border border-gray-300 rounded-full px-4 py-3 shadow-sm">
              <FiSearch className="text-gray-400 mr-3" size={20} />
              <input
                type="text"
                placeholder="e.g., React Developer, Data Engineer, Marketing..."
                className="w-full outline-none text-gray-700"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {searching ? "Searching..." : "Search Jobs"}
            </button>
          </form>

         
          {jobs.length > 0 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                Showing <strong>{jobs.length}</strong> jobs
                {!hasSearched && " (latest jobs)"}
              </p>

              {jobs.map((job) => (
                <a
                  key={job.id}
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition group"
                >
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-semibold text-blue-700 group-hover:underline pr-4">
                      {job.title}
                    </h3>
                    <FaExternalLinkAlt
                      className="text-gray-400 group-hover:text-blue-500 mt-1 flex-shrink-0"
                      size={14}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                    {job.snippet}
                  </p>
                  <span className="inline-block mt-3 text-xs text-gray-400 truncate max-w-full">
                    {job.url}
                  </span>
                </a>
              ))}

              
              <div className="flex justify-center pt-6">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-8 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-full font-semibold hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-400 transition"
                >
                  {loading ? "Loading..." : "Load 10 More Jobs"}
                </button>
              </div>
            </div>
          )}

         
          {loading && jobs.length === 0 && !hasSearched && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-lg">Loading latest jobs...</p>
            </div>
          )}

       
          {!loading && jobs.length === 0 && hasSearched && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-lg">No jobs found for "{query}"</p>
              <p className="text-sm mt-2">
                Try different keywords or check back later.
              </p>
            </div>
          )}
        </div>
      </div>

    
      <Footer />
    </>
  );
}