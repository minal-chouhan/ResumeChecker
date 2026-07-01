import React from "react";
import "../style/home.scss";
import { Navigate } from "react-router-dom";

const UploadBox = ({ htmlFor, resumeInputRef }) => (
  <label className="file-label" htmlFor={htmlFor}>
    <div className="upload-box">
      <svg
        width="40"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path
          d="M12 3v10"
          stroke="#ffd1e8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 7l4-4 4 4"
          stroke="#ffd1e8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="3"
          y="13"
          width="18"
          height="6"
          rx="1"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.2"
        />
      </svg>

      <div className="upload-cta">
        Click to upload or drag & drop
      </div>

      <div style={{ fontSize: 12, marginTop: 6 }}>
        PDF or DOCX • max 5MB
      </div>
    </div>

    <input
      ref={resumeInputRef}
      hidden
      id={htmlFor}
      name="resume"
      type="file"
      accept=".pdf,.doc,.docx"
    />
  </label>
);

const LeftColumn = ({ jobDescription, setJobDescription }) => (
  <div className="left">
    <div className="target-header">
      <div className="target-title">Target Job Description</div>
      <div className="badge required">REQUIRED</div>
    </div>

    <div className="target-box">
      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        name="jobDescription"
        id="jobDescription"
        placeholder="Paste the full job description here..."
      />
    </div>

    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        color: "#9fb0c8",
        fontSize: 12,
      }}
    >
      {jobDescription.length} / 5000 chars
    </div>
  </div>
);

const RightColumn = ({
  resumeInputRef,
  selfDescription,
  setSelfDescription,
  handleGenerateReport,
}) => (
  <div className="right">
    <div className="input-group">
      <label style={{ fontSize: 14, fontWeight: 600 }}>
        Your Profile
        <span
          style={{
            fontSize: 12,
            color: "#ff9adf",
            marginLeft: 8,
          }}
        >
          best results
        </span>
      </label>

      <UploadBox
        htmlFor="resume"
        resumeInputRef={resumeInputRef}
      />
    </div>

    <div className="input-group">
      <label htmlFor="selfDescription">
        Quick Self-Description
      </label>

      <textarea
        value={selfDescription}
        onChange={(e) => setSelfDescription(e.target.value)}
        name="selfDescription"
        id="selfDescription"
        placeholder="Briefly describe your experience, key skills, and years of experience"
      />
    </div>

    <div style={{ marginTop: "auto" }}>
      <button
        onClick={handleGenerateReport}
        className="button primary-button"
      >
        Generate My Interview Strategy
      </button>
    </div>
  </div>
);

const InterviewUI = ({
  resumeInputRef,
  handleGenerateReport,
  jobDescription,
  selfDescription,
  setJobDescription,
  setSelfDescription,
  reports,
  navigate,
  error,
}) => {
  return (
    <main className="home">
      <div className="card">
        <div className="header">
          <h1>
            Create Your Custom{" "}
            <span className="accent">
              Interview Plan
            </span>
          </h1>

          <p>
            Let our AI analyze the job requirements and
            your unique profile to build a winning
            strategy.
          </p>
        </div>

        <div className="interview-input-group">
          <LeftColumn
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
          />

          <RightColumn
            resumeInputRef={resumeInputRef}
            selfDescription={selfDescription}
            setSelfDescription={setSelfDescription}
            handleGenerateReport={handleGenerateReport}
          />
        </div>
        {error && (
          <div className="form-error">
            {error}
          </div>
        )}
{/* Recent Reports List*/}
{reports && reports.length > 0 && (
  <section className="recent-reports">
    <h2>My Recent Interview Plans</h2>
    <ul className="reports-list">
      {reports.map((report) => (
        <li 
          key={report._id} 
          className="report-item" 
          onClick={() => navigate(`/interview/${report._id}`)} // Made navigation dynamic
        >
          <h3>{report.title || 'Untitled Position'}</h3>
          {/* Fixed missing parenthesis and brace syntax */}
          <p className="report-meta">
            Generated on {new Date(report.createdAt).toLocaleDateString()}
          </p>
          <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>
            Match Score: {report.matchScore ?? 0}%
          </p>
        </li>
      ))}
    </ul>
  </section>
)}

        <div
          style={{
            marginTop: 12,
            fontSize: 12,
            color: "#6b7b90",
          }}
        >
          AI-Powered Strategy Generation • Approx 30s
        </div>
      </div>
    </main>
  );
};

export default InterviewUI;