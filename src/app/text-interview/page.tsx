export const dynamic = 'force-dynamic'
import React from "react";
import ProfessionalInterview from "@/components/Interview";

const TextInterviewPage = () => {
    return (
        <div>
            <ProfessionalInterview textOnly={true} />
        </div>
    );
};

export default TextInterviewPage;