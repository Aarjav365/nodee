// Fix: Removed circular self-import of EntityType.
export enum EntityType {
    STOCK = 'Stock/Equity',
    MUTUAL_FUND_HOUSE = 'Mutual Fund House/AMC',
    FINANCIAL_INSTITUTION = 'Financial Institution',
    FINANCIAL_REPORT = 'Financial Report',
    MARKET_INSTRUMENT = 'Market Instrument',
    MARKET_INDEX = 'Market Index',
    REGULATORY_BODY = 'Regulatory Body',
    PERSON = 'Person',
    RATING = 'Rating',
    GENERAL = 'General'
}

export type LayoutType = 'force' | 'circular' | 'grid' | 'hierarchical';

export interface StockAttributes {
    ticker?: string;
    exchange?: string;
    marketCap?: string;
    sector?: string;
}

export interface MutualFundHouseAttributes {
    aum?: string;
    fundCategories?: string[];
}
export interface FinancialInstitutionAttributes {
    type?: string;
    services?: string[];
}

export interface RatingAttributes {
    ratingValue: number;
    ratingScale: number;
    qualitativeRating: string;
    summary: string;
    source: string;
}

export interface NodeData {
    id: string;
    label: string;
    position: [number, number];
    entityType: EntityType;
    data: {
        summary: string;
        attributes: StockAttributes | MutualFundHouseAttributes | FinancialInstitutionAttributes | RatingAttributes | { [key: string]: any };
        citations?: { title: string; uri: string }[];
    };
}

export interface EdgeData {
    id: string;
    source: string;
    target: string;
}

export interface Workspace {
    id: string;
    name: string;
    nodes: NodeData[];
    edges: EdgeData[];
    selectedNodeId: string | null;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
}

export interface GeneratedNode {
    label: string;
    entityType: EntityType;
    summary: string;
    attributes: string;
    citationIndices: number[];
}

export interface GeneratedGraph {
    nodes: GeneratedNode[];
    // Edges are pairs of indices into the nodes array
    edges: { sourceIndex: number; targetIndex: number }[];
}

export interface HistoricalDataPoint {
    date: string;
    value: number;
}