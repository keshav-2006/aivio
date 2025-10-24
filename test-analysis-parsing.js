// Test file to verify analysis parsing with the sample response
// This tests the exact response structure you provided

const sampleResponse = {
    "response": {
        "object": "realtime.response",
        "id": "resp_CI6jnkrKEo6djlvPAUkn2",
        "status": "completed",
        "status_details": null,
        "output": [
            {
                "id": "item_CI6jntW3QaP19STNMMjek",
                "type": "message",
                "status": "completed",
                "role": "assistant",
                "content": [
                    {
                        "type": "output_text",
                        "text": "{\"audio_analysis\": {\"pronunciation\": 8, \"diction\": 7, \"intonation\": 7, \"communication_clarity\": 8, \"tone\": 7, \"pitch\": 6, \"rhythm\": 7}, \"speech_to_text_analysis\": {\"grammar\": 8, \"vocabulary\": 7, \"problem_solving\": 6, \"analytical_thinking\": 7, \"cognitive_ability\": 7, \"technical_knowledge\": 8, \"communication_effectiveness\": 7}, \"behavioral_analysis\": {\"confidence\": 8, \"presence\": 7, \"engagement\": 8, \"leadership_qualities\": 6, \"adaptability\": 7, \"stress_management\": 8}, \"overall_score\": 7, \"strengths\": [\"clear pronunciation\", \"good technical knowledge\", \"effective communication\", \"high confidence and engagement\"], \"areas_for_improvement\": [\"enhance diction and articulation\", \"vary tone and pitch more\", \"improve problem-solving approach\", \"develop leadership qualities\"], \"detailed_feedback\": \"You demonstrated clear pronunciation and good technical knowledge, which effectively supported your communication. Your confidence and engagement were particularly strong points. However, enhancing your diction and articulation would make your speech even clearer. Additionally, varying your tone and pitch could keep the listener more engaged. Developing a more structured problem-solving approach and leadership qualities would strengthen your analytical responses.\", \"recommendations\": [\"focus on clear articulation and enunciation\", \"practice varying your vocal tone and pitch\", \"work on structured problem-solving techniques\", \"develop leadership and team management skills\"]}"
                    }
                ]
            }
        ],
        "conversation_id": null,
        "output_modalities": [
            "text"
        ],
        "max_output_tokens": "inf",
        "audio": {
            "output": {
                "format": {
                    "type": "audio/pcm",
                    "rate": 24000
                },
                "voice": "alloy"
            }
        },
        "usage": {
            "total_tokens": 1120,
            "input_tokens": 861,
            "output_tokens": 259,
            "input_token_details": {
                "text_tokens": 570,
                "audio_tokens": 291,
                "image_tokens": 0,
                "cached_tokens": 0,
                "cached_tokens_details": {
                    "text_tokens": 0,
                    "audio_tokens": 0,
                    "image_tokens": 0
                }
            },
            "output_token_details": {
                "text_tokens": 259,
                "audio_tokens": 0
            }
        },
        "metadata": {
            "response_purpose": "interview_analysis",
            "analysis_type": "comprehensive_evaluation"
        }
    }
};

// Simulate the text extraction logic from WebRTC service
function extractAnalysisText(response) {
    let analysisText = '';
    if (response.output && response.output.length > 0) {
        const outputItem = response.output[0];
        if (outputItem.content && outputItem.content.length > 0) {
            const textContent = outputItem.content.find((c) => c.type === 'output_text');
            if (textContent && textContent.text) {
                analysisText = textContent.text;
            }
        }
    }
    return analysisText;
}

// Test the parsing
function testAnalysisParsing() {
    console.log('🧪 Testing Analysis Parsing with Sample Response');
    console.log('================================================');
    
    // Extract text from response
    const analysisText = extractAnalysisText(sampleResponse.response);
    console.log('✅ Extracted analysis text:', analysisText.substring(0, 100) + '...');
    
    // Test JSON parsing
    try {
        const analysisData = JSON.parse(analysisText);
        console.log('✅ JSON parsing successful!');
        console.log('📊 Parsed analysis data:');
        console.log('  - Overall Score:', analysisData.overall_score);
        console.log('  - Audio Analysis:', Object.keys(analysisData.audio_analysis).length, 'metrics');
        console.log('  - Speech-to-Text Analysis:', Object.keys(analysisData.speech_to_text_analysis).length, 'metrics');
        console.log('  - Behavioral Analysis:', Object.keys(analysisData.behavioral_analysis).length, 'metrics');
        console.log('  - Strengths:', analysisData.strengths.length, 'items');
        console.log('  - Areas for Improvement:', analysisData.areas_for_improvement.length, 'items');
        console.log('  - Recommendations:', analysisData.recommendations.length, 'items');
        
        // Test specific values
        console.log('\n📈 Sample Scores:');
        console.log('  - Pronunciation:', analysisData.audio_analysis.pronunciation);
        console.log('  - Grammar:', analysisData.speech_to_text_analysis.grammar);
        console.log('  - Technical Knowledge:', analysisData.speech_to_text_analysis.technical_knowledge);
        console.log('  - Confidence:', analysisData.behavioral_analysis.confidence);
        console.log('  - Presence:', analysisData.behavioral_analysis.presence);
        
        console.log('\n💪 Strengths:');
        analysisData.strengths.forEach((strength, index) => {
            console.log(`  ${index + 1}. ${strength}`);
        });
        
        console.log('\n🎯 Areas for Improvement:');
        analysisData.areas_for_improvement.forEach((area, index) => {
            console.log(`  ${index + 1}. ${area}`);
        });
        
        console.log('\n✅ Analysis parsing test completed successfully!');
        
    } catch (error) {
        console.error('❌ JSON parsing failed:', error.message);
        console.log('Raw text that failed to parse:', analysisText);
    }
}

// Run the test
testAnalysisParsing();

console.log(`
🔧 Fix Summary:
===============

The issue was that the analysis response comes through the 'response.done' event
with the JSON text nested in: response.output[0].content[0].text

The fix:
1. Extract text from the correct location in response.done handler
2. Pass the extracted text to the analysis_response_done event
3. Use the extracted text instead of the accumulated buffer

This ensures the complete JSON is parsed correctly without truncation.
`);
