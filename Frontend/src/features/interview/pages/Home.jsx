import React,{useState, useRef} from 'react'
import "../style/home.scss"
import InterviewUI from '../ui/InterviewUI'
import { useInterview } from '../hooks/useInterview'
import {useNavigate} from 'react-router-dom'

const Home = () => {

  const {loading,generateReport,reports,error} = useInterview()
  const [jobDescription, setJobDescription] = useState("")
  const [selfDescription, setSelfDescription] = useState("")
  const [localError, setLocalError] = useState(null)
  const resumeInputRef = useRef()
  
  const navigate = useNavigate()

  const handleGenerateReport = async () => {
    setLocalError(null)
    const resumeFile = resumeInputRef.current?.files?.[0]

    if (!resumeFile) {
      setLocalError("Please upload your resume file before generating a report.")
      return
    }

    if (!jobDescription.trim() || !selfDescription.trim()) {
      setLocalError("Job description and self-description are required.")
      return
    }

    try {
      const report = await generateReport({
        jobDescription,
        selfDescription,
        resumeFile,
      })

      if (!report?._id) {
        setLocalError("Unable to generate report. Please try again.")
        return;
      }

      navigate(`/interview/${report._id}`);
    } catch (error) {
      console.error(error);
      setLocalError(error.response?.data?.message || error.message || "Something went wrong.")
    }
  };

if(loading){
    return(
        <main className='loading-screen'>
            <h1>Loading your intreview plan...</h1>
        </main>
    )
}
  return <InterviewUI
    resumeInputRef={resumeInputRef}
    handleGenerateReport={handleGenerateReport}
    jobDescription={jobDescription}
    selfDescription={selfDescription}
    setJobDescription={setJobDescription}
    setSelfDescription={setSelfDescription}
    reports={reports}
    navigate={navigate}
    error={localError || error}
  />
}

export default Home
