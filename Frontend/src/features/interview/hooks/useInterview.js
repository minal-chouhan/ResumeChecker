import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api";

import {
    useContext,
    useEffect,
    useCallback,
    useState
} from "react";

import { InterviewContext } from "../interview.context";
import { useParams } from "react-router";

// Custom Hook
export const useInterview = () => {
    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error(
            "useInterview must be used within an InterviewProvider"
        );
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;
    const [error, setError] = useState(null);

    // Generate Interview Report
    const generateReport = useCallback(
        async ({
            jobDescription,
            selfDescription,
            resumeFile
        }) => {
            setLoading(true);

            try {
                const response =
                    await generateInterviewReport({
                        jobDescription,
                        selfDescription,
                        resumeFile
                    });

                if (!response) {
                    setError("Failed to generate interview report.")
                    return null;
                }

                const report = response.interviewReport || response;
                setReport(report);
                setError(null);

                return report;
            } catch (error) {
                console.error("generateReport error:", error)
                setError(error.response?.data?.message || error.message || "Failed to generate interview report.")
                return null;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setReport]
    );

    // Get Single Report
    const getReportById = useCallback(
        async (interviewId) => {
            setLoading(true);

            try {
                const response =
                    await getInterviewReportById(
                        interviewId
                    );

                setReport(response.interviewReport);

                return response.interviewReport;
            } catch (error) {
                console.log(error);
                return null;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setReport]
    );

    // Get All Reports
    const getReports = useCallback(
        async () => {
            setLoading(true);

            try {
                const response =
                    await getAllInterviewReports();

                setReports(response.interviewReports);

                return response.interviewReports;
            } catch (error) {
                console.log(error);
                return null;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setReports]
    );

    // Download Resume PDF
    const getResumePdf = useCallback(
        async (interviewReportId) => {
            setLoading(true);

            try {
                const response =
                    await generateResumePdf({
                        interviewReportId
                    });

                const url =
                    window.URL.createObjectURL(
                        new Blob([response], {
                            type: "application/pdf"
                        })
                    );

                const link =
                    document.createElement("a");

                link.href = url;
                link.setAttribute(
                    "download",
                    `resume_${interviewReportId}.pdf`
                );

                document.body.appendChild(link);
                link.click();

                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        },
        [setLoading]
    );

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId);
        } else {
            getReports();
        }
    }, [interviewId, getReportById, getReports]);

    return {
        loading,
        report,
        reports,
        error,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    };
};