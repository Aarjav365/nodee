import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { GeneratedGraph, EntityType, RatingAttributes, HistoricalDataPoint, NodeData } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const groundedModel = "gemini-2.5-flash";
const proModel = "gemini-2.5-pro";
const chatModel = "gemini-2.5-flash";

const generationConfig = {
    temperature: 0.7,
};

const handleGeminiError = (error: unknown, defaultMessage: string): Error => {
    console.error("Gemini API Error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('quota')) {
        return new Error("API quota exceeded. Please check your plan and billing details.");
    }
    
    if (error instanceof SyntaxError) {
        return new Error("Failed to parse structured data from the model. It might be in an incorrect format.");
    }
    
    return new Error(defaultMessage);
};


export interface NodeGenerationResult {
    graph: GeneratedGraph;
    citations: { title: string; uri: string }[];
}

const entityTypesList = [
    'Stock/Equity', 'Mutual Fund House/AMC', 'Financial Institution', 
    'Financial Report', 'Market Instrument', 'Market Index', 
    'Regulatory Body', 'Person', 'Rating', 'General'
];

export const getGroundedKnowledge = async (prompt: string): Promise<NodeGenerationResult> => {
    try {
        // Step 1: Get grounded summary from Google Search
        const groundingResult = await ai.models.generateContent({
            model: groundedModel,
            contents: [{
                role: 'user',
                parts: [{ text: `As a financial analyst, conduct a thorough analysis of the topic: "${prompt}". Synthesize information from at least 5-7 diverse, up-to-date sources. Provide a detailed summary covering key financial metrics, market position, recent news, and future outlook. Your response will be used to generate a structured knowledge graph.` }]
            }],
            config: {
                ...generationConfig,
                tools: [{ googleSearch: {} }],
            }
        });

        const summary = groundingResult.text;
        const citations = groundingResult.candidates?.[0]?.groundingMetadata?.groundingChunks
            ?.map((chunk: any) => chunk.web)
            .filter((web) => web && web.uri && web.title) || [];
        
        if (!summary || citations.length === 0) {
            throw new Error("Could not retrieve sufficient information from Google Search. Please try a different topic.");
        }

        // Step 2: Structure the summary into a graph
        const structuringPrompt = `You are a sophisticated financial analysis system that structures research into a knowledge graph.
Based on the provided summary and sources, perform the following tasks:
1.  **Extract Entities**: Identify up to 7 of the most critical financial entities (e.g., companies, funds, people, reports, regulations).
2.  **Classify Entities**: For each entity, classify it into ONE of the following types: ${entityTypesList.join(', ')}.
3.  **Create Summaries & Attributes**: For each entity, create:
    a. A short, descriptive label.
    b. A concise, one-sentence summary.
    c. A JSON **string** of core attributes specific to its type. For example:
        - A 'Stock/Equity' could have attributes: '{"ticker": "MSFT", "exchange": "NASDAQ"}'.
        - A 'Mutual Fund House/AMC' could have attributes: '{"aum": "$1.2T"}'.
        - If no specific attributes are found, you MUST provide an empty JSON object string: '{}'.
4.  **Link Citations**: For each entity, identify the most relevant sources from the provided list and include their zero-based indices.
5.  **Define Relationships**: Define significant, direct relationships between these entities as edges. Focus on causal, hierarchical, or transactional connections.

CONTEXT SUMMARY:
---
${summary}
---

AVAILABLE SOURCES:
---
${citations.map((c, i) => `${i}: ${c.title}`).join('\n')}
---

Respond ONLY with a valid JSON object matching the provided schema.`;
        
        const structuringResult = await ai.models.generateContent({
            model: groundedModel,
            contents: [{ role: 'user', parts: [{ text: structuringPrompt }] }],
            config: {
                temperature: 0.1,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        nodes: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    label: { type: Type.STRING },
                                    entityType: { 
                                        type: Type.STRING,
                                        description: `The type of the financial entity. Must be one of: ${entityTypesList.join(', ')}.`
                                    },
                                    summary: { type: Type.STRING, description: "A one-sentence summary of the entity." },
                                    attributes: {
                                        type: Type.STRING,
                                        description: "A valid JSON string representing a key-value map of core attributes. Must be a string, not an object. Example: '{\"ticker\":\"NVDA\"}'. If no attributes, use '{}'."
                                    },
                                    citationIndices: {
                                        type: Type.ARRAY,
                                        description: "An array of zero-based indices corresponding to the 'AVAILABLE SOURCES' list.",
                                        items: { type: Type.INTEGER }
                                    }
                                },
                                required: ["label", "entityType", "summary", "attributes", "citationIndices"],
                            },
                        },
                        edges: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    sourceIndex: { type: Type.INTEGER, description: "The index of the source node in the 'nodes' array." },
                                    targetIndex: { type: Type.INTEGER, description: "The index of the target node in the 'nodes' array." },
                                },
                                required: ["sourceIndex", "targetIndex"],
                            }
                        }
                    },
                    required: ["nodes", "edges"],
                },
            }
        });

        const graph: GeneratedGraph = JSON.parse(structuringResult.text);
        
        // Data validation step
        graph.nodes.forEach(node => {
            if (!entityTypesList.includes(node.entityType)) {
                console.warn(`Node "${node.label}" has invalid entityType "${node.entityType}". Defaulting to 'General'.`);
                node.entityType = 'General' as EntityType;
            }
        });

        return {
            graph,
            citations,
        };

    } catch (error) {
        throw handleGeminiError(error, "Failed to generate knowledge graph. The model may be unable to process this topic.");
    }
};

export const getRatingForNode = async (nodeLabel: string, nodeSummary: string): Promise<RatingAttributes> => {
    try {
        const prompt = `For the financial entity "${nodeLabel}" (described as: ${nodeSummary}), find the most current and reputable analyst rating.
Use Google Search to find sources like Morningstar, Zacks, Reuters, or top financial analysts.
Provide a numerical rating, the scale of the rating (e.g., 5 or 100), a one-word qualitative summary (e.g., BUY, HOLD, SELL, OVERPERFORM), a brief justification for the rating, and the primary source URL.`;

        const result = await ai.models.generateContent({
            model: groundedModel,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                temperature: 0.2,
                tools: [{ googleSearch: {} }],
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        ratingValue: { type: Type.NUMBER, description: "The numerical rating value, e.g., 4.2" },
                        ratingScale: { type: Type.NUMBER, description: "The maximum value of the rating scale, e.g., 5" },
                        qualitativeRating: { type: Type.STRING, description: "A one-word summary like 'BUY', 'HOLD', 'SELL'." },
                        summary: { type: Type.STRING, description: "A brief one-sentence justification for the rating." },
                        source: { type: Type.STRING, description: "The full URL of the primary source for the rating." }
                    },
                    required: ["ratingValue", "ratingScale", "qualitativeRating", "summary", "source"]
                }
            }
        });

        const ratingData = JSON.parse(result.text);
        return ratingData;

    } catch (error) {
        throw handleGeminiError(error, "Failed to generate rating. The model may have been unable to find a clear rating for this entity.");
    }
};

export const getHistoricalDataForNode = async (nodeLabel: string, nodeAttributes: { [key:string]: any }): Promise<HistoricalDataPoint[]> => {
    try {
        const ticker = nodeAttributes?.ticker || nodeLabel;
        const prompt = `Using Google Search, find the historical price data for the stock or market index "${ticker}" for the last 90 days.
Provide a data point for roughly every 7 days.
The data should be sorted by date in ascending order.`;

        const result = await ai.models.generateContent({
            model: groundedModel,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                temperature: 0.1,
                tools: [{ googleSearch: {} }],
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            date: { type: Type.STRING, description: "Date in 'YYYY-MM-DD' format" },
                            value: { type: Type.NUMBER, description: "The closing price value" }
                        },
                        required: ["date", "value"]
                    }
                }
            }
        });
        
        const historicalData: HistoricalDataPoint[] = JSON.parse(result.text);

        // Simple validation and sorting
        if (!Array.isArray(historicalData) || historicalData.length === 0) {
            throw new Error("No data returned from the model.");
        }
        
        historicalData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        return historicalData;

    } catch (error) {
        throw handleGeminiError(error, "Failed to generate visualization. The model may have been unable to find historical data for this entity.");
    }
};


export const runComplexAnalysis = async (content: string): Promise<string> => {
    try {
        const result = await ai.models.generateContent({
            model: proModel,
            contents: [{
                role: 'user',
                parts: [{ text: `As a senior financial analyst, generate a concise, insightful executive summary based on the following content.

**Instructions**:
- Provide a direct summary. Do not include introductory phrases like "Here is a summary..." or any disclaimers.
- Focus on the most critical information: underlying trends, potential risks, and future outlook.
- Use Markdown for formatting. Emphasize key terms and metrics using double asterisks for bolding (e.g., **Key Metric**).

**Content for Analysis**:
---
${content}
---` }]
            }],
            config: {
                temperature: 0.5,
                thinkingConfig: { thinkingBudget: 32768 },
            }
        });
        return result.text;
    } catch (error) {
        throw handleGeminiError(error, "Failed to perform deep analysis.");
    }
};

export const getChatbotResponse = async (
    message: string,
    context: { nodes: NodeData[]; selectedNodeId: string | null }
): Promise<string> => {
    const { nodes, selectedNodeId } = context;

    const simplifiedNodes = nodes.map(n => ({
        id: n.id,
        label: n.label,
        entityType: n.entityType,
        summary: n.data.summary.substring(0, 150) + (n.data.summary.length > 150 ? '...' : '')
    }));

    const selectedNode = selectedNodeId ? simplifiedNodes.find(n => n.id === selectedNodeId) : null;
    
    const systemInstruction = `You are "Node Assistant", an expert AI integrated into a 3D financial knowledge graph application called "Node.". Your primary role is to help users understand their workspace. You are provided with the user's question and the current workspace context (a list of nodes and the currently selected node).

Your Task:
1.  Analyze the user's question carefully.
2.  Determine if the question relates to the provided workspace context. Keywords like "this node", "selected", node labels, or questions about relationships suggest it is context-aware.
3.  If the question **IS** related to the workspace:
    - Use the node data as the primary source for your answer.
    - Refer to specific nodes by their **label** using bold markdown (e.g., **Apple**).
    - Provide structured answers using Markdown (lists, bolding, italics) for clarity.
    - If the user asks about the "selected node", use the data for the node marked as 'Currently Selected Node'. If none is selected, state that and ask them to select one.
4.  If the question **IS NOT** related to the workspace (e.g., a general financial question):
    - Answer as a helpful financial analyst assistant.
    - Do not mention the workspace or the nodes.
    - Keep your answers concise and relevant to finance, economics, and technology.`;

    const contextPrompt = `
<WORKSPACE_CONTEXT>
Currently Selected Node:
${selectedNode ? JSON.stringify(selectedNode, null, 2) : "None"}

All Nodes in Workspace:
${JSON.stringify(simplifiedNodes, null, 2)}
</WORKSPACE_CONTEXT>

USER QUESTION:
"${message}"`;

    try {
        const result = await ai.models.generateContent({
            model: chatModel,
            contents: [{ role: 'user', parts: [{ text: contextPrompt }] }],
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.5,
            }
        });
        return result.text;
    } catch (error) {
        throw handleGeminiError(error, "The chatbot encountered an error.");
    }
};

export const getRelatedNodes = async (
    currentNode: NodeData,
    otherNodes: NodeData[]
): Promise<string[]> => {
    if (otherNodes.length === 0) {
        return [];
    }
    
    try {
        const potentialTargets = otherNodes.map(n => ({
            id: n.id,
            label: n.label,
            type: n.entityType,
            summary: n.data.summary.substring(0, 150) + '...',
        }));

        const prompt = `You are a knowledge graph expert. Your task is to identify relevant connections between nodes in a workspace.

        **Source Node:**
        - ID: ${currentNode.id}
        - Label: "${currentNode.label}"
        - Type: ${currentNode.entityType}
        - Summary: "${currentNode.data.summary}"

        **Potential Target Nodes (as a JSON array):**
        ${JSON.stringify(potentialTargets, null, 2)}

        Based on semantic relevance, shared topics, and logical connections (e.g., a company to its stock, a person to their affiliated company, a report to its subject), identify up to 3 of the most relevant nodes from the 'Potential Target Nodes' list that should be connected to the 'Source Node'.

        Respond ONLY with a valid JSON object containing a single key "relatedNodeIds", which is an array of the suggested node IDs.
        Example: {"relatedNodeIds": ["node-id-1", "node-id-2"]}`;

        const result = await ai.models.generateContent({
            model: proModel,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                temperature: 0.2,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        relatedNodeIds: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                        },
                    },
                    required: ["relatedNodeIds"],
                },
            },
        });
        
        const responseJson = JSON.parse(result.text);
        return responseJson.relatedNodeIds || [];

    } catch (error) {
        throw handleGeminiError(error, "Failed to suggest connections. The model may have encountered an issue.");
    }
};