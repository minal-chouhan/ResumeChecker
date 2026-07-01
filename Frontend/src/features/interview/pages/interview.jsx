
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview.js";

const Interview = () => {
  const [section, setSection] = useState("technical");

  const {
    report,
    loading,
    getReportById,
    getResumePdf,
  } = useInterview();

  const { interviewId } = useParams();

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  if (loading) {
    return (
      <main className="loading-screen">
        <h1>Loading interview plan...</h1>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="interview-page">
        <div className="container">
          <h2>No interview report loaded.</h2>
          <p>Please return to the dashboard and select a report.</p>
        </div>
      </main>
    );
  }

  const currentReport = report;

  return (
    <div className="interview-page">
      <div className="container">
        {/* LEFT PANEL */}
        <div className="panel left-panel">
          <div
            className={`nav-chip ${
              section === "technical" ? "active" : ""
            }`}
            onClick={() => setSection("technical")}
          >
            Technical Questions
          </div>

          <div
            className={`nav-chip ${
              section === "behavioral" ? "active" : ""
            }`}
            onClick={() => setSection("behavioral")}
          >
            Behavioral Questions
          </div>

          <div
            className={`nav-chip ${section === "plan" ? "active" : ""}`}
            onClick={() => setSection("plan")}
          >
            Road Map
          </div>

          <button
            onClick={() => getResumePdf(interviewId)}
            className="button primary-button download-btn"
          >
            Download Resume
          </button>
        </div>

        {/* CENTER PANEL */}
        <div className="panel center-panel">
          <div className="main-card">
            {section === "technical" && (
              <div style={{ width: "100%" }}>
                <h3>Technical Questions</h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  {currentReport.technicalQuestions?.map((q, idx) => (
                    <div key={idx} className="question">
                      <div style={{ fontWeight: 700 }}>
                        {q.question}
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          marginTop: 6,
                        }}
                      >
                        <strong>Intention:</strong> {q.intention}
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <strong>Answer:</strong> {q.answer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === "behavioral" && (
              <div style={{ width: "100%" }}>
                <h3>Behavioral Questions</h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  {currentReport.behavioralQuestions?.map((q, idx) => (
                    <div key={idx} className="question">
                      <div style={{ fontWeight: 700 }}>
                        {q.question}
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          marginTop: 6,
                        }}
                      >
                        <strong>Intention:</strong> {q.intention}
                      </div>

                      <div style={{ marginTop: 8 }}>
                        <strong>Answer:</strong> {q.answer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === "plan" && (
              <div style={{ width: "100%" }}>
                <h3>Preparation Plan</h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  {currentReport.preparationPlan?.map((day, idx) => (
                    <div key={idx} className="question">
                      <div style={{ fontWeight: 700 }}>
                        Day {day.day}: {day.focus}
                      </div>

                      <ul>
                        {day.tasks?.map((task, i) => (
                          <li key={i}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="panel right-panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontWeight: 700 }}>Skill Gaps</div>

            <div className="chip">
              {currentReport.matchScore}% Match
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginTop: 12,
            }}
          >
            {currentReport.skillGaps?.map((skill, idx) => (
              <div
                key={idx}
                className={`chip skill-chip ${skill.severity}`}
              >
                {skill.skill}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interview;
